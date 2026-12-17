// PayKlaar inbox forwarder — Vercel serverless function (Node 18+, no dependencies).
// Resend calls POST /api/inbound with an `email.received` event whenever mail arrives at
// hello@payklaar.co.za. We fetch the full message from Resend and forward a copy to Gmail,
// with Reply-To set to the original sender so you can answer straight from Gmail.
//
// Security: the webhook body only carries an email ID. We look that ID up in *our* Resend
// account, so a forged request with a made-up ID finds nothing and is ignored.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY   required  same key the signup function uses
//   FROM_EMAIL       required  e.g. "PayKlaar <hello@payklaar.co.za>"
//   FORWARD_TO       optional  where copies go; defaults to NOTIFY_EMAIL
//   NOTIFY_EMAIL     fallback  e.g. payklaar.ops@gmail.com

const RESEND = 'https://api.resend.com';
const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const oneLine = (s, max = 200) => String(s ?? '').replace(/[\r\n\u0000-\u001f]+/g, ' ').trim().slice(0, max);
const addrOnly = (s) => (String(s ?? '').match(/<([^>]+)>/)?.[1] || String(s ?? '')).trim().toLowerCase();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const key = process.env.RESEND_API_KEY;
  const from = process.env.FROM_EMAIL;
  const forwardTo = process.env.FORWARD_TO || process.env.NOTIFY_EMAIL;
  if (!key || !from || !forwardTo) {
    console.error('inbound: missing RESEND_API_KEY, FROM_EMAIL or FORWARD_TO/NOTIFY_EMAIL');
    return res.status(500).json({ error: 'Forwarding is not configured' });
  }

  let event;
  try {
    event = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  } catch {
    return res.status(400).json({ error: 'Bad JSON' });
  }

  // Acknowledge other event types so Resend doesn't retry them.
  if (event?.type !== 'email.received') return res.status(200).json({ ignored: true });

  const id = String(event?.data?.email_id ?? '');
  if (!ID_RE.test(id)) return res.status(400).json({ error: 'Missing email_id' });

  // Fetch the real message from our own Resend account (also proves the event is genuine).
  const got = await fetch(`${RESEND}/emails/receiving/${id}`, { headers: { Authorization: `Bearer ${key}` } });
  if (!got.ok) {
    console.error('inbound: lookup failed', got.status, (await got.text()).slice(0, 300));
    // 404 = not one of ours; don't make Resend retry. Other errors: let Resend retry.
    return res.status(got.status === 404 ? 200 : 502).json({ forwarded: false });
  }
  const mail = await got.json();

  // Loop guard: never forward mail that we sent ourselves.
  const sender = addrOnly(mail.from);
  if (sender === addrOnly(from)) return res.status(200).json({ skipped: 'own message' });

  const replyTo = (Array.isArray(mail.reply_to) && mail.reply_to[0]) || mail.from;
  const subject = oneLine(mail.subject || '(no subject)', 300);
  const to = (mail.to || []).join(', ');
  const files = (mail.attachments || []).map((a) => a.filename || 'unnamed file');
  const filesNote = files.length
    ? `${files.length} attachment(s): ${files.join(', ')}. Open them in Resend → Inboxes → hello@.`
    : '';

  const bannerText = [
    `Forwarded from hello@payklaar.co.za — reply to answer ${sender} directly.`,
    `From: ${oneLine(mail.from)}`,
    `To: ${oneLine(to)}`,
    filesNote,
    '— — —',
  ].filter(Boolean).join('\n');

  const bannerHtml =
    `<div style="font:13px/1.5 Arial,sans-serif;color:#444;background:#f3f7ee;border-left:3px solid #042F27;padding:10px 12px;margin:0 0 16px">` +
    `Forwarded from <b>hello@payklaar.co.za</b> — reply to answer <b>${esc(sender)}</b> directly.<br>` +
    `From: ${esc(oneLine(mail.from))}<br>To: ${esc(oneLine(to))}` +
    (filesNote ? `<br>${esc(filesNote)}` : '') +
    `</div>`;

  const body = {
    from,
    to: [forwardTo],
    reply_to: replyTo,
    subject,
    text: `${bannerText}\n\n${mail.text || '(This message has no plain-text version. Open it in Resend to read it.)'}`,
    html: bannerHtml + (mail.html || `<pre style="white-space:pre-wrap;font:14px/1.5 Arial,sans-serif">${esc(mail.text || '')}</pre>`),
  };

  const sent = await fetch(`${RESEND}/emails`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      // Resend may deliver a webhook more than once; this stops duplicate copies.
      'Idempotency-Key': `fwd-${id}`,
    },
    body: JSON.stringify(body),
  });

  if (!sent.ok) {
    console.error('inbound: forward failed', sent.status, (await sent.text()).slice(0, 300));
    return res.status(502).json({ forwarded: false }); // Resend will retry
  }
  return res.status(200).json({ forwarded: true });
}
