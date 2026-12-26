import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { AckLifecycleVisual, ExchangeRouterVisual } from './rabbitmq-visuals'

createRoot(document.getElementById('root')!).render(
  <Course
    id="rabbitmq"
    custom={(lesson) => {
      if (lesson.id === 'exchanges-routing') {
        return { body: <Reading lesson={lesson} visual={<ExchangeRouterVisual />} /> }
      }
      if (lesson.id === 'acks-prefetch-retries' || lesson.id === 'dlq-poison-messages') {
        return { body: <Reading lesson={lesson} visual={<AckLifecycleVisual />} /> }
      }
    }}
  />
)
