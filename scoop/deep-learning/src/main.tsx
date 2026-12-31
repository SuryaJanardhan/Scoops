import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import './dl.css'
import { ShapeLab, StrideLab } from './shape-lab'
import {
  BatchEpochVisual,
  GradientLab,
  LossVisual,
  NeuronLab,
  OverfittingVisual,
  TransferLearningVisual,
} from './dl-visuals'

createRoot(document.getElementById('root')!).render(
  <Course
    id="deep-learning"
    custom={(lesson) => {
      if (lesson.id === 'tensors') return { body: <Reading lesson={lesson} visual={<ShapeLab />} /> }
      if (lesson.id === 'neuron-relu') return { body: <Reading lesson={lesson} visual={<NeuronLab />} /> }
      if (lesson.id === 'losses') return { body: <Reading lesson={lesson} visual={<LossVisual />} /> }
      if (lesson.id === 'backpropagation') return { body: <Reading lesson={lesson} visual={<GradientLab />} /> }
      if (lesson.id === 'batches-epochs') return { body: <Reading lesson={lesson} visual={<BatchEpochVisual />} /> }
      if (lesson.id === 'overfitting') return { body: <Reading lesson={lesson} visual={<OverfittingVisual />} /> }
      if (lesson.id === 'convolution') return { body: <Reading lesson={lesson} visual={<StrideLab />} /> }
      if (lesson.id === 'transfer-learning') return { body: <Reading lesson={lesson} visual={<TransferLearningVisual />} /> }
    }}
  />,
)
