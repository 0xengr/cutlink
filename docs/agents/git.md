# Git rules

## Default: ask before mutating git

Never run a mutating git command without explicit approval. This includes `git add`, `git restore`, `git reset`, `git commit`, `git commit --amend`, `git push`, `git stash`, `git clean`, `git checkout --`, `git switch`, `git rebase`, `git merge`, `git cherry-pick`, `git tag`, and `git config`.

Read-only commands need no approval: `git status`, `git diff`, `git log`, `git show`, `git ls-files`, `git branch --show-current`.

Before any mutating command covered by the default rule, ask with the `question` tool: name the exact command, the exact files, and the exact commit message. Run it only after explicit approval. Never treat silence, an earlier approval, or an inference as permission.

## Pre-authorized exception: /implement

The final commit step of the `/implement` skill is approved by that workflow: it may stage the files it changed and commit them to the current branch without a separate approval step. Everything else above still holds — no pushing, no amending, rebasing, or resetting, and no staging outside that step.

## Staging

Outside the `/implement` commit step, do not stage files on your own. Propose the files first, then ask. Flag secrets, `.env` files, build output, and unintended generated files before staging.

## Commit messages

Suggest one commit message with an imperative subject line; add a body only when the change needs context. Describe only what is in the diff. The full `/commit` procedure lives in [.opencode/commands/commit.md](../../.opencode/commands/commit.md).

Never push — pushing needs its own separate, explicit request. After a commit, report the new commit hash and subject.
