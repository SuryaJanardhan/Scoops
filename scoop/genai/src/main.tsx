import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { DecodingLab } from './decoding-lab'
import {
  AgentLoopVisual,
  ApproachChooserVisual,
  AttentionWeightsVisual,
  EvaluationsVisual,
  GuardrailsVisual,
  HybridSearch,
  McpArchitectureVisual,
  RagPipelineVisual,
  TokensContextVisual,
  ToolCallingVisual,
} from './genai-visuals'

createRoot(document.getElementById('root')!).render(
  <Course
    id="genai"
    custom={(lesson) => {
      if (lesson.id === 'tokens-context') {
        return { body: <Reading lesson={lesson} visual={<TokensContextVisual />} /> }
      }
      if (lesson.id === 'transformer-attention') {
        return { body: <Reading lesson={lesson} visual={<AttentionWeightsVisual />} /> }
      }
      if (lesson.id === 'sampling-decoding') {
        return { body: <Reading lesson={lesson} visual={<DecodingLab />} /> }
      }
      if (lesson.id === 'tool-calling') {
        return { body: <Reading lesson={lesson} visual={<ToolCallingVisual />} /> }
      }
      if (lesson.id === 'chunking-hybrid-search') {
        return { body: <Reading lesson={lesson} visual={<HybridSearch />} /> }
      }
      if (lesson.id === 'rag-reranking-citations') {
        return { body: <Reading lesson={lesson} visual={<RagPipelineVisual />} /> }
      }
      if (lesson.id === 'agent-loops') {
        return { body: <Reading lesson={lesson} visual={<AgentLoopVisual />} /> }
      }
      if (lesson.id === 'mcp') {
        return { body: <Reading lesson={lesson} visual={<McpArchitectureVisual />} /> }
      }
      if (lesson.id === 'guardrails') {
        return { body: <Reading lesson={lesson} visual={<GuardrailsVisual />} /> }
      }
      if (lesson.id === 'evaluations') {
        return { body: <Reading lesson={lesson} visual={<EvaluationsVisual />} /> }
      }
      if (lesson.id === 'finetuning-vs-rag') {
        return { body: <Reading lesson={lesson} visual={<ApproachChooserVisual />} /> }
      }
    }}
  />
)
