# PayKlaar dashboard | Bank reconciliation
Provisional decision · 16 December 2026 · Review after the first FNB pilot

## Owner experience
Connect a business account through a read-only provider during setup. Show what data is requested, the masked account, last successful update and an option to disconnect. Prompt for renewal if required. No payment initiation, inbox access or routine uploads. FNB account coverage, consent renewal, costs and refresh frequency remain unverified.

## Dashboard map
| Location | Proposed behaviour |
|---|---|
| Overview | Separate invoice balances from bank balances. Show feed status, data current through time, items needing review and reminders on hold. |
| Payments | Offer matched deposits, unmatched deposits and pending card payouts. Show statement period and difference only when comparable records are available. |
| Review match | Compare posted deposit, reference, client, amount and candidate invoices side by side. Confirm, leave pending, or classify as unrelated. Record the reason, actor and time. Support undo with history. |
| Invoice | Show payments applied, remaining amount, reminder status and why it changed. |
| Settings | Connect, renew or disconnect. Never imply active syncing without a successful update. |

## Matching and reminder rules
- Automatically apply only a posted credit in the correct business account and currency with a unique invoice reference and exact open amount. Deduplicate by account and stable provider transaction ID. Send unstable IDs, conflicting matches and duplicate-looking payments to review. Never apply a credit twice.
- Example: R4,500 against INV-021 clears the invoice. The same amount with reference T MOK requires confirmation. Hold reminders for plausible candidates until resolved. A confirmed R2,000 partial payment leaves R2,500 due. Review splits, excess payments and reversals before resuming reminders.
- Confirmed card payments stop invoice reminders. Reconcile the provider payout separately against its batch, including fees, refunds and adjustments. Never apply that bank credit to invoices a second time.
- If the feed is stale, disconnected or missing a period, hold automated reminders for affected accounts and notify the owner. Recheck immediately before sending. Resume only after backfill and reconciliation, skipping obsolete reminders. Define the staleness threshold from measured provider delays during the pilot.

## FNB pilot and decision gate
1. Verify read-only access for the target business account, including references, posting status, stable IDs, historical coverage, renewal and revocation. Use simulated data until authorised access is available.
2. Run one month in shadow mode with no outbound reminders. Compare feed entries against an authorised bank export for the same account and dates. Check missing, duplicate and reversed transactions. Reconcile opening balance plus credits minus debits to closing balance only if complete data is available. Otherwise label the comparison deposits only. Keep raw bank files out of the repository.
3. Test duplicate imports, ambiguous amounts, partial payments, batched card payouts, outage and recovery. Record false matches, missed deposits, manual review rate, feed delay and reminders that would have gone to paid clients.
4. Review with the founder before enabling automation. Require no false automatic matches, no double counting, no unexplained statement differences and no reminders to paid clients in the sample. Review delays and manual workload. If coverage or reliability fails, restrict the pilot to statement-assisted review and reassess providers.
