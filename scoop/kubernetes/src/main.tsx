import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { K8sReconcileVisual, K8sServiceVisual } from './k8s-visuals'

createRoot(document.getElementById('root')!).render(<Course id="kubernetes" custom={(lesson) => {
  if (lesson.id === 'k8s-architecture' || lesson.id === 'deployments-rollouts') {
    return { body: <Reading lesson={lesson} visual={<K8sReconcileVisual />} /> }
  }
  if (lesson.id === 'services-ingress' || lesson.id === 'ingress-routing') {
    return { body: <Reading lesson={lesson} visual={<K8sServiceVisual />} /> }
  }
}} />)
