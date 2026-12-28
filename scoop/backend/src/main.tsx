import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { AuthComparisonVisual, MiddlewarePipelineVisual, TrafficBalanceLab } from './backend-visuals'

createRoot(document.getElementById('root')!).render(<Course id="backend" custom={(lesson) => {
  if (lesson.id === 'middleware-routing') {
    return { body: <Reading lesson={lesson} visual={<MiddlewarePipelineVisual />} /> }
  }
  if (lesson.id === 'sessions-vs-jwt') {
    return { body: <Reading lesson={lesson} visual={<AuthComparisonVisual />} /> }
  }
  if (lesson.id === 'rate-limiting-caching') {
    return { body: <Reading lesson={lesson} visual={<TrafficBalanceLab />} /> }
  }
}} />)
