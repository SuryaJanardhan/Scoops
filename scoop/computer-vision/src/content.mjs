import { readCourse } from '../../packages/core/src/course-data.mjs'

export const computerVisionGroups = readCourse(`
# Image Foundations
## Pixels & Geometry
? Where is pixel (x=2, y=1) in a zero-based image array? | Row 1, column 2 | Row 2, column 1 | Row 3, column 2 | Arrays usually index row before column.
? Which operation removes part of the field of view? | Cropping | Reordering channels | Changing numeric precision | A crop selects a smaller region.
? A red object appears blue after loading. What should you check first? | RGB versus BGR channel order | Classifier batch size | Horizontal field of view | Swapping the first and last color channels exchanges red and blue.
### pixels-channels | Pixels, RGB & Coordinates
Look at a red mark in the image. To describe it to a program you need two things, its location and the amount of red, green and blue at that location.
Computer vision extracts information from images or video. A pixel is one sample at a location. A grayscale pixel has one intensity, while an RGB pixel has red, green and blue channels.
With the origin in the top-left corner, x increases to the right and y increases downward. In a row-major image array, access a point as image[y, x]. The RGB triple (255, 0, 0) is red in a standard eight-bit representation.
Check the channel convention when passing images between libraries. OpenCV commonly loads color images in BGR order, while many displays expect RGB.
@ table | Read three pixels from an RGB image | Coordinates | Array Access | Value
(0, 0) | image[0, 0] | (0, 0, 0) black
(2, 1) | image[1, 2] | (255, 0, 0) red
(1, 2) | image[2, 1] | (255, 255, 255) white
### resizing-cropping | Cropping, Resizing & Interpolation
A 640×480 photo must fit a square input. Stretching it to a square makes a circular wheel look oval.
Cropping selects part of an image. Resizing samples an image onto a new grid. Interpolation estimates values at positions between input samples.
Scale 640×480 to 320×240, then add 40 rows of padding above and below. A point at (200, 100) becomes (100, 50) after scaling and (100, 90) after padding. Apply the same geometry to labels.
Use nearest-neighbor interpolation for discrete class masks to preserve class IDs. For natural images, consider smooth interpolation or area-based downsampling.
@ trace | Fit a landscape photo into a square | Operation | Width × Height | Point
Original | 640 × 480 | (200, 100)
Scale by half | 320 × 240 | (100, 50)
Pad top and bottom | 320 × 320 | (100, 90)

# Classical Vision
## Filters & Edges
? What does a normalized box blur calculate? | A neighborhood mean | A class probability | The largest gradient direction | Equal normalized weights average neighboring values.
? Why do many edge filters use positive and negative weights? | Constant regions cancel while brightness changes survive | To make all pixels white | To preserve every input value | A signed difference responds to contrast.
? Why might you smooth an image before finding edges? | Small noisy variations can produce strong local differences | Smoothing always sharpens fine text | Gradients require an RGB image | Smoothing can reduce spurious responses at the cost of detail.
### spatial-filters | Kernels, Blur & Sharpening
A bright speck interrupts an otherwise dark picture. A blur can soften the speck by mixing it with its neighbors.
A kernel is a small grid of weights. A linear spatial filter multiplies the corresponding input pixels by those weights and adds the products to form one output value.
For a 3×3 patch with one value of 180 and eight zeros, a uniform average is 20. A Gaussian filter gives nearer pixels more weight. Sharpening adds a fraction of the difference between the image and a blurred version.
At an image boundary some neighbors are missing. Reflection, constant padding and cropping the output give different results. Preserve signed intermediate values before clipping them for display.
@ table | Compare operations on an isolated center value 180 | Filter | Calculation | Result
Identity | Keep the center | 180
Box mean | 180 divided by 9 | 20
Unsharp mask, gain 0.5 | 180 + 0.5 × (180 − 20) | 260 before clipping
### edges-canny | Gradients, Sobel & Canny
A dark door against a bright wall makes a vertical boundary. Comparing left and right brightness across that boundary gives a strong response.
A gradient measures how quickly brightness changes and in which direction. Sobel filters estimate horizontal and vertical changes. Canny combines smoothing, gradient analysis, thinning and connected thresholding.
A left-to-right change produces a horizontal gradient across a vertical edge. Canny keeps local maxima along the gradient direction to thin broad responses. Strong candidates survive, and weaker ones survive when connected to strong edges through eligible responses.
A shadow also creates a brightness change, so an edge alone does not establish an object boundary. Raising thresholds can miss low-contrast details.
@ trace | Follow three candidate edges through hysteresis | Event | Strong Response | Connected Weak | Isolated Weak
After thinning | 90 | 45 | 45
Thresholds 30 and 70 | Strong | Weak | Weak
After connectivity check | Keep | Keep | Drop

## Masks & Regions
? What does a binary mask store? | Foreground membership at each pixel | One class for the whole image | The camera frame rate | Each position has two possible labels.
? What happens to small isolated foreground specks during opening? | They can disappear | They are always connected to the largest object | They become new color channels | Erosion removes details smaller than the structuring element.
? Why might diagonally touching pixels count as one object in one program and two in another? | The programs use different connectivity rules | Their image sizes must differ | One program counts only red channels | Eight-connectivity includes diagonal neighbors.
### threshold-morphology | Thresholding & Morphology
Separate bright printed labels from a dark box. Thresholding creates the first rough mask, but tiny spots and holes remain.
Thresholding classifies pixels by intensity. Morphology uses a small shape called a structuring element to change the foreground according to its neighborhood.
For a threshold of 128, keep values at least 128. Erosion retains positions where the entire shape fits inside foreground. Dilation expands foreground where the shape overlaps it. Opening applies erosion then dilation, and closing reverses that order.
Choose the structuring element relative to the smallest detail you want to keep. A large opening can erase thin letters along with noise.
@ table | Choose a cleanup operation | Problem | Order | Typical Effect
White specks | Erode then dilate | Remove small foreground islands
Small black gaps | Dilate then erode | Bridge narrow gaps
### contours-components | Connected Components & Contours
On a conveyor, three separate bright caps make three regions in a binary mask. You need their count, position and outline.
Connected-component labeling gives a distinct ID to each connected foreground region. A contour describes a path around a boundary.
Start with an unlabeled foreground pixel. Visit its connected foreground neighbors until that region is labeled. Count its pixels for area and track the smallest and largest x and y to get a bounding box. Repeat on other unvisited regions.
Touching objects can merge into one component. A contour-derived geometric area may differ from the number of foreground pixels, especially for small shapes.
@ table | Two diagonal foreground pixels | Rule | Neighbors Considered | Components
Four-connected | Horizontal and vertical | 2
Eight-connected | Also diagonals | 1

# Visual Recognition
## Predictions & Evaluation
? Which output identifies each object with a rectangular region? | Object detection | Whole-image classification | Global average brightness | A detector predicts locations and labels.
? What does semantic segmentation predict? | A class per pixel | A single bounding box only | One global confidence score | Each pixel belongs to a semantic category.
? A detector finds every object but also raises many false alarms. Which metric suffers? | Precision | Recall must fall to zero | Image resolution | False positives enlarge the denominator of precision.
### recognition-tasks | Classification, Detection & Segmentation
A street image contains two bicycles. The right output depends on whether you need their presence, location or exact outline.
Classification assigns labels to an image. Object detection predicts labeled boxes. Semantic segmentation gives each pixel a class. Instance segmentation also separates individual objects of one class.
For a bicycle-presence alert, a class score may suffice. Counting bicycles needs separate detections. Estimating the visible area of each bicycle needs separate masks. These tasks require different annotation detail and evaluation.
A class mask can merge two touching bicycles into one labeled area. Counting connected regions only works when the masks actually separate the instances.
@ table | One photo with two bicycles | Task | Output | What You Can Ask
Classification | Bicycle present | Is there a bicycle?
Detection | Two labeled boxes | Where are the bicycles?
Semantic segmentation | Bicycle pixels | Which pixels depict bicycles?
Instance segmentation | Two separate masks | Which pixels belong to each bicycle?
### iou-precision-recall | IoU, Precision, Recall & NMS
Two detections overlap the same bicycle. You want to keep the better box and still count a second nearby bicycle.
Intersection over union (IoU) divides the overlap area by the area covered by either box. Precision measures the fraction of predictions that are correct. Recall measures the fraction of labeled objects found.
For two boxes of area 16 overlapping by 8, their union covers 24, so IoU is one third. Non-maximum suppression (NMS) keeps a high-scoring detection and can suppress lower-scoring boxes of the same class above a chosen overlap threshold.
An NMS threshold controls duplicate suppression. The evaluation threshold determines whether a detection matches a labeled object. Changing either has different consequences for crowded scenes.
@ table | After matching boxes to labels one-to-one | Count or Metric | Value | Calculation
Correct detections | 3 | Three matched objects
False alarms | 1 | One extra prediction
Missed objects | 2 | Two unmatched labels
Precision | 75% | 3 out of 4 predictions
Recall | 60% | 3 out of 5 objects
`)
