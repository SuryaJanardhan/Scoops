import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { CodeExamples } from '@scoops/core/code-examples'
import { AckLifecycleVisual, ExchangeRouterVisual } from './rabbitmq-visuals'
import { rabbitmqSnippets } from './snippets'

const visuals = {
  'exchanges-routing': <ExchangeRouterVisual />,
  'acks-prefetch-retries': <AckLifecycleVisual />,
  'dlq-poison-messages': <AckLifecycleVisual />,
} as Record<string, React.ReactNode>

createRoot(document.getElementById('root')!).render(<Course id="rabbitmq" custom={(lesson) => {
  const code = rabbitmqSnippets[lesson.id]
  return { body: <><Reading lesson={lesson} visual={visuals[lesson.id]} />{code && <CodeExamples items={code} />}</> }
}} />)
