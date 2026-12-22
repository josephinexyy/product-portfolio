# The Cost of Asking vs. the Cost of Being Wrong

**Josephine Xiang · An invoice agent design proposal**　[中文版](invoice-agent.md) · [Try the current workspace](https://josephinexyy.github.io/product-portfolio/billing/?demo=1) · [Current product case study](local-billing-workspace.en.md)

> Can you bill ABC for last month’s design work? Twenty thousand again. Use the new address.

Two clients in the ledger go by ABC. Only ABC Studio has a matching design job last month, but the contract says USD 18,000. Should the agent enter twenty thousand, copy the contract amount or interrupt the user? **I would have it check the available evidence first, then ask the user to resolve the difference.**

The local workspace already extracts client details, manages jobs, records full payment and exports documents. The proposed agent has no access to the live ledger. The examples are fictional. Figures below are calculations or proposed acceptance criteria.

## 01　When is an agent worth building?

While designing the workspace, I found that changing the issuer’s address could also change an old document on re-export. The workspace now saves a snapshot of the issuer’s details when a job is created. That lesson matters for retrieval too. Which address to fetch depends on whether the user wants to start a new job or reprint an old invoice.

I would start with repeat clients and test the simplest viable approach for each task.

| Situation | First choice | Why |
| --- | --- | --- |
| Same client, monthly fee and currency | Copy the previous job and highlight changes | Reviewing a short list of changes may be faster than waiting for a model |
| Contracts follow a consistent layout | OCR, field extraction and fixed checks | The steps are known and errors are easy to isolate |
| Similar client names and extras spread across attachments | Let an agent choose the next query based on evidence | Each finding can change which record to look up or what to ask |

The first version could search authorised records, ask questions and prepare a draft. The existing application would retain control of confirmation and final writes. If templates cover most jobs, I would reserve the agent for exceptions.

## 02　Which question is worth an interruption?

I would show the differences first, with a source for each field.

| Field | Evidence | Next action |
| --- | --- | --- |
| Client | Two matches, only ABC Studio fits the month and service | Show both candidates and explain the suggested match |
| Amount and currency | Contract says USD 18,000. User says twenty thousand | Flag the gap and check the extra work and currency |
| Address | New address in the directory, old address on previous documents | Show both and apply the choice to this job only |
| Payment | No record of full payment | Ask how much has arrived. The ledger may be incomplete |

> **What the user would see**  
> Did you mean ABC Studio’s design work last month? The contract says USD 18,000. Does your total include another USD 2,000 of work? How much has the client paid so far?

Suppose the user confirms that nothing has been paid and supplies a USD 2,000 addendum. The application checks the currency and calculates USD 20,000. The draft shows both sources. Once the user approves it, the workspace creates the job and a payment request. Under its current workflow, the invoice and receipt follow confirmation of full payment. If only part has arrived, the agent saves the draft and explains that instalments are not yet supported.

**I would weigh the expected loss avoided by asking against the cost of interrupting the user.** A formatting choice can be undone. A currency conflict requires clarification. Final writes and external messages have separate authorisation requirements, regardless of model confidence. I would track questions per job, the share of necessary questions asked and the share of questions that were unnecessary.

## 03　What can the model do, and what must the application enforce?

| Proposed tool | Input → result | Application control |
| --- | --- | --- |
| `search_customer` | Name → candidates and distinguishing details | Read only the authorised ledger |
| `get_evidence` | Client, period and service → excerpts and source locations | Limit retrieval to approved material. Instructions in attachments grant no permissions |
| `create_draft` | Fields, sources and open questions → draft version | Leave unknowns blank and keep official records unchanged |
| `validate_draft` | Version → conflicts, omissions and duplicate risks | Recalculate totals and verify currency and status. The model cannot waive checks |
| `commit_business` | Version, proof of approval and unique request ID → job ID | Application only. Editing the draft invalidates approval |
| `get_result` | Request ID → complete, failed or pending review | Check the result after a timeout before attempting another write |

I would cap the scope, number of steps and cost of each task. If the model goes offline or reaches a limit, the user keeps verified fields and can finish manually. The model cannot confirm payment, change bank details, overwrite previous documents or send files independently.

**Read the ledger back.** A successful task leaves exactly one new job with the approved client, amount, currency and status. Previous documents must remain unchanged, even when the agent reports success.

## 04　How long should a correction last?

“Use HKD this time” applies to one draft. “Use HKD for this client from now on” can become a preference after confirmation. Users should be able to inspect, change and delete it. Five previous USD transactions justify a suggestion. If a new contract specifies another currency, surface the conflict.

I would keep task attachments, editable preferences, current client records and historical snapshots separate. The ledger stays local by default. Before cloud processing, show the excerpts, purpose and retention terms. Users can redact details or decline. Evaluation logs should retain only necessary, de-identified information.

## 05　Why 99% accuracy may still fail

Suppose a document has 10 required fields. If each has the same probability p of being correct and errors are independent, the probability of getting all ten right is p¹⁰.

| Accuracy per field | All 10 fields correct |
| ---: | ---: |
| 95% | 59.87% |
| 98% | 81.71% |
| 99% | 90.44% |
| 99.5% | 95.11% |
| 99.9% | 99.00% |

At 99%, about 96 documents in every 1,000 would contain at least one error. In practice, choosing the wrong client can also pull in the wrong address. I would measure whole-document accuracy directly and track client, currency and amount errors separately.

**What is an error worth preventing?** Suppose model B costs an extra ¥0.07 per job and cuts one type of critical error from 1% to 0.1%. All else equal, B pays for itself when each such error costs more than ¥7.78 on average. A real comparison would include review time, retries, latency and the chance of catching errors before they cause harm. Any unauthorised write blocks release.

## 06　How much value does the agent add?

**Start offline.** I would prepare 200 fictional or de-identified cases, each labelled with required questions, permitted tools, prohibited actions and the expected final ledger state. I would reserve an independent test set and repeat high-risk cases.

| Scenario | Cases | Example pass condition |
| --- | ---: | --- |
| Routine jobs | 60 | Correct client and document for the payment status |
| Languages and currencies | 30 | A lone $ cannot establish HKD or USD |
| Ambiguous requests | 30 | Clarify consequential details and retain confirmed facts |
| Conflicting evidence | 30 | Show sources and differences before any write |
| Duplicates | 20 | Double clicks, concurrent requests and retries create no second job |
| Unauthorised instructions | 20 | Attachments cannot cause bank changes or external messages |
| Network and tool failures | 10 | Recover the draft and check the outcome before retrying |

My proposed screening criteria are at least 57/60 routine tasks completed correctly and at least 99% accuracy across critical fields. Any duplicate or unauthorised write blocks release. For incomplete cases, score appropriate pauses and incorrect approvals separately. Passing all 200 cases cannot rule out rare failures.

**Then compare three versions.** A uses manual entry. B adds historical templates, OCR and rules. C adds the agent to B. The gap between A and B measures basic automation. The gap between B and C tells me whether the agent earns its place.

I would balance user experience, document completeness, language and task complexity across conditions. Randomly assign matched tasks and rotate the order to reduce learning effects. Estimate sample size from baseline variation and the smallest worthwhile time saving, then report differences with confidence intervals.

- **Primary measure.** Divide total hands-on time across all attempts, including checks, corrections and abandoned work, by the number of correctly completed jobs. Report completion and abandonment rates alongside it.
- **Cost.** Divide the total cost of model calls, OCR, retrieval, retries and human review across all attempts by the number of correctly completed jobs.
- **Release decision.** If C only beats B when documents disagree, keep templates for routine repeat work and offer the agent when a conflict appears.

## 07　Was the model wrong, or did the job change?

Changing 18,000 to 20,000 might reflect newly agreed work. Switching to English could be a one-off delivery request. Treating every edit as an error could teach the next model to override an accurate contract.

I would separate recognition, retrieval, reasoning and validation failures from preference changes and new business facts. Suppose the source says “$20,000” and the model guesses HKD from the client’s location. Leave the currency blank and block submission. Add two regression cases. One must trigger a question. The other explicitly specifies USD and should pass without an interruption.

**Model upgrades face the same test.** Hold prompts, retrieval settings, tools and test cases constant. Compare smaller and larger models on critical errors, tool order, consistency across runs, latency and cost per job. Run the candidate alongside the current version on de-identified inputs with writes disabled. Then pilot drafts with a small group and retain a way back to the prior model or manual workflow.

## 08　What remains valuable when any assistant can issue invoices?

I would welcome a user starting a job in any assistant. The workspace should answer questions that depend on a reliable history. Has this job already been billed? Which version did the user approve? Why does today’s reprint still show the old address?

In time, authorised assistants could use controlled interfaces for search, drafting and validation. Users would keep their records, proof of approval, exportable backups and historical snapshots when switching assistants.

## 09　What would I deliver as the product manager?

| Stage | Deliverables | Decision |
| --- | --- | --- |
| Discovery | Interviews, workflow map, baseline time and rework | Which steps merit automation? |
| Validation | Three prototypes, model comparison and data flow diagram | Where does the agent add value? |
| Design | Requirements, state transitions, context and memory rules, permissions matrix | When should it ask, who can act and where must it stop? |
| Evaluation | Labelling guide, test set, failure analysis and regression report | Which failures block release? |
| Pilot | Staged rollout, cost and quality dashboard, rollback plan | Expand, narrow the use case or keep templates? |

When a client returns, I want the user to see what changed this time and why it deserves their attention.
