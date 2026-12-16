# PayKlaar waitlist: go-live checklist

The form on `03-Website/index.html` posts to `03-Website/api/join.js`, a Vercel function that:
1. saves the signup as a contact in Resend (your waitlist; export to CSV any time),
2. emails you one line per signup (name, email, WhatsApp, business type, ad source),
3. sends the visitor a welcome email that asks them to reply with their biggest payment headache.

Repeat signups are recognised: no second welcome email, and your notification says REPEAT.
Bots are filtered by a hidden field.

## One-time setup (about 30 minutes)
1. **Inbox for hello@payklaar.co.za**: create it (e.g. Zoho Mail free plan) and add the MX records it gives you at your domain registrar.
2. **Resend**: Domains → Add `payklaar.co.za` → add the DNS records it shows (SPF/DKIM) at your registrar → wait for "Verified".
3. **Resend API key**: API Keys → create one with full access (it needs Contacts as well as Sending).
4. **Vercel**: New Project → import the repo → set **Root Directory** to `03-Website` → add environment variables:
   - `RESEND_API_KEY` = the key
   - `FROM_EMAIL` = `PayKlaar <hello@payklaar.co.za>`
   - `NOTIFY_EMAIL` = your own email
   - `RESEND_SEGMENT_ID` = optional, if you create a "Waitlist" segment in Resend
5. **Domain**: Vercel → Project → Domains → add `payklaar.co.za` and `www.payklaar.co.za`, then set the DNS records Vercel shows.
6. **Test**: sign up with your own email, a second time with the same email, and once with a broken email. Check: contact appears in Resend, one welcome email, two notifications (second marked REPEAT), a clear error for the broken one.

## Ads attribution
Ad links should carry UTM tags, e.g. `https://payklaar.co.za/?utm_source=facebook&utm_medium=paid&utm_campaign=waitlist-test&utm_content=you-cater`.
The `utm_content` value shows up in your notification email, so you can count signups per ad.
If you add the Meta Pixel, the page already fires a `Lead` event on each successful signup.

## Notes
- Images are now separate WebP files in `img/` (about 230 KB in total, down from 4.7 MB). The old `payklaar.png` and `portraits.png` are no longer loaded by the site; keep them as source files.
- `.mp4` files are git-ignored, so the launch video needs to be uploaded to the Vercel project separately or hosted elsewhere (e.g. Vercel Blob) before the "Watch the preview" button works live.
