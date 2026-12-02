# LLM trading-agent backtests: sources (pulled 2026-12-02)

All figures as reported by the authors. Preprints, not peer reviewed.

| Claim | Source |
|---|---|
| rta-bench-1: 91 runs of six models from four vendors over three US periods (2026 rally, 2022 bear, 2020 crash), 56 large US stocks, headlines replayed by publication time, blind and named runs. | [Wang, "LLM Trading Agents Earn Beta, Not Alpha", arXiv 2611.19530, 14 Nov 2026](https://arxiv.org/html/2611.19530) |
| No run had a significant four-factor alpha (largest absolute t 1.79); average alpha -2.3%/yr (95% CI -4.7% to +0.1%); market and style exposure made up 78% of return in the median run. | [arXiv 2611.19530](https://arxiv.org/html/2611.19530) |
| Two seeds of one model differed by 5.2 points on average; best and worst model averages in 2026 were 8.7 points apart. Picks ranked at the 54th percentile against random same-sector swaps (50 = no skill). | [arXiv 2611.19530](https://arxiv.org/html/2611.19530) |
| A trend rule returned +19.0% (2026) and +67.4% (2020), more than every agent; removing headlines changed total return by -0.3 points on average (CI includes zero). | [arXiv 2611.19530](https://arxiv.org/html/2611.19530) |
| Leak check with fixed cut days caught 0/4 one-day leaks in each tested type; with cuts on decision days it caught all 48 planted leaks. | [arXiv 2611.19530](https://arxiv.org/html/2611.19530) |
| GPT-5.6 Luna's no-data guesses of 2022 20-day moves had rank correlation 0.69 with actuals; 0.25 after its cutoff. | [arXiv 2611.19530](https://arxiv.org/html/2611.19530) |
| Six threats with minimum reporting: information timing, model-memory exposure, universe selection, costs and execution, selection and runs (at least three complete runs with dispersion), temporal regimes (at least two). Memory, retrieval, and adaptive prompts are LLM-specific leak paths; vendor cutoffs, recall probes, and anonymization each have limits. | [Xu, Wang, Hu, Chen (RMIT), arXiv 2611.24133, 18 Nov 2026](https://arxiv.org/html/2611.24133v1) |
| Deflated Sharpe Ratio and CSCV/PBO need the full trial history and synchronized returns; reruns do not create independent market histories. | [arXiv 2611.24133](https://arxiv.org/html/2611.24133v1) |
| FinDendro: 2,226 dated US facts (macro series, month-end prices, Fed decisions). GPT-5 answered 76% correctly while claiming to know 38%; on facts it said it did not know it was 61% accurate (chance about 27%). | [Qian et al., "LLMs Don't Know What They Know", arXiv 2611.06808, 4 Nov 2026](https://arxiv.org/html/2611.06808) |
| An "assume today is [date]" instruction cut GPT-5's knowledge claims from 39% to 1% while accuracy moved 0.76 to 0.75. Llama-3.3-70B's measured knowledge ended 2021Q2, ten quarters before its stated December 2023 cutoff. | [arXiv 2611.06808](https://arxiv.org/html/2611.06808) |

## Local run

| Item | Result |
|---|---|
| `examples/backtest_audit.py returns` on synthetic 250-day data, 2026-12-02 | Agent columns (beta plus noise) showed alpha t between -0.31 and 0.05, flagged not significant; drift column t 2.88; seed spread reported; single-seed model flagged. |
| `examples/backtest_audit.py leaks` on a 3-row synthetic log, 2026-12-02 | Caught the one planted input available after its decision time; exit 1. |
