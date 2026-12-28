import type { CodeSnippet } from '@scoops/core/code-examples'

export const gitSnippets: Record<string, readonly CodeSnippet[]> = {
  'git-three-areas': [
    {
      label: 'shell · Start a repo & inspect the 3 areas',
      code: `git init                          # create a new local repo
git clone <url>                   # clone an existing remote repo
git status                        # compare working tree, index & HEAD
git status -s                     # compact status (M = modified, A = staged)`,
    },
  ],
  'git-staging-commits': [
    {
      label: 'shell · Stage, review diffs & commit',
      code: `git add <file>                    # stage one file
git add .                         # stage all changes
git add -p                        # interactively pick specific hunks to stage

git diff                          # unstaged changes (Working Tree vs Index)
git diff --staged                 # staged changes (Index vs HEAD)
git commit -m "feat: add auth"    # save staged snapshot`,
    },
  ],
  'git-refs-log': [
    {
      label: 'shell · Explore commit history & references',
      code: `git log --oneline --graph --all --decorate   # visual branch tree!
git show HEAD                     # inspect latest commit + diff
git show HEAD~3                   # 3 commits ago
git tag v1.0.0                    # pin a readable tag to current commit`,
    },
  ],
  'git-branch-switch': [
    {
      label: 'shell · Create, switch & stash branches',
      code: `git branch                        # list local branches
git branch --sort=-committerdate  # newest active branches first
git switch -c feat/login          # create & switch to a new branch
git switch main                   # switch back to main

git stash push -m "wip: ui"       # temporarily shelve uncommitted edits
git stash pop                     # restore stashed edits`,
    },
  ],
  'git-merge-conflicts': [
    {
      label: 'shell · Merge branches & resolve conflicts',
      code: `git switch main
git merge feat/login              # fast-forward or 3-way merge commit

# If conflicted: edit the files to remove <<<< ==== >>>> markers, then:
git add <resolved-file>
git commit                        # finish the merge
# Or cancel safely:
git merge --abort`,
    },
  ],
  'git-rebase-cherrypick': [
    {
      label: 'shell · Rebase & cherry-pick commits',
      code: `git switch feat/login
git rebase main                   # replay feature commits on top of main

# Copy one specific commit onto your current branch:
git cherry-pick <commit-hash>

# Safety rule: never rebase commits already shared on main!
git rebase --abort                # cancel if conflicts get messy`,
    },
  ],
  'git-fetch-pull-push': [
    {
      label: 'shell · Sync safely with remotes',
      code: `git remote -v                     # inspect remote URLs
git fetch origin                  # download remote commits (safe, no merge)
git pull --ff-only                # fetch + advance only if no divergence
git push -u origin feat/login     # push branch & set upstream tracking

# After rebasing your OWN feature branch:
git push --force-with-lease       # refuses to overwrite teammate commits`,
    },
  ],
  'git-undo-reflog': [
    {
      label: 'shell · Undo safely (restore, revert, reset, reflog)',
      code: `git restore <file>                # discard unstaged edits in working tree
git restore --staged <file>       # unstage file (keep edits on disk!)
git revert <commit>               # safe undo on shared branches (new commit)

git reset --soft HEAD~1           # move HEAD back, keep changes staged
git reset --mixed HEAD~1          # move HEAD back, unstage (default)
git reset --hard HEAD~1           # DESTRUCTIVE: wipe uncommitted changes

git reflog                        # rescue lost commits (last ~90 days)`,
    },
  ],
}
