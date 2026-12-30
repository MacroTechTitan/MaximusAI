# HOWTO — maximus-desktop-agent-guardrails

## Recipe 1: Set up a consumer desktop agent

1. Create a separate OS account or VM. Sign in only to what the task needs.
2. On a Mac, review System Settings > Privacy & Security. Screen Recording lets the agent see; Accessibility (or Device Control and Data Access) lets it click and type. Grant input control only when you need it.
3. Learn the stop control and test it before giving the agent real work.
4. Remove the permissions when the task is finished.

## Recipe 2: Review a team rollout

Ask of each product: is it off by default, can an admin allow only named apps, who can change that, what is saved from the screen, how long a switch-off takes to reach each computer, and whether logs can tell the agent's clicks from the user's. Test the app list on a real machine. Some Windows apps open their window from a different program, so a block on the first name can miss.

## Recipe 3: Gate actions in your own driver

Edit `examples/policy.json`, then call `decide(policy, action, screen, approvals)` right before input is sent:

`python3 examples/action_gate.py policy.json action.json screen.json`

Exit 0 allows, 1 refuses, 2 asks a person and prints a one-time approval token. `screen` must come from your driver: the active app, the size, and an ID that changes whenever the window, focus, or content changes. How you compute that ID decides how strong the check is. Anything outside the gate, such as a second input path, is not covered.

## Recipe 4: Choose what to hold

Start with every state-changing app on "ask". Move an app to "free" only after a set of recorded runs on dummy data shows no wrong clicks, and move it back when the app's layout changes. Do not rely on a confidence score to catch pop-ups: in one study the self-check did worse than chance on them.

## Testing note

On 2026-12-30, `python3 examples/test_action_gate.py` passed 8 of 8 tests on made-up actions and screens. The gate was not connected to a real desktop or a vendor product. Recipes 1, 2 and 4 are illustrative.
