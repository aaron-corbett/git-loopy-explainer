# git-loopy explainer

An interactive, single-page walkthrough of [git-loopy](https://github.com/bradcstevens/git-loopy): how humans plan and judge while GitHub Copilot agents execute well-shaped issues in bounded, observable loops.

**Live:** https://aaron-corbett.github.io/git-loopy-explainer/

## What's inside

1. **The loop**: the end-to-end workflow as an infinity loop. Click any of the 8 steps to drill in.
2. **Inside an Iteration**: the 7 sub-steps of one autonomous Iteration.
3. **Watch a Run**: a simulated Dashboard working three issues, including a Checkpoint and a Strike.
4. **Guardrails**: the controls that make unattended execution safe, plus exit codes.
5. **Parallel mode**: Lanes, isolated worktrees, and serialized Integration.
6. **Why it works**: the Smart Zone, the Memento Model, roles, and a glossary.

Every step uses one illustrative example: adding order fulfillment status to OctoCAT Supply, a sample ordering app.

## Presenting

- Keys: `←` `→` step · `1`–`6` switch views · `F` full screen
- Presenter notes are hidden by default. Press `P`, or open [`?presenter`](https://aaron-corbett.github.io/git-loopy-explainer/?presenter), then `T` to toggle notes.
- Deep links: `#loop-5`, `#iteration-3`, `#run`, `#guardrails`, `#parallel`, `#concepts`

## Editing

`index.html` is generated and fully self-contained (no external requests). Edit the files in `src/`, then run:

```powershell
./build.ps1
```

## Notes

git-loopy is an open-source project (MIT license) built on the GitHub Copilot SDK. It is not an officially supported GitHub product. The OctoCAT Supply scenario, issue numbers, commits, and the Run simulation are illustrative.