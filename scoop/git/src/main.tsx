import './history.css'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { CodeExamples } from '@scoops/core/code-examples'
import { GitDiffLab, BranchHistory, GitRefsTreeSvg, GitResetModesVisual, GitThreeAreasVisual } from './git-visuals'
import { gitSnippets } from './snippets'

const visuals = {
  'git-three-areas': <GitThreeAreasVisual />,
  'git-staging-commits': <GitDiffLab />,
  'git-refs-log': <GitRefsTreeSvg />,
  'git-branch-switch': <GitRefsTreeSvg />,
  'git-merge-conflicts': <BranchHistory />,
  'git-rebase-cherrypick': <BranchHistory />,
  'git-fetch-pull-push': <GitRefsTreeSvg />,
  'git-undo-reflog': <GitResetModesVisual />,
} as Record<string, React.ReactNode>

createRoot(document.getElementById('root')!).render(<Course id="git" custom={(lesson) => {
  const code = gitSnippets[lesson.id]
  return { body: <><Reading lesson={lesson} visual={visuals[lesson.id]} />{code && <CodeExamples items={code} />}</> }
}} />)
