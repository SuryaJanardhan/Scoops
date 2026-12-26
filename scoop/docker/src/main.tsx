import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import {
  ComposeStackSvg,
  DockerNetworkVisual,
  ImageLayerVisual,
  LifecycleStateSvg,
  MultiStageSvg,
  StorageMountsSvg,
  VmVsContainerSvg,
} from './docker-visuals'

createRoot(document.getElementById('root')!).render(<Course id="docker" custom={(lesson) => {
  if (lesson.id === 'containers-vs-vms') return { body: <Reading lesson={lesson} visual={<VmVsContainerSvg />} /> }
  if (lesson.id === 'images-layers' || lesson.id === 'dockerfile-build-cache') {
    return { body: <Reading lesson={lesson} visual={<ImageLayerVisual />} /> }
  }
  if (lesson.id === 'multi-stage-builds') return { body: <Reading lesson={lesson} visual={<MultiStageSvg />} /> }
  if (lesson.id === 'container-lifecycle') return { body: <Reading lesson={lesson} visual={<LifecycleStateSvg />} /> }
  if (lesson.id === 'volumes-bind-mounts') return { body: <Reading lesson={lesson} visual={<StorageMountsSvg />} /> }
  if (lesson.id === 'docker-networking') return { body: <Reading lesson={lesson} visual={<DockerNetworkVisual />} /> }
  if (lesson.id === 'docker-compose') return { body: <Reading lesson={lesson} visual={<ComposeStackSvg />} /> }
}} />)
