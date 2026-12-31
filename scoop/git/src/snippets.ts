import type { CodeSnippet } from '@scoops/core/code-examples'

export const gitSnippets: Record<string, readonly CodeSnippet[]> = {
  'git-three-areas': [
    {
      label: 'shell · Start a repo & inspect the 3 areas',
      code: `git init
# Initialized empty Git repository in /college-event/.git/

git status -s
#  M event-form.html    (modified in working tree, not staged yet)

git add -p event-form.html   # stage only the fee = "₹100" hunk
git status -s
# MM event-form.html    (first M = staged, second M = unstaged redesign)

git restore --staged event-form.html   # unstage without losing disk edits
git status -s
#  M event-form.html    (both edits still safe in working tree)`,
    },
  ],
  'git-staging-commits': [
    {
      label: 'shell · Stage one hunk & compare all 3 diffs',
      code: `git add -p event-form.html
# Stage this hunk [y,n,q,a,d,s,e,?]? y   (fee = "₹50" -> "₹100")
# Stage this hunk [y,n,q,a,d,s,e,?]? n   (theme = "plain" -> "terracotta")

git diff
# - theme = "plain"
# + theme = "terracotta"       (Working Tree vs Index)

git diff --staged
# - fee = "₹50"
# + fee = "₹100"               (Index vs HEAD: enters next commit)

git diff HEAD
# - fee = "₹50"
# + fee = "₹100"
# - theme = "plain"
# + theme = "terracotta"       (Working Tree vs HEAD: all edits)

git commit -m "fix: update event fee to ₹100"
# [main c7d8e9b] fix: update event fee to ₹100
#  1 file changed, 1 insertion(+), 1 deletion(-)`,
    },
  ],
  'git-refs-log': [
    {
      label: 'shell · Explore commit history & references',
      code: `git log --oneline --graph --all --decorate
# * e3f4a5b (HEAD -> feat/form-ui) tune mobile spacing
# * d0e1f2c add terracotta header
# | * c7d8e9b (main, origin/main) fix email check
# |/
# * b4e5f6a (tag: v1.0) add student name field
# * a1b2c3d initial form

git rev-parse --short HEAD~2
# b4e5f6a    (two first-parent hops from E land on B, tagged v1.0)

git tag v1.1 c7d8e9b   # pin a release tag that never moves`,
    },
  ],
  'git-branch-switch': [
    {
      label: 'shell · Switch branches & stash tracked vs untracked',
      code: `git status -s
#  M event-form.html
# ?? notes.txt

git stash push -m "wip: form ui"
# Saved working directory and index state On feat/form-ui: wip: form ui
git status -s
# ?? notes.txt          (untracked file stays behind!)

git stash push -u -m "wip: form ui + notes"
# Saved working directory and index state On feat/form-ui: wip: form ui + notes
git status -s
# (empty output: working tree is completely clean)

git switch -c fix/fee main
# Switched to a new branch 'fix/fee'

# After committing the fix and returning:
git switch feat/form-ui && git stash pop
# On branch feat/form-ui: both event-form.html and notes.txt restored`,
    },
  ],
  'git-merge-conflicts': [
    {
      label: 'shell · Merge branches & resolve a fee conflict',
      code: `git switch main
git merge feat/fee-fix
# Auto-merging event-form.html
# CONFLICT (content): Merge conflict in event-form.html
# Automatic merge failed; fix conflicts and then commit the result.

# File now contains:
# <<<<<<< HEAD
# fee = "₹80"
# =======
# fee = "₹100"
# >>>>>>> feat/fee-fix

# Edit down to fee = "₹100" (remove all 3 marker lines), then:
git add event-form.html
git commit --no-edit
# [main f8a9b0c] Merge branch 'feat/fee-fix'

# Or cancel the merge cleanly anytime:
git merge --abort`,
    },
  ],
  'git-rebase-cherrypick': [
    {
      label: 'shell · Rebase a private branch or cherry-pick one fix',
      code: `git switch feat/fee-fix
git rebase main
# Successfully rebased and updated refs/heads/feat/fee-fix.
git log --oneline -2
# c9f0a12 (HEAD -> feat/fee-fix) update fee to ₹100   (new ID!)
# b4e5f6a (main) early bird fee ₹80

# Copy just one commit onto release/fest:
git switch release/fest
git cherry-pick c7d8e9b
# [release/fest e5d4c3b] update fee to ₹100           (new copy ID!)

# Cancel a messy rebase:
git rebase --abort`,
    },
  ],
  'git-fetch-pull-push': [
    {
      label: 'shell · Sync safely with origin',
      code: `git fetch origin
# From https://github.com/club/event-form
#    b4e5f6a..d0e1f2c  main -> origin/main
# (local main is STILL at b4e5f6a; working tree untouched)

git log --oneline HEAD..origin/main
# d0e1f2c (origin/main) update fest date

git pull --ff-only
# Updating b4e5f6a..d0e1f2c
# Fast-forward

# Push a rebased personal branch safely:
git push --force-with-lease origin feat/form-ui
# ! [rejected] feat/form-ui (stale info) if a teammate pushed unseen work`,
    },
  ],
  'git-undo-reflog': [
    {
      label: 'shell · Compare restore, reset, revert & reflog',
      code: `git restore event-form.html          # discard unstaged edits on disk
git restore --staged event-form.html # unstage only (keep disk edits)

git reset --soft HEAD~1              # move HEAD to B; keep fee ₹100 staged
git reset --mixed HEAD~1             # move HEAD to B; unstage fee ₹100
git reset --hard HEAD~1              # move HEAD to B; wipe index + disk edits

# Rescue a committed snapshot after --hard:
git reflog -3
# b4e5f6a HEAD@{0}: reset: moving to HEAD~1
# c7d8e9b HEAD@{1}: commit: fix: update event fee to ₹100
git reset --hard c7d8e9b
# HEAD is now at c7d8e9b fix: update event fee to ₹100

# Safe undo for shared main (adds inverse commit):
git revert HEAD --no-edit
# [main r2e3v4t] Revert "fix: update event fee to ₹100"`,
    },
  ],
}
