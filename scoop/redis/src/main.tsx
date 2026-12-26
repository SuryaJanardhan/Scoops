import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { CodeExamples } from '@scoops/core/code-examples'
import { CacheAsideVisual, EvictionPolicyVisual } from './redis-visuals'
import { redisSnippets } from './snippets'

const visuals = {
  'cache-aside-invalidation': <CacheAsideVisual />,
  'rdb-aof-persistence': <EvictionPolicyVisual />,
} as Record<string, React.ReactNode>

createRoot(document.getElementById('root')!).render(<Course id="redis" custom={(lesson) => {
  const code = redisSnippets[lesson.id]
  return { body: <><Reading lesson={lesson} visual={visuals[lesson.id]} />{code && <CodeExamples items={code} />}</> }
}} />)
