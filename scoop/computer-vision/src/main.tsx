import { createRoot } from 'react-dom/client'
import { Course, Reading } from '@scoops/core/course'
import { PixelLab } from '@scoops/core/pixel-lab'
import {
  BoxOverlap,
  ConnectivityLab,
  EdgeLab,
  IsolatedSpeckCard,
  LetterboxCheck,
  PixelPicker,
  RecognitionTasksLab,
  ThresholdMask,
} from './vision-labs'

createRoot(document.getElementById('root')!).render(
  <Course
    id="computer-vision"
    custom={(lesson) => {
      if (lesson.id === 'pixels-channels') {
        return { body: <Reading lesson={lesson} visual={<PixelPicker />} /> }
      }
      if (lesson.id === 'resizing-cropping') {
        return {
          body: (
            <>
              <Reading lesson={lesson} />
              <LetterboxCheck />
            </>
          ),
        }
      }
      if (lesson.id === 'spatial-filters') {
        return {
          body: (
            <Reading
              lesson={lesson}
              visual={
                <>
                  <IsolatedSpeckCard />
                  <PixelLab initial="Box blur" />
                </>
              }
            />
          ),
        }
      }
      if (lesson.id === 'edges-canny') {
        return { body: <Reading lesson={lesson} visual={<EdgeLab />} /> }
      }
      if (lesson.id === 'threshold-morphology') {
        return { body: <Reading lesson={lesson} visual={<ThresholdMask />} /> }
      }
      if (lesson.id === 'contours-components') {
        return { body: <Reading lesson={lesson} visual={<ConnectivityLab />} /> }
      }
      if (lesson.id === 'recognition-tasks') {
        return { body: <Reading lesson={lesson} visual={<RecognitionTasksLab />} /> }
      }
      if (lesson.id === 'iou-precision-recall') {
        return { body: <Reading lesson={lesson} visual={<BoxOverlap />} /> }
      }
    }}
  />,
)
