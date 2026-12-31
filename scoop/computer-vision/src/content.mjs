import { readCourse } from '../../packages/core/src/course-data.mjs'

export const computerVisionGroups = readCourse(`
# Image Foundations
## Pixels & Geometry
? Where is pixel (x=2, y=1) in a zero-based image array? | Row 1, column 2 | Row 2, column 1 | Row 3, column 2 | Row-major arrays put the row index y before the column index x.
? Which operation removes part of the field of view? | Cropping | Reordering channels | Changing numeric precision | Cropping keeps only a smaller rectangle from the original frame.
? A red cricket ball appears blue after loading a photo. What should you check first? | RGB versus BGR channel order | Classifier batch size | Horizontal field of view | Swapping the first and last color channels trades red and blue.
### pixels-channels | Pixels, RGB & Coordinates
During morning cricket practice you take a photo of a red leather ball sitting beside the white crease line on sunlit grass. To you the ball stands out right away. To a program, that entire photo is just a rectangular table of numbers, so before you can find the ball you need a reliable way to name any dot inside the photo and describe its color.
Computer vision extracts useful information from images and video. A pixel is one tiny sample at a single position. A grayscale pixel holds one brightness value, while an RGB pixel holds three numbers for red, green and blue intensity. Standard eight-bit channels store whole numbers from 0 to 255.
By convention the origin (0, 0) sits at the top-left corner, so x counts columns to the right and y counts rows downward. In a row-major image array you read the red ball at (x=2, y=1) as image[1, 2], row first and column second. In RGB order its value is (255, 0, 0). The white crease pixel at (x=1, y=2) is image[2, 1] with (255, 255, 255).
Check which channel order each library uses before passing images around. OpenCV commonly loads color photos in BGR order, so the same red cricket ball is stored as (0, 0, 255). If you hand that array straight to an RGB viewer without swapping the outer channels, the red ball turns bright blue.
! Check Your Prediction | Look at the 3×3 sample patch before clicking a square. If you move one step down from the red ball at (x=2, y=1), which index in image[y, x] changes and what number becomes larger? Moving down increases the row index y from 1 to 2, landing on image[2, 2].
@ table | Three pixels from the cricket practice patch (RGB order) | Coordinates (x, y) | Array Access | RGB Value | Scene Spot
(0, 0) | image[0, 0] | (0, 0, 0) black | Deep shadow corner
(2, 1) | image[1, 2] | (255, 0, 0) red | Cricket ball
(1, 2) | image[2, 1] | (255, 255, 255) white | Crease line
### resizing-cropping | Cropping, Resizing & Interpolation
Your camera saves the cricket practice photo at 640×480 pixels, with the center of the red ball at (x=200, y=100). A detection model requires a square 320×320 input. If you squeeze 640 columns and 480 rows straight into 320×320, the horizontal axis shrinks harder than the vertical axis, turning the round ball into an oval.
Cropping cuts out a smaller region of the frame and discards the rest. Resizing maps the image onto a new grid of rows and columns. Interpolation fills in new pixel values when target positions fall between the original samples. To preserve shape without throwing away the edge of the pitch, engineers scale both sides by the same factor and fill the leftover margins with padding, a step called letterboxing.
Follow the ball center at (200, 100) through letterboxing. First scale 640×480 by 0.5 in both directions so the photo fits cleanly inside 320×240. Halving both coordinates moves the ball to (100, 50). Next add 40 rows of padding above and 40 rows below to reach 320×320. The x value stays 100, while y shifts down by 40 rows to (100, 90). Whenever the model later predicts a box in the 320×320 frame, reverse those steps in opposite order: subtract 40 from y to get (100, 50), then divide both values by 0.5 to recover (200, 100) in the original photo.
Pick the interpolation rule to match what the pixels represent. Smooth or area-based resampling works well for natural cricket photos because neighboring shades blend cleanly. For discrete class masks where 1 means grass and 2 means ball, use nearest-neighbor interpolation so you never invent a fake average ID like 1.5.
! Try a Second Case | Suppose your model predicts a second ball at (160, 200) inside the padded 320×320 square. Where was it in the original 640×480 photo? Subtract 40 from y to reach (160, 160), then divide both coordinates by 0.5 to get (320, 320). A prediction at (160, 20) would sit inside the top padding bar rather than on the real photo.
@ trace | Letterbox the 640×480 cricket photo into a 320×320 square | Operation | Width × Height | Ball Center (x, y)
Original | 640 × 480 | (200, 100)
Scale by 0.5 | 320 × 240 | (100, 50)
Pad 40 top and 40 bottom | 320 × 320 | (100, 90)

# Classical Vision
## Filters & Edges
? What does a normalized box blur calculate? | A neighborhood mean | A class probability | The largest gradient direction | Equal positive weights that sum to one average neighboring pixels.
? Why do many edge filters use positive and negative weights? | Constant regions cancel while brightness changes survive | To make all pixels white | To preserve every input value | Opposite signs subtract neighboring values, so flat patches drop toward zero.
? Why might you smooth a cricket photo before finding edges? | Small noisy variations can trigger false local differences | Smoothing always sharpens fine text | Gradients require an RGB image | Averaging calms sensor specks so true edges stand out more clearly.
### spatial-filters | Kernels, Blur & Sharpening
A single sunlit dust speck shows up with brightness 180 on a dark net patch where all eight surrounding pixels are 0. If you jump straight to searching for shapes, that stray bright dot looks just as dramatic as a real edge. Mixing each pixel with its neighbors calms isolated specks before later stages run.
A kernel is a small grid of weights, often 3×3. A linear spatial filter lays the kernel over a patch of the image, multiplies each input pixel by the weight sitting on top of it, and sums the products into one output value. A box blur gives every neighbor equal weight and divides by the count. A Gaussian filter gives closer neighbors more weight than corners so edges blur more gently.
Walk through the 3×3 dark patch with the bright center at 180 and eight 0s around it. An identity kernel leaves the center untouched at 180. A normalized 3×3 box blur adds all nine numbers (180 plus eight zeros) and divides by 9, bringing the speck down to 20. Sharpening runs the opposite idea through an unsharp mask: measure how much the original rises above the blurred version (180 minus 20 equals 160), scale by a gain such as 0.5 to get 80, and add it back to reach 260 before clipping.
At the outer border of a photo, some kernel positions hang past the edge. Mirroring pixels, padding with a constant like zero, or skipping the border all yield slightly different boundary outputs. Keep signed or out-of-range numbers in a wider numeric type during intermediate math, then clip them to 0 through 255 only when saving or displaying the image.
! Predict Before Sliding | On the five-column stripe in the lab below, columns 0 to 2 are 0 and columns 3 to 4 are 180. Before clicking Right, predict what happens to the box blur output as the 3×3 window slides from Left to Right. It sees 0 bright pixels at Left (mean 0), 3 bright pixels at Center (mean 60), and 6 bright pixels at Right (mean 120).
@ table | Three filters on an isolated center speck of 180 (eight 0 neighbors) | Filter | Calculation | Output Value
Identity | Keep the center pixel only | 180
Box blur (3×3) | (180 + 0 + ... + 0) ÷ 9 | 20
Unsharp mask, gain 0.5 | 180 + 0.5 × (180 − 20) | 260 before clipping to 255
### edges-canny | Gradients, Sobel & Canny
In the cricket practice shot, a dark wooden stump stands upright against a bright sunlit wall. Looking strictly across the stump from left to right, brightness drops sharply right where the wood starts and jumps right where it ends. Measuring how fast brightness changes turns raw pixels into candidate boundaries.
A gradient records both the strength and the direction of local brightness change. Sobel filters estimate horizontal and vertical gradients with signed 3×3 kernels. Canny edge detection chains four steps together: gentle smoothing to suppress noise, Sobel gradient calculation, thinning (keeping only the strongest ridge pixel across each edge), and hysteresis thresholding with a low cutoff and a high cutoff.
Notice why a vertical stump triggers a horizontal gradient: the change runs left to right across the vertical line. After thinning, suppose a chain of four neighboring responses reads 90, 45, 0, 45 with low threshold 30 and high threshold 70. The 90 exceeds 70, so it is a strong edge and stays automatically. Both 45 values fall between 30 and 70, making them weak candidates. The first 45 touches 90, so hysteresis keeps it. The last 45 is cut off by the 0 below 30, so it gets dropped unless a bridge pixel at or above 30 reconnects it.
A hard shadow cast by the stump across the grass creates a steep brightness change too, so a strong edge never guarantees a real object boundary. Pushing the low and high thresholds higher removes noisy texture, yet it can also erase faint lines on a dusty crease or a dim ball seam.
! Test One Variable | What happens in the lab below if you lower the strong threshold from 70 down to 45 while leaving the zero gap in place? Every 45 now qualifies as strong on its own, so the isolated last pixel turns from Drop to Keep even without a bridge.
@ trace | Hysteresis decision on thinned responses with thresholds 30 and 70 | Stage | Strong (90) | Connected Weak (45) | Isolated Weak (45)
After thinning | 90 | 45 | 45
Classify against 30 and 70 | Strong | Weak | Weak
After connectivity check | Keep | Keep | Drop

## Masks & Regions
? What does a binary mask store? | Foreground membership at each pixel | One class for the whole image | The camera frame rate | Each position holds only two labels, such as 0 for background and 1 for foreground.
? What happens to small isolated foreground specks during opening? | They can disappear | They always merge into the largest object | They turn into new color channels | Opening erodes first, erasing specks narrower than the structuring element.
? Why might diagonally touching pixels count as one object in one program and two in another? | The programs use different connectivity rules | Their image resolutions must differ | One program reads only red channels | Eight-connectivity links diagonal corners while four-connectivity checks only up, down, left and right.
### threshold-morphology | Thresholding & Morphology
You want to pull the bright white crease line and bright marker patch out of the dark shadowed grass in the cricket practice photo. Turning every pixel into foreground or background gives you a quick first draft, yet small sunlit specks sneak in and dim edges punch tiny holes into the shape.
Thresholding labels each pixel as foreground (1) when its brightness meets a chosen cutoff, and background (0) otherwise. The result is a binary mask. Morphology then reshapes that binary mask by sliding a small pattern called a structuring element across every pixel.
With a threshold of 128 on the 4×5 grayscale patch below, five bright pixels survive (130, 175, 200, 245 and 160). Using a 1×3 horizontal structuring element, erosion keeps a pixel only when it and both its left and right neighbors are 1, shrinking the five-pixel patch down to a single center pixel. Dilation turns a pixel on whenever any pixel in that 1×3 bar is 1, expanding the patch to nine pixels and flipping the dim 122 edge pixel on. Opening runs erosion then dilation to erase narrow white specks. Closing runs dilation then erosion to bridge narrow black gaps.
Match the size and shape of your structuring element to the smallest detail you want to preserve. If you lower the threshold to 90, two isolated 90 specks appear at the top and bottom rows; an opening clears both specks cleanly. Make the bar too wide, however, and it wipes out thin crease markings right alongside the noise.
! Check Your Prediction | Before switching the lab below from Raw mask to Open at threshold 90, notice the two stray 90 pixels in the rightmost column. Both sit alone horizontally, so erosion wipes them out before dilation restores the wider middle rows.
@ table | Pick a cleanup sequence for a noisy binary mask | Visual Problem | Operation Order | Effect on Mask
Isolated bright specks | Opening (erode, then dilate) | Removes tiny foreground islands smaller than the kernel
Narrow dark holes or breaks | Closing (dilate, then erode) | Bridges small background gaps inside an object
### contours-components | Connected Components & Contours
Shift from the pitch to a classic vision inspection task: bright plastic caps ride down a dark conveyor belt (the exact same counting job as spotting white practice cones on a dark drill mat). After thresholding gives you a clean binary mask, the software still needs to report how many caps arrived, where each sits, and its outline.
Connected-component labeling walks the foreground pixels and assigns one shared ID to every pixel that can reach another along allowed neighbor steps. A contour traces the outer boundary path around each labeled region, giving you a compact outline for measuring perimeter or drawing overlays.
Scan the mask from top-left to bottom-right. When you hit an unlabeled foreground pixel, start a new ID and explore its connected foreground neighbors until no more remain. Count those pixels to record the region area, and track the smallest and largest x and y values to build its bounding box. Move on and repeat for the next unvisited foreground pixel.
The neighbor rule you pick changes the count. Under four-connectivity, only horizontal and vertical neighbors count as touching, so two bright pixels meeting corner-to-corner become two separate components. Under eight-connectivity, diagonal neighbors also count, merging them into one. Touching caps also merge under either rule, and a smooth polygon contour area can differ slightly from the raw pixel count on small shapes.
! Try a Second Case | Toggle between four-connected and eight-connected in the lab below while two pixels touch only at a corner. Before clicking, predict both the component count and whether the bounding box covers one combined rectangle or two tiny squares.
@ table | Two foreground pixels touching only at a diagonal corner | Connectivity Rule | Neighbors Checked | Components Found
Four-connected | Up, down, left, right | 2 separate regions
Eight-connected | Up, down, left, right plus diagonals | 1 merged region

# Visual Recognition
## Predictions & Evaluation
? Which output identifies each object with a rectangular region? | Object detection | Whole-image classification | Global average brightness | Detectors predict a bounding box and label for every object they find.
? What does semantic segmentation predict? | A class label for every pixel | A single bounding box only | One global confidence score | Semantic segmentation paints each pixel with its category name.
? A detector finds every cricket ball in the video but raises many false alarms on red shoes and cones. Which metric suffers? | Precision | Recall must fall to zero | Image resolution | False positives grow the denominator of precision while leaving recall high.
### recognition-tasks | Classification, Detection & Segmentation
Your cricket practice photo now holds two red cricket balls sitting close together near the white crease line. Before you train a model or label a dataset, decide what question the application actually needs answered, because predicting too little fails the task and predicting too much wastes labeling time.
Whole-image classification assigns one or more labels to the entire frame. Object detection draws a rectangular bounding box and class label around each object. Semantic segmentation assigns a class ID to every pixel. Instance segmentation goes one step further and assigns both a class ID and a unique object ID to every pixel.
If a clip filter only asks whether any cricket ball appears in the frame, classification is enough. Counting two balls in the drill frame requires detection boxes. Measuring the exact visible surface area of each ball separately calls for instance segmentation. Switch between the four modes in the lab below to watch the same two balls take each representation.
Notice the hidden trap with semantic segmentation when two balls touch. Both balls share the same pixel class, so they merge into one combined red blob. Counting connected regions on a semantic mask only recovers the true count when every object keeps a gap between itself and its neighbor.
! Check Your Prediction | Look at the Semantic tab in the lab below where the two cricket balls overlap slightly. Why can you no longer tell how many balls are in the photo just from the mask color, and which tab fixes that? Only Instance segmentation gives Ball #1 and Ball #2 separate IDs.
@ table | One cricket practice photo containing two balls | Task | Model Output | Question It Answers
Classification | cricket_ball: present | Is there a ball anywhere in this photo?
Detection | Two labeled bounding boxes | Where is each ball?
Semantic segmentation | One merged ball pixel mask | Which pixels show a ball?
Instance segmentation | Two separate masks (#1 and #2) | Which pixels belong to each individual ball?
### iou-precision-recall | IoU, Precision, Recall & NMS
A detector scans the cricket practice frame and draws two slightly shifted boxes around the same red ball, scoring 0.92 on the tighter box and 0.78 on the looser duplicate. You want to keep the better box, suppress the duplicate, and still count a second nearby ball cleanly. Measuring overlap precisely makes both cleanup and grading possible.
Intersection over Union (IoU) measures how closely two boxes agree by dividing their shared overlap area by the total area covered by either box together. Precision asks what fraction of the model predictions are truly right (correct detections divided by all predictions). Recall asks what fraction of real objects the model found (correct detections divided by all ground-truth objects). Non-maximum suppression (NMS) removes duplicate predictions by keeping the highest-scoring box and dropping lower-scoring boxes of the same class whose IoU with it meets or exceeds an NMS cutoff.
Work out the exact grid below. Each box covers 4×4 equals 16 cells. When the second box shifts right by 2 columns, the two boxes overlap across 2×4 equals 8 cells. Their union covers 16 plus 16 minus 8 equals 24 cells. That yields an IoU of 8 divided by 24, or 0.33 (one third). In a separate frame containing 5 true objects, suppose the detector outputs 4 boxes: 3 match real objects, and 1 is a false alarm. Two true objects go unmatched. Precision is 3 out of 4 (75%), and recall is 3 out of 5 (60%).
Keep the two IoU thresholds distinct in your head. The NMS threshold decides when a lower-scoring box counts as a duplicate during post-processing. The evaluation IoU threshold decides whether a surviving prediction counts as a match against the ground-truth label during testing. Tightening either cutoff can hide real crowded balls or admit extra duplicates.
! Test One Variable | Slide the second box in the lab below from shift 2 to shift 1 while the NMS cutoff stays at 0.50. Before sliding, predict whether Box B gets kept or suppressed. Overlap jumps to 12 cells and union shrinks to 20 cells, so IoU rises to 0.60, which crosses 0.50 and suppresses Box B.
@ table | Scoring a frame with 5 labeled balls and 4 predicted boxes | Count or Metric | Value | How It Is Computed
Correct detections (TP) | 3 | Predictions matched one-to-one with real balls
False alarms (FP) | 1 | Extra prediction with no matching ball
Missed objects (FN) | 2 | Real balls with no matching prediction
Precision | 75% | 3 correct ÷ 4 total predictions
Recall | 60% | 3 correct ÷ 5 real balls
`)
