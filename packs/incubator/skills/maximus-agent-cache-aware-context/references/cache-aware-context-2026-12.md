# Cache-aware agent context: sources (pulled 2026-12-02)

All figures are as reported by the authors. Preprints, not peer reviewed unless noted.

| Claim | Source |
|---|---|
| 20,000+ runs of open models on SWE-bench Verified, SWE-bench, and Loc-Bench. Supplying retrieved code cut read/search commands 18-34% but raised cost 33-42% with a tenth-price cache read, with no measurable resolution gain. | [Yang et al., "Context Has a Price", arXiv 2611.22238, 17 Nov 2026](https://arxiv.org/abs/2611.22238) |
| Removing old observations saved 19-36% without a cache discount but raised cost 38-116% with a tenth-price cache read; shorter prompts can lead to more steps; concurrent experiments can share cached prefixes and distort comparisons. | [arXiv 2611.22238](https://arxiv.org/abs/2611.22238) |
| 600 trajectories (OpenHands, SWE-agent; Qwen3.5-122B-A10B, Minimax-M2.5): 98.6% of input tokens served from cache (range 98.1-99.0%). | [Kumar & Pandey, TurnCost, arXiv 2610.15093, 10 Oct 2026](https://arxiv.org/html/2610.15093) |
| Flat pricing overstates loop cost about 7.1x; the gap falls to 4.0x at 90% cache efficiency, 2.4x at 75%, 1.45x at 50%. | [arXiv 2610.15093](https://arxiv.org/html/2610.15093) |
| Turn count explains 84% of log cost variation versus 4% for mean observation size. Recommends marking removed content, offering retrieval, and comparing against deterministic truncation. | [arXiv 2610.15093](https://arxiv.org/html/2610.15093) |
| 120 prompt-caching defect-fix PRs across 10 agent systems: 97 request-side (model-name gating 37, prefix reassembly 15, volatile value 13, incompatible marker 10, nondeterministic serialization 10, cross-turn mutation 9, misplaced marker 3) and 23 usage miscounts. 90% were silent (72% silent waste, 18% wrong telemetry); 10% crashed. | [Zhang, Guo et al., "Silent and Costly", arXiv 2610.34817, 26 Oct 2026](https://arxiv.org/html/2610.34817v1) |
| Their linter (CacheLint) reached precision 0.71 / recall 0.78 on the studied systems and 0.86 precision on 571 held-out repos. Fixes: capability lookup, marker guards, prefix canonicalization, lifecycle guards, usage-counter fixes. | [arXiv 2610.34817](https://arxiv.org/html/2610.34817v1) |
| Cache reads were up to 73% of total cost; editing context invalidates the cache after the edit; agents later used 27% of tool-output tokens and 36% of outputs were never used. | [Park, Stoica, Cheung et al., arXiv 2611.12122, 9 Nov 2026](https://arxiv.org/html/2611.12122v1) |
| Compacting tool output before it enters context: 14% average compaction, 5% total cost cut. Batching independent calls: up to 30% fewer turns, but one ablation showed 19% fewer steps with 2% higher cost. Combined techniques: 0.77x cost at 0.97 accuracy ratio, up to 35% reduction. | [arXiv 2611.12122](https://arxiv.org/html/2611.12122v1) |

## Local run

| Item | Result |
|---|---|
| `examples/cache_check.py prefix` on synthetic files, 2026-12-02 | Identical-prefix turn passed (100%); timestamp in system prompt flagged at 1% match with the value shown; flipped key order flagged with the serialization hint. |
| `examples/cache_check.py breakeven --L 120000 --p 30000 --R 20000 --u 2.20 --c 0.11`, 2026-12-02 | Break-even 66.5 turns; 25 remaining turns reported a loss, 100 a saving. Prices are illustrative inputs, not a provider quote. |
