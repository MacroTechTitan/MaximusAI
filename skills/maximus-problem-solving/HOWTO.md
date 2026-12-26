# HOWTO — problem solving

## 1. Rank the next test

```bash
python3 examples/next_test.py examples/checkout_drop.json
```

The sample ledger is a made-up sales drop after a new checkout page. The page is the favorite, and "users complain about the new page" feels like the obvious check. The script ranks it last, because every rival predicts complaints. It ranks first the test that could clear the page: did visitors still on the old page drop too?

Add results as you go, then re-run:

```json
"results": [["drop is present on visitors still served the old page", "yes"]]
```

The numbers are your estimates. If a small change to one flips the ranking, run the cheaper test.

## 2. Diagnose something that keeps coming back

Prompt: "This has come back three times: [symptom]. Use problem solving. Before testing anything, list at least three rival causes, including one where our last fix addressed the wrong thing, and what each predicts."

Check the look-back step against every past occurrence, not only the latest one.

## 3. Make a decision instead of a diagnosis

Write the criteria and their order before looking at options. Then ask one question of the leading option: what would have to be true for it to lose? Go and check that fact. If nothing could change the choice, stop researching and decide.

## 4. A problem that cannot be solved as given

Prompt: "Before solving, list every fact this needs and mark each given, derivable, or missing." If anything is missing, the correct output is the question to ask, not an answer with an assumption buried in it.

## 5. Get unstuck

Two failed tries with one approach means switch approach. Give the agent the ledger, not the whole transcript, and ask it to attack the premise first.

## Testing note

Recipe 1 was run on 2026-12-25 along with `examples/test_next_test.py`. Recipes 2 to 5 are prompts and working habits, not scripts, and were not measured.
