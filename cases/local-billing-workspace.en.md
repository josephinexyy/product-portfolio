# Invoice Workspace: keeping a small service business organised

**Josephine Xiang · Independent product design and development**

[Try the fictional demo ledger](https://josephinexyy.github.io/product-portfolio/billing/?demo=1) · [中文版](local-billing-workspace.md) · [Invoice agent design proposal](invoice-agent.en.md)

## The two questions behind all the paperwork

When I was handling business paperwork in Hong Kong, I kept moving between client details, payment requests, invoices and receipts. Most of the time, I only wanted to know two things: had the money arrived, and had I issued the right document?

I built a local workspace for freelancers and small service businesses that need to manage clients, payments and documents, including in HKD and USD. I kept the first version focused on one-person businesses rather than trying to build a full accounting system.

![Fictional demonstration ledger, with payment status and transactions](../images/billing-overview.jpg)

*The example ledger keeps payments and outstanding amounts separate by currency. It contains fictional data.*

## Decisions I made while building it

| Problem | Product decision | Trade-off |
| --- | --- | --- |
| Users have to choose between several document types | Start from a business transaction and its payment status; issue the invoice and receipt after full payment is confirmed | The current workflow covers full payments, not instalments |
| Updating company details changes the appearance of old invoices | Save the issuer details with each job so the original can be reproduced | Missing details from older records cannot be reconstructed automatically |
| Importing a backup can lose settings or overwrite data | Include records and settings in a complete backup; skip duplicates and flag conflicts | Users still have to back up manually |
| Trying the tool requires real business information | Offer a separate, resettable fictional ledger | Demo data stays separate from personal records |

![New business form](../images/billing-new-business.jpg)

*Client details can be extracted from a document and reviewed before saving. I wanted automation to remove repetitive typing while preserving a chance to catch errors.*

## What changed after testing

In an early version, I found that editing the company address in settings changed the address on an old invoice when I exported it again. That made the historical record unreliable. Saving the issuer snapshot with each job resolved the problem for newly created records.

I also moved the main entry point from document numbers to a business list and added checks for backups, duplicate imports and simultaneous writes from tabs in the same browser.

The existing engineering record contains 53 business-rule and storage checks and 12 browser scenarios. These are functional checks, not evidence of customer adoption or time savings. I have not yet run a controlled user-efficiency study.

## Where I would take it next

I would observe how people create their first and repeat transactions and restore a backup, measuring time to correctly complete each task, errors and rework. That evidence would guide the priority of partial payments, tax handling, team permissions or other features.

For repeat customers, I would first compare rule-based templates with an AI-assisted workflow. Only use an agent where retrieval or conflicting information makes the extra cost and review worthwhile. The [agent proposal](invoice-agent.en.md) goes into the decision rules and evaluation plan; it is not an implemented integration.

**Current status:** A working local tool with client management, HKD/USD transactions, English and Chinese interfaces (simplified and traditional), document exports, document-based client-detail extraction, and manual backups. No automatic bank reconciliation, cross-device sync or live AI agent.

**My role:** Requirements, business rules, workflow and interaction design, testing and iteration. I used AI assistance for the implementation.
