import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { CodeExamples } from '@scoops/core/code-examples'
import {
  ExpiryLab,
  DataStructuresVisual,
  CacheAsideVisual,
  WindowLimitLab,
  EvictionPolicyVisual,
  PubSubStreamsLocksVisual,
} from './redis-visuals'
import { redisSnippets } from './snippets'

const visuals = {
  'redis-basics-strings': <ExpiryLab />,
  'redis-hashes-lists-sets': <DataStructuresVisual />,
  'cache-aside-invalidation': <CacheAsideVisual />,
  'redis-rate-limiting': <WindowLimitLab />,
  'rdb-aof-persistence': <EvictionPolicyVisual />,
  'pubsub-streams-locks': <PubSubStreamsLocksVisual />,
} as Record<string, React.ReactNode>

createRoot(document.getElementById('root')!).render(<Course id="redis" custom={(lesson) => {
  const code = redisSnippets[lesson.id]
  return { body: <><Reading lesson={lesson} visual={visuals[lesson.id]} />{code && <CodeExamples items={code} />}</> }
}} />)
