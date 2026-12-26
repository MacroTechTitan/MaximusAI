# Problem solving — evidence and limits (pulled 2026-12-25)

| Step | Finding | Limit | Source |
|---|---|---|---|
| 1 Premise | On math problems with a needed fact removed (MiP-GSM8K), DeepSeek R1 abstained 16.5% of the time and used 3,246 tokens; GPT-4o abstained 46.9% and used 202 | Math word problems, 2025 models | https://arxiv.org/html/2504.06514 |
| 3 Decompose | Least-to-most prompting scored 99.7% on the SCAN length split versus 16.2% for chain-of-thought (code-davinci-002) | Decomposition is easy on SCAN; the authors say such prompts do not carry well between domains | https://arxiv.org/pdf/2205.10625 |
| 3 Step back | Asking for the principle first took PaLM-2L from 41.5% to 66% on TimeQA and 66.4% to 73.2% on MMLU Physics | On MMLU Physics it fixed 20.5% of baseline errors and introduced 11.9% new ones; not useful for simple questions | https://arxiv.org/pdf/2310.06117 |
| 4, 5 Rivals and disproof | All 11 models tested favored confirming tests. Prompts that push for disproof raised average rule discovery from 42% to 56% | Rule-discovery tasks only; significant for thinking models, mixed for others | https://arxiv.org/html/2604.02485 |
| 4, 5, 6 Investigate first | Rival hypotheses plus evidence gathering scored 79.2 versus 67.3 for a direct answer on 100 diagnostic cases. Without the structured investigation it fell to 72.8 | Reference fixes came from forums, not verified ground truth | https://arxiv.org/pdf/2606.13220 |
| 7 Early action | Across 656 cases and 10 agent setups, 37.0 to 66.9% acted before the deciding evidence. With that record withheld, agents still acted in 46.5 to 53.5% of episodes. With complete evidence, 9 of 10 setups acted correctly 93.2 to 100% of the time | One benchmark | https://arxiv.org/pdf/2610.07753 |
| 8 Outside check | Asked to review its own answers without feedback, GPT-4 fell from 95.5 to 91.5 to 89.0 on GSM8K | 2023 models, reasoning benchmarks | https://arxiv.org/pdf/2310.01798 |
| 9 Stop | In 92% of episodes that ran out of turns, the right answer had already appeared in the record. A prompt to commit at 70% of the budget raised exact match from 49.1% to 53.1% | One model, 4-hop questions. Accuracy among answered questions fell from 64.6% to 57.8%. The same prompt did little for an agent with no evidence record | https://arxiv.org/html/2607.12267v2 |

What this does not show: no study here tested this skill as a whole. The step order is our synthesis. The 70% stopping point comes from one benchmark, so treat it as a default to tune.

Local check 2026-12-25: `examples/test_next_test.py` passes. It covers ranking, a favorite being overturned, refusal to stop on evidence that never challenged the leader, a warning when no test could sink the leader, and four malformed ledgers.
