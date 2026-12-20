# Working notes

## Branching
- Always start new work from an up-to-date `main` on a fresh branch (`git switch main && git pull`, then `git switch -c <type>/<name>`).
- Never continue new changes on a branch from a previous change, even if it is unmerged or its PR is still open. One branch per change, one PR per branch.
- If a change depends on unmerged work, say so and wait for that PR to merge rather than stacking branches.
