import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { CodeExamples } from '@scoops/core/code-examples'
import {
  BuildCacheVisual,
  ComposeStackSvg,
  DockerNetworkVisual,
  ImageLayerVisual,
  LifecycleStateSvg,
  MultiStageSvg,
  StorageMountsSvg,
  VmVsContainerSvg,
} from './docker-visuals'
import { dockerSnippets } from './snippets'

const visuals = {
  'containers-vs-vms': <VmVsContainerSvg />,
  'images-layers': <ImageLayerVisual />,
  'dockerfile-build-cache': <BuildCacheVisual />,
  'multi-stage-builds': <MultiStageSvg />,
  'container-lifecycle': <LifecycleStateSvg />,
  'volumes-bind-mounts': <StorageMountsSvg />,
  'docker-networking': <DockerNetworkVisual />,
  'docker-compose': <ComposeStackSvg />,
} as Record<string, React.ReactNode>

createRoot(document.getElementById('root')!).render(<Course id="docker" custom={(lesson) => {
  const code = dockerSnippets[lesson.id]
  return { body: <><Reading lesson={lesson} visual={visuals[lesson.id]} />{code && <CodeExamples items={code} />}</> }
}} />)
