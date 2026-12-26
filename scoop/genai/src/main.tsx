import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { ApproachChooserVisual, RagPipelineVisual, SamplingTempVisual } from './genai-visuals'

createRoot(document.getElementById('root')!).render(
  <Course
    id="genai"
    custom={(lesson) => {
      if (lesson.id === 'sampling-decoding') {
        return { body: <Reading lesson={lesson} visual={<SamplingTempVisual />} /> }
      }
      if (lesson.id === 'chunking-hybrid-search' || lesson.id === 'rag-reranking-citations') {
        return { body: <Reading lesson={lesson} visual={<RagPipelineVisual />} /> }
      }
      if (lesson.id === 'finetuning-vs-rag') {
        return { body: <Reading lesson={lesson} visual={<ApproachChooserVisual />} /> }
      }
    }}
  />
)
