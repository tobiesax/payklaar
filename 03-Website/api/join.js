// PayKlaar waitlist signup — Vercel serverless function (Node 18+, no dependencies).
// POST /api/join  { Name, Email, WhatsApp?, Business, source?, company? }
//
// Environment variables (set in Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY      required  Resend API key (sending + contacts access)
//   FROM_EMAIL          required  e.g. "PayKlaar <hello@payklaar.co.za>" (domain must be verified in Resend)
//   NOTIFY_EMAIL        optional  your inbox; gets one line per signup with all details
//   RESEND_SEGMENT_ID   optional  Resend segment to add contacts to

const RESEND = 'https://api.resend.com';
const BUSINESS_TYPES = ['Trades', 'Creative or design', 'Events or catering', 'Professional services', 'Other'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const clean = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function resend(path, body) {
  const r = await fetch(RESEND + path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  return { ok: r.ok, status: r.status, text };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!process.env.RESEND_API_KEY || !process.env.FROM_EMAIL) {
    console.error('Missing RESEND_API_KEY or FROM_EMAIL');
    return res.status(500).json({ error: 'Signup is not configured yet' });
  }

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
  if (clean(b.company)) return res.status(200).json({ ok: true });

  const name = clean(b.Name, 80);
  const email = clean(b.Email, 254).toLowerCase();
  const whatsapp = clean(b.WhatsApp, 20).replace(/[^\d+ ]/g, '');
  const business = BUSINESS_TYPES.includes(b.Business) ? b.Business : '';
  const source = clean(b.source, 200);

  if (!name) return res.status(400).json({ error: 'Enter your name' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address' });
  if (!business) return res.status(400).json({ error: 'Choose your type of business' });

  const [first, ...rest] = name.split(/\s+/);

  // 1. Save the contact (the waitlist lives in Resend → Contacts; export as CSV any time).
  const contact = { email, first_name: first, last_name: rest.join(' '), unsubscribed: false };
  if (process.env.RESEND_SEGMENT_ID) contact.segments = [{ id: process.env.RESEND_SEGMENT_ID }];
  const saved = await resend('/contacts', contact);
  const duplicate = !saved.ok && (saved.status === 409 || /exist/i.test(saved.text));
  if (!saved.ok && !duplicate) {
    console.error('Contact save failed', saved.status, saved.text);
    return res.status(502).json({ error: 'We could not save your signup' });
  }

  // 2. Founder notification with the details Resend contacts don't hold.
  if (process.env.NOTIFY_EMAIL) {
    const line = `${name} | ${email} | ${whatsapp || '-'} | ${business} | ${source || 'direct'}${duplicate ? ' | REPEAT' : ''}`;
    await resend('/emails', {
      from: process.env.FROM_EMAIL,
      to: [process.env.NOTIFY_EMAIL],
      subject: `${duplicate ? 'Repeat' : 'New'} waitlist signup: ${business}`,
      text: line,
    }).catch((e) => console.error('Notify failed', e)); // awaited: serverless functions can stop once they respond
  }

  // 3. Welcome email (skipped for repeat signups so nobody gets two).
  if (!duplicate && (!process.env.FROM_EMAIL.includes("@resend.dev") || email === process.env.TEST_RECIPIENT)) {
    const sent = await resend('/emails', {
      from: process.env.FROM_EMAIL,
      to: [email],
      reply_to: 'hello@payklaar.co.za',
      subject: "You're on the PayKlaar waitlist",
      text:
        `Hi ${first},\n\nThanks for joining the PayKlaar waitlist. You're in line for early access and founding-member pricing when we launch in South Africa in 2027.\n\n` +
        `PayKlaar will follow up on unpaid invoices over WhatsApp, take card or EFT payments, and tick each invoice off when the money lands.\n\n` +
        `Got a minute? Reply and tell us the hardest part of getting paid in your business. We read every reply.\n\nThe PayKlaar team\nhello@payklaar.co.za`,
      html:
        `<div style="font-family:Arial,sans-serif;color:#042f27;max-width:520px;line-height:1.55">` +
        `<p style="font-size:22px;font-weight:bold;margin:0 0 16px">You're on the list, ${esc(first)}.</p>` +
        `<p>Thanks for joining the PayKlaar waitlist. You're in line for early access and founding-member pricing when we launch in South Africa in 2027.</p>` +
        `<p>PayKlaar will follow up on unpaid invoices over WhatsApp, take card or EFT payments, and tick each invoice off when the money lands.</p>` +
        `<p><b>Got a minute?</b> Reply and tell us the hardest part of getting paid in your business. We read every reply.</p>` +
        `<p style="margin-top:24px">The PayKlaar team<br><a href="mailto:hello@payklaar.co.za" style="color:#107654">hello@payklaar.co.za</a></p>` +
        `<p style="font-size:12px;color:#58716a;margin-top:24px">You received this because you joined the waitlist at payklaar.co.za. Reply "unsubscribe" to be removed.</p></div>`,
    });
    if (!sent.ok) console.error('Welcome email failed', sent.status, sent.text); // signup is saved; don't fail the visitor
  }

  return res.status(200).json({ ok: true, duplicate });
}

