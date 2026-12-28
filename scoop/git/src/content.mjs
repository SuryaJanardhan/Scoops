import { readCourse } from '../../packages/core/src/course-data.mjs'

export const gitGroups = readCourse(`
# Snapshots & Daily Flow
## Three Trees
? You run git add app.js and then edit app.js again before committing. What ends up in the commit? | Only the snapshot captured when you ran git add | Both edits automatically | Neither edit, because the file is still dirty | Git commits the index snapshot, not the live working tree.
? Which command shows only the changes you have already staged for the next commit? | git diff --staged | git diff | git status -s | Plain git diff compares working tree to index; --staged compares index to HEAD.
? You accidentally staged a temporary config file with git add config.env. How do you unstage it without losing your local edits? | git restore --staged config.env | git restore config.env | git rm config.env | Adding --staged resets the index entry while leaving the working tree untouched.
### git-three-areas | Working Tree, Staging Area & Repository
Think of packing a moving box before a trip. Your apartment floor is where you rearrange items freely, the open cardboard box is where you place only what you intend to ship, and the sealed truck holds the boxes you have officially locked in.
Git manages your project across three trees. The working tree holds the live files you edit on disk, the staging area (also called the index) holds the exact snapshot queued for the next commit, and the repository stores committed snapshots. HEAD normally points to the branch whose latest commit you have checked out.
Follow the trace below as app.js moves through one edit cycle. Editing app.js only touches the working tree; running git add copies that snapshot into the staging area; running git commit locks the staged snapshot into HEAD; and git restore --staged rolls the staging entry back to match HEAD without deleting your edit on disk.
A classic mistake is assuming git commit automatically grabs every edited file you saved. If you edit a file after running git add, the newer edit stays in your working tree unless you run git add again before committing.
! Start a Repository or Clone One | For a new folder, run git init and check git status. To work on an existing project, run git clone with its repository URL and enter the created directory. Compare your edits with git diff, stage a selected change with git add -p, then review git diff --staged before committing.
@ trace | Lifecycle of one file across Git's three trees | Action | Working Tree | Staging Area (Index) | Repository (HEAD)
Edit app.js | v2 (modified) | v1 (unchanged) | v1 (last commit)
git add app.js | v2 | v2 (staged) | v1
git commit -m save | v2 | v2 (clean) | v2 (new commit)
Edit and stage v3 | v3 | v3 | v2
git restore --staged app.js | v3 (kept on disk) | v2 (matches HEAD) | v2 (unchanged)
### git-staging-commits | add -p, commit, status & diff
Imagine editing a long essay where you fixed two typos and rewrote the conclusion, and you want to record those as two separate revisions instead of one giant messy update. Picking sentences one chunk at a time keeps every revision focused and easy to review.
Git lets you inspect and curate changes selectively before committing. git status summarizes which files are untracked, modified, or staged; git diff compares pairs of trees; git add -p walks through each changed hunk interactively so you can stage only the lines that belong together; and git commit records the staged snapshot with a message.
Check the table below to see what each inspection command actually compares. Plain git diff shows unstaged edits (working tree vs index), git diff --staged shows what will enter the next commit (index vs HEAD), and git diff HEAD shows everything changed since your last commit combined.
Avoid running git add . blindly right before committing. Without checking git status or git diff --staged first, you risk committing debug print statements, .env secrets, or half-finished experiments that should never enter history.
@ table | What each daily inspection command compares | Command | Compares | Typical Question Answered
git status | All three trees (summary) | What is untracked, modified, or staged?
git diff | Working Tree vs Index | What edits have I not staged yet?
git diff --staged | Index vs HEAD | Exactly what will my next commit contain?
git diff HEAD | Working Tree vs HEAD | What changed in total since last commit?

## History & Refs
? What is HEAD in Git normally pointing to? | The current branch name (such as main), which points to the latest commit | Always a raw detached commit hash | The remote origin server directly | A normal checkout attaches HEAD to a branch so new commits advance it.
? You run git switch -c feat/login while on main. What does Git do? | Creates a new branch at the current commit and switches HEAD to it | Copies the entire repository folder on disk | Deletes uncommitted changes immediately | Branches are lightweight pointers, so creating and switching is instant.
? Which commit expression refers to the commit three steps before the current commit? | HEAD~3 | HEAD-3 | main@3 | The tilde syntax walks first-parent history backward by N commits.
### git-refs-log | HEAD, Branches, Tags & Ways to Refer to Commits
Think of bookmarks in a thick notebook. A printed label glued to page 40 never moves (a tag), a sticky note you move forward each evening marks your current chapter (a branch), and your finger resting on one specific sticky note tells you which chapter you are reading right now (HEAD).
A commit in Git is an immutable snapshot identified by a long hash, and refs are human-friendly names pointing to commits. A branch moves forward automatically when you commit, a tag stays pinned to one commit (great for releases), a remote-tracking branch like origin/main records where the server was last seen, and HEAD points to your active branch (or directly to a commit in detached HEAD state).
Review the table below for every shorthand Git accepts wherever a command asks for a commit. You can pass a branch name like main, a tag like v1.2, a remote ref like origin/main, HEAD for the current commit, or relative syntax like HEAD~3 (three parents back) and HEAD^^^ (same thing for linear history).
Do not make important commits while in detached HEAD state without creating a branch first. As soon as you switch away to another branch, those orphan commits have no branch name pointing to them and become easy to lose until you rescue them from reflog.
@ table | Common ways to refer to a commit | Expression | Points To | Moves on Commit?
main | Tip commit of the local main branch | Yes (when checked out)
v1.2 | Tagged release commit | No (fixed snapshot)
origin/main | Last known tip of remote main | Only on fetch or pull
HEAD | Currently checked-out branch or commit | Yes (advances active branch)
HEAD~3 or HEAD^^^ | Commit 3 first-parents before HEAD | Relative to current HEAD
### git-branch-switch | branch, switch & stash
Picture working at a workbench with half-built pieces spread out when someone urgently asks you to fix a door hinge. You sweep your half-built pieces into a labeled tray under the bench, swap to the hinge job cleanly, fix it, and later dump the tray back onto your bench.
Branches isolate parallel lines of work cheaply using movable pointers, git switch moves HEAD between branches (and git switch -c creates a new one), and git stash temporarily saves uncommitted tracked edits onto a stack so you can switch context with a clean working tree.
Follow the trace below when an urgent bug interrupts feature work. You run git stash push to tuck away your unfinished edits, switch to main, create a hotfix branch, commit the fix, switch back to your feature branch, and run git stash pop to bring your unfinished work right back.
Untracked brand-new files are ignored by plain git stash. If you created a new file that has never been added yet, run git stash -u (include untracked) so it does not stay behind on the next branch you switch to.
@ trace | Interrupting feature work to fix an urgent bug | Step | Command | Working Tree State | Stash Stack
1. Save draft | git stash -u | Clean (matches HEAD) | draft saved on top
2. Fix bug | git switch -c fix/bug main | Only bug fix edits | draft safely stored
3. Return | git switch feat/nav | Clean feature branch | draft safely stored
4. Restore draft | git stash pop | Draft edits restored | Empty again

# Integrating Changes
## Merge & Rebase
? When does Git perform a fast-forward merge instead of creating a merge commit? | When the target branch has no new commits since the feature branch split off | Only when both branches modify the exact same file | Whenever you pass the --no-ff flag | Without divergence, Git just slides the branch pointer forward.
? What happens during git rebase main on a feature branch? | Git replays your feature commits on top of main as brand-new commit hashes | Git deletes main and renames the feature branch | Git automatically resolves every conflict without asking | Rewriting parent commits produces new commit IDs along a linear line.
? Why should you avoid rebasing commits that have already been pushed to a shared branch like main? | It rewrites commit hashes and breaks history for teammates who pulled them | Git physically forbids rebasing more than two commits | Rebasing deletes every tag in the repository | Changing shared history forces collaborators into messy duplicate merges.
### git-merge-conflicts | Fast-Forward, 3-Way Merge & Conflicts
Imagine two writers editing separate copies of a chapter. If the first writer stopped making changes after lending you the copy, handing yours back just updates the master copy with zero fuss. If both writers kept editing different paragraphs (or the exact same sentence) you need to combine both sets of changes carefully.
Merging combines two branch histories. A fast-forward merge happens when the target branch has not moved, so Git simply advances the pointer with no extra commit. A 3-way merge compares both branch tips against their common ancestor and creates a merge commit; a conflict happens when both branches changed the same lines differently.
Inspect the table below to compare fast-forward merges, clean 3-way merges, and conflicted merges. When a conflict occurs, Git pauses and writes conflict markers (<<<<<<<, =======, >>>>>>>) into the file so you choose the exact final text, run git add to mark it resolved, and finish with git commit.
Forgetting to run git add after editing out the conflict markers is a classic hang-up. Also double-check you deleted all three marker lines, leaving stray ======= markers inside source code will break your build immediately.
@ table | Comparing merge outcomes in Git | Merge Type | Target Moved? | Extra Merge Commit? | Conflict Possible?
Fast-forward | No | No (pointer slides) | No
Clean 3-way merge | Yes (different lines) | Yes (2 parents) | No
Conflicted 3-way | Yes (same lines) | Yes (after resolve) | Yes (you pick final code)
### git-rebase-cherrypick | Rebase vs Merge & Cherry-Pick
Think of moving a stack of sticky notes onto a fresh notebook page. Merging keeps both timelines intact and staples them together with a summary note; rebasing peels your sticky notes off the old page and re-sticks them neatly at the bottom of the new page; cherry-picking grabs just one single note and copies it over.
Merge preserves the exact branching history with a merge commit. Rebase moves a branch's commits onto a new base commit by replaying each change, creating a clean linear history with new commit hashes. Cherry-pick applies one specific commit's patch onto your current branch without bringing the rest of its branch.
Compare all three strategies in the table below. Use merge for integrating shared team branches where preserving true history matters; use rebase to keep your own unpushed feature branch up to date cleanly; and use cherry-pick to copy a single urgent hotfix commit onto a release branch.
Rebasing alters commit hashes because every commit's identity depends on its parent. Follow the golden rule of Git: rebase your private local branches all you like, but never rebase commits that other teammates have already pulled and built upon.
@ table | Choosing between merge, rebase, and cherry-pick | Strategy | History Shape | Rewrites Commit IDs? | Best Use Case
git merge | Keeps branch graph | No | Combining shared or long-lived branches
git rebase | Straight linear line | Yes (new hashes) | Updating local unpushed feature branch
git cherry-pick | Copies one commit | Yes (new copy hash) | Backporting a single fix to release

# Remotes & Recovery
## Safe Undo & Sync
? How does git fetch differ from git pull? | fetch downloads remote commits safely without touching your working tree or merging | pull never downloads anything from the remote | fetch automatically overwrites your local uncommitted files | git pull is effectively git fetch followed by merge or rebase.
? You just rebased your private feature branch and need to update the remote branch safely. Which push flag should you use? | git push --force-with-lease | git push --force | git push --delete | --force-with-lease refuses to overwrite new commits pushed by someone else.
? Which command safely undoes a commit already pushed to main without rewriting shared history? | git revert <commit> | git reset --hard HEAD~1 | git commit --amend | revert creates a new inverse commit instead of erasing past commits.
### git-fetch-pull-push | fetch, pull, push & Force-with-Lease
Think of checking your mailbox versus dumping the mail straight onto your kitchen desk. Checking the box lets you see what letters arrived without disturbing your paperwork; dumping them on the desk mixes new mail right into your active workspace.
Remotes are linked copies of your repository (commonly named origin). git fetch downloads new commits and updates remote-tracking refs like origin/main without changing your local branches. git pull runs fetch and then merges (or rebases with --rebase) into your active branch. git push uploads your local commits to the remote.
Look at the table below when syncing with teammates. Prefer git fetch when you want to inspect incoming changes before integrating them. After rebasing your own feature branch, use git push --force-with-lease instead of raw --force so Git aborts if a teammate pushed a commit you have not seen yet.
Running plain git push --force blindly can silently erase a colleague's pushed commits on the shared remote. Always treat --force-with-lease as your default whenever rewriting a pushed personal feature branch.
@ table | Syncing safely with a remote repository | Command | Updates Local Branch? | Touches Working Tree? | Safety Note
git fetch | No (updates origin refs) | No | Always safe to inspect first
git pull | Yes (merge or rebase) | Yes | Can trigger merge conflicts
git push | Updates remote ref | No | Rejects if remote moved ahead
git push --force-with-lease | Overwrites remote ref | No | Aborts if remote has unseen commits
### git-undo-reflog | restore, revert, reset Modes & reflog
Imagine an undo system with three safety levels: putting a draft back on your desk, filing a correction memo on top of a published report, or erasing pages from the binder itself, while a hidden security camera still remembers every page that existed.
Git separates safe public undo from local history rewriting. git restore discards unstaged edits (or unstages with --staged). git revert creates a brand-new commit that cancels an earlier commit safely for shared branches. git reset moves HEAD backward in three modes (--soft keeps index and working tree, --mixed unstages into working tree, --hard wipes both). git reflog records every movement of HEAD locally so lost commits can be recovered.
Trace the three reset modes against git revert in the table below. Only git reset --hard touches your working tree files, which is why it can discard uncommitted work permanently if used carelessly. When you do accidentally reset too far, run git reflog, find the previous commit hash, and run git reset --hard on that hash to bring your branch back.
Never use git reset --hard to undo commits already shared with teammates, and remember that reflog is strictly local to your machine, it expires old unreachable entries eventually, so recover mistakes right away.
@ table | Which trees each undo command modifies | Command | Moves HEAD? | Updates Index? | Changes Working Tree?
git reset --soft HEAD~1 | Yes (back 1) | No (kept staged) | No (kept on disk)
git reset --mixed HEAD~1 | Yes (back 1) | Yes (unstaged) | No (kept on disk)
git reset --hard HEAD~1 | Yes (back 1) | Yes (reset) | Yes (edits wiped!)
git revert HEAD | Yes (+1 new commit) | Yes (matches new) | Yes (inverse applied)
`)
