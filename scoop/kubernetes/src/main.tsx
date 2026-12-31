import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { CodeExamples } from '@scoops/core/code-examples'
import { AutoscalingLab, RolloutLab, K8sReconcileVisual, K8sServiceVisual } from './k8s-visuals'
import { k8sSnippets } from './snippets'

const visuals = {
  'k8s-architecture': <K8sReconcileVisual />,
  'deployments-rollouts': <RolloutLab />,
  'services-ingress': <K8sServiceVisual initial="LoadBalancer" />,
  'ingress-routing': <K8sServiceVisual initial="Ingress" />,
  'requests-limits-hpa': <AutoscalingLab />,
} as Record<string, React.ReactNode>

createRoot(document.getElementById('root')!).render(<Course id="kubernetes" custom={(lesson) => {
  const code = k8sSnippets[lesson.id]
  return { body: <><Reading lesson={lesson} visual={visuals[lesson.id]} />{code && <CodeExamples items={code} />}</> }
}} />)
