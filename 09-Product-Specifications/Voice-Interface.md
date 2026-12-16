# PayKlaar · Voice invoice interface
Proposed scope for review · [Customer test plan](Voice-Invoicing.md) · [Current dashboard](Dashboard/index.html)

## Entry points
Keep **+ New invoice** for typing. Place a lime microphone button labelled **Speak invoice** beside it on Overview, Invoices and Payments. Stack the actions below the heading on narrow screens. Both open the same invoice editor, centred on desktop and full screen on mobile.

## What changes in the editor

| State | Display and actions |
|---|---|
| Ready | Show one short example, how audio will be processed, **Start listening** and **Type instead**. Request permission only on Start. |
| Listening | Show a microphone, elapsed time, text status, **Stop** and **Cancel**. Stop ends capture and prepares the draft. Cancel ends capture and discards only the current recording. |
| Processing | Show “Preparing your draft…” with Cancel. Ignore late results after cancellation. |
| Review | Show editable client, job description, rand amount and full due date. Add a collapsible transcript and **Speak a correction**. Label changed fields in text. |
| Clarification | Ask one question next to the affected field. Offer client matches with business names, or request an exact amount or date. Preserve other fields. Block approval while required values are unresolved. |
| Failure | For denied permission, unsupported microphone, noise or failed transcription, explain what happened and offer **Type instead**. Offer retry when available. Preserve the previous draft. |
| Approved | **Add demo invoice** creates one row, updates totals and opens the existing reminder preview with the job description. Confirm “Demo invoice added. Nothing sent.” |

## Example review
**Thabo M.** · Catering · **R4,500.00** · Friday, 19 March 2027

A spoken change to R4,750 updates only the amount and labels it “Changed from R4,500.00”. If the correction is unclear, keep the original visible and require confirmation. No invoice number or balance change until approval.

## Interaction checks
- Keep both methods keyboard accessible. Announce listening, errors and changed values to screen readers. Use 44 px minimum touch targets and visible focus. Restore focus to the launch button on close.
- Test at 390 px and desktop width with the keyboard open. Keep the active field and approval action reachable.
- Check duplicate names, unclear dates, correction cancellation, blocked mic, switching to typing, double taps and closing mid-recording. Closing stops capture. Confirm before discarding an edited draft.
- Prototype with labelled sample transcripts first. Real microphone input and transcription are a separate build step required before timing the pilot. No audio retention, live delivery or payment actions in this scope.
