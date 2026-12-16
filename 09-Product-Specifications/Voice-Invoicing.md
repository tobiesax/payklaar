# PayKlaar | Voice invoicing
**First customer test · Proposal for review**

**Goal**  
Let a business owner describe a job once, check an accurate invoice draft and return to work. Keep the manual form available throughout.

## What the owner experiences

**1 · Speak**  
Tap the microphone beside **New invoice**. A visible listening indicator offers Stop and Cancel. For example, on Monday 15 March 2027, the owner says “Invoice Thabo four thousand five hundred rand for catering, due Friday.”

**2 · Check the draft**  
Show the transcript and editable fields together. For this example, the draft shows **Thabo M. · R4,500.00 · Catering · Friday 19 March 2027**, assuming a single matching client. Show the full date before confirmation.

**3 · Resolve uncertainty**  
If two clients match, offer both with enough context to distinguish them. If an amount or date is unclear, ask one focused question. Never guess a recipient, amount or tax treatment. Allow spoken corrections or typing. Highlight what changed.

**4 · Approve**  
In the prototype, **Add demo invoice** updates sample totals and opens a reminder preview. Nothing is sent. In a future live version, saving a draft and authorising delivery are separate actions. Show the recipient, amount, due date and delivery channel before sending.

## What to build first

- Extend the existing form with a job description. Use the same validation for typed and spoken entries.
- Test one client, one job and one rand amount at a time. Start with English and South African names. Leave multi-item invoices and additional languages for later tests.
- Request microphone access only on tap. Explain any external transcription before recording. Keep raw audio out of app storage and analytics. Use fictitious details for testing.
- If the mic is unavailable or transcription fails, preserve confirmed fields and offer typing. Cancel discards the voice draft.

## How to decide whether to proceed

Recruit five owners across catering, trades and services. Each creates four sample invoices, one by each method in quiet conditions and one by each method with background noise. Alternate the starting method. Include similar client names and spoken corrections. Time from opening the form to approving an accurate draft, including corrections.

**Proposed target**  
Voice is at least 25% faster by median completion time, with at least 9 of 10 voice tasks completed without switching to typing and zero incorrect clients, amounts or dates in approved drafts. Report noisy results separately. Treat any critical error as a reason to revise and retest before live delivery.
