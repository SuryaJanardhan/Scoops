import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { CacheAsideVisual, EvictionPolicyVisual } from './redis-visuals'

createRoot(document.getElementById('root')!).render(<Course id="redis" custom={(lesson) => {
  if (lesson.id === 'cache-aside-invalidation') {
    return { body: <Reading lesson={lesson} visual={<CacheAsideVisual />} /> }
  }
  if (lesson.id === 'rdb-aof-persistence') {
    return { body: <Reading lesson={lesson} visual={<EvictionPolicyVisual />} /> }
  }
}} />)
