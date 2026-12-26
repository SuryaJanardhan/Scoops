import './history.css'
import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { BranchHistory, GitResetModesVisual, GitThreeAreasVisual } from './git-visuals'

createRoot(document.getElementById('root')!).render(<Course id="git" custom={(lesson) => {
  if (lesson.id === 'git-three-areas' || lesson.id === 'git-staging-commits') {
    return { body: <Reading lesson={lesson} visual={<GitThreeAreasVisual />} /> }
  }
  if (lesson.id === 'git-rebase-cherrypick' || lesson.id === 'git-merge-conflicts') {
    return { body: <Reading lesson={lesson} visual={<BranchHistory />} /> }
  }
  if (lesson.id === 'git-undo-reflog') {
    return { body: <Reading lesson={lesson} visual={<GitResetModesVisual />} /> }
  }
}} />)
