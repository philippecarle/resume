# GitHub Issues

Use `gh` from this checkout. Before filing the first issue in a session, run `gh repo view --json nameWithOwner` and confirm the target is `philippecarle/resume`. If it differs, ask before filing.

Issues are public. Keep `.env.local`, private contact details and the application PDF in `artifacts/` out of issues and comments.

## Common operations

- Publish a spec or ticket with `gh issue create --title "..." --body-file -`. Supply the body on standard input.
- Fetch a ticket with `gh issue view <n> --json number,title,state,body,labels,comments,assignees`.
- List open issues with `gh issue list --state open`. Filter with `--label` as needed.
- Change labels with `gh issue edit <n> --add-label <label>` or `--remove-label <label>`.
- Post an explanation with `gh issue comment <n> --body "..."` before running `gh issue close <n>`.

## Parents and blockers

- Use `--parent <parent>` and `--blocked-by <n>,<n>` when creating a ticket.
- For existing tickets, use `gh issue edit <parent> --add-sub-issue <child>` and `gh issue edit <child> --add-blocked-by <blocker>`.
- Check open blockers with `gh api repos/philippecarle/resume/issues/<n> --jq .issue_dependencies_summary.blocked_by`. Start only when all blockers are closed.
- If native links are unavailable, add `Part of #<parent>` and `Blocked by: #<n>, #<n>` at the top of the child body. Check each blocker’s state directly.

**PRs as a request surface: no.**

## Wayfinding operations

Keep Notes, Decisions-so-far and Fog in a `wayfinder:map` issue. Link its children as sub-issues or list them in a task list on the map. Label each child `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling` or `wayfinder:task`.

In map order, take the first open, unassigned child with no open blockers. Claim it with `gh issue edit <n> --add-assignee @me` as the first write. Comment with the answer, close the child and add a summary and link to Decisions-so-far.
