import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import {
  AuthComparisonVisual,
  AuthzChecksVisual,
  IdempotencyVisual,
  MiddlewarePipelineVisual,
  PaginationVisual,
  RateLimitAndCapacityVisual,
  RestOrderLifecycleVisual,
  ValidationBoundaryVisual,
} from './backend-visuals'

createRoot(document.getElementById('root')!).render(<Course id="backend" custom={(lesson) => {
  if (lesson.id === 'rest-api-design') {
    return { body: <Reading lesson={lesson} visual={<RestOrderLifecycleVisual />} /> }
  }
  if (lesson.id === 'middleware-routing') {
    return { body: <Reading lesson={lesson} visual={<MiddlewarePipelineVisual />} /> }
  }
  if (lesson.id === 'schema-validation-orm') {
    return { body: <Reading lesson={lesson} visual={<ValidationBoundaryVisual />} /> }
  }
  if (lesson.id === 'pagination-filtering') {
    return { body: <Reading lesson={lesson} visual={<PaginationVisual />} /> }
  }
  if (lesson.id === 'sessions-vs-jwt') {
    return { body: <Reading lesson={lesson} visual={<AuthComparisonVisual />} /> }
  }
  if (lesson.id === 'oauth-rbac') {
    return { body: <Reading lesson={lesson} visual={<AuthzChecksVisual />} /> }
  }
  if (lesson.id === 'idempotency-retries') {
    return { body: <Reading lesson={lesson} visual={<IdempotencyVisual />} /> }
  }
  if (lesson.id === 'rate-limiting-caching') {
    return { body: <Reading lesson={lesson} visual={<RateLimitAndCapacityVisual />} /> }
  }
}} />)
