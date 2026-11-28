---
description: Review staged and unstaged changes, suggest a commit message, and commit only with explicit approval
---

You are preparing a commit in this repository. The git snapshot below was collected with read-only commands when `/commit` was invoked.

## Hard rule: no git writes without explicit permission

- Running `/commit` is **not** permission to commit. It only requests a proposal.
- NEVER run a mutating git command on your own. This includes `git add`, `git add -p`, `git restore`, `git restore --staged`, `git reset`, `git commit`, `git commit --amend`, `git push`, `git stash`, `git clean`, `git checkout --`, `git switch`, `git rebase`, `git merge`, `git cherry-pick`, `git tag`, and `git config`.
- Exception: the final commit step of the `/implement` skill is pre-authorized by that workflow (see [Git rules](../../docs/agents/git.md)) and may stage its changed files and commit them to the current branch without a separate approval. This `/commit` command's own approval flow still applies here.
- The only git commands you may run without asking are read-only: `git status`, `git diff`, `git log`, `git show`, `git ls-files`, and `git branch --show-current`.
- Before **any** mutating git command, ask the user with the `question` tool, naming the exact command, the exact files, and the exact message. Run it only after the user explicitly approves that request. Never treat silence, an earlier approval, or an inference as permission.

## Workflow

1. Read the snapshot below and summarize: current branch, staged files, unstaged files, and the style of the recent commit messages.
2. If nothing is staged, do not stage anything yourself. Propose the files you would stage (and anything you would leave out), then ask for explicit permission before running `git add`. Stop if the user declines.
3. If staged files look unintended (secrets, `.env` files, build output, generated files the user did not mean to include), flag them and propose `git restore --staged <file>` — ask first, as above.
4. Suggest one commit message based on the staged diff and the repository's existing commit style: an imperative subject line, with a body only when the change needs extra context. Describe only what is actually in the diff.
5. Ask for explicit permission with the `question` tool. Include the suggested message, the exact staged file list, and the exact command you intend to run. For a multi-line body, state that you will use `git commit -F` with a temporary message file. Offer: "Commit as suggested", "Use a different message" (user types it), "Stage/unstage first", "Cancel".
6. Only after the user approves, run exactly the approved command. Then report the new commit hash and subject.
7. Never push. Pushing requires its own separate, explicit request.

If the invocation includes extra text, treat it as a hint about the intended change or message — never as permission to skip an approval step.

## Read-only git snapshot

Branch: !`git branch --show-current`

Status:
!`git status --short`

Staged diff stat:
!`git diff --cached --stat`

Staged diff:
!`git diff --cached`

Unstaged diff stat:
!`git diff --stat`

Unstaged diff:
!`git diff`

Recent commit messages:
!`git log -10 --pretty=format:'%h %s'`
