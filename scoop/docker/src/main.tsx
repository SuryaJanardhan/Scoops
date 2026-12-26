import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { DockerNetworkVisual, ImageLayerVisual } from './docker-visuals'

createRoot(document.getElementById('root')!).render(<Course id="docker" custom={(lesson) => {
  if (lesson.id === 'images-layers' || lesson.id === 'dockerfile-build-cache') {
    return { body: <Reading lesson={lesson} visual={<ImageLayerVisual />} /> }
  }
  if (lesson.id === 'docker-networking') {
    return { body: <Reading lesson={lesson} visual={<DockerNetworkVisual />} /> }
  }
}} />)
