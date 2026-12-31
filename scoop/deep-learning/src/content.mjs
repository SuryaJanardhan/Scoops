import { readCourse } from '../../packages/core/src/course-data.mjs'

export const deepLearningGroups = readCourse(`
# Neural Network Foundations
## Representing an Input
? What does a tensor shape describe? | The size of each axis | The average value of an input | The number of optimizer updates | A shape gives the lengths of the dimensions.
? How does a bias affect a weighted sum? | Adds an offset before activation | Multiplies every input by the same factor | Changes the number of input features | A bias shifts the point at which the unit activates.
? Why does stacking linear layers alone limit what a network can learn? | They compose into one linear map | They always make every output zero | They erase all gradients | A nonlinear activation lets the network bend its decision boundary.
### tensors | Tensors, Features & Batches
Before a model can spot a vertical stripe on a classroom chart, it needs those ink marks as numbers. A 3 × 3 patch holds nine pixels. Grayscale stores one brightness per pixel, while RGB stores three. Grouping four patches together requires tracking every axis cleanly.
A tensor is a grid of numbers arranged along named axes: batch, height, width, and channel. An input feature is one measured number, such as a pixel's brightness. A channel separates measurement types at the same spot (red, green, blue). A batch stacks examples together for parallel processing.
In the lab above, toggle Grayscale to RGB: height and width stay at 3 × 3 while only the channel axis grows from 1 to 3, jumping from 9 to 27 values. Drag the batch slider to 4. Four RGB patches form shape 4 × 3 × 3 × 3, storing 108 numbers.
Check whether your pipeline uses channels-last (batch × height × width × channels) or channels-first before reshaping. Reshaping with the wrong axis order scrambles neighboring pixels and destroys the vertical stripe pattern.
! Check Your Prediction | Add a fifth RGB patch to the 4-patch batch above. Predict the new shape and value count before running any code. Only the batch axis grows: 5 × 3 × 3 × 3 holds 135 values (45 for grayscale).
@ table | Shapes in a channels-last image pipeline | Input | Shape | Number of Values
Grayscale patch | 3 × 3 × 1 | 9
RGB patch | 3 × 3 × 3 | 27
Batch of four RGB patches | 4 × 3 × 3 × 3 | 108
### neuron-relu | Weights, Bias & ReLU
To spot a vertical stripe on a classroom chart, compare a left column and a right column. When the right side is brighter than the left, you likely crossed a stripe edge. You need one calculation that scores that jump and stays quiet otherwise.
A neuron multiplies inputs by learned weights, sums them, and adds a bias offset to shift its trigger point. That raw total is the pre-activation sum. Next, ReLU (Rectified Linear Unit) keeps positive values and clips zero or negative sums to zero. Without nonlinear activations, stacked layers collapse into one flat linear map.
Give right brightness weight 2, left weight −1, and bias −1. With right 3 and left 2, the sum is 6 − 2 − 1 = 3, so ReLU outputs 3. Flip them (right 2, left 3) and the sum hits 4 − 3 − 1 = 0, outputting 0. Holding left at 2 in the lab above, moving right from 1 to 2 crosses zero from −1 to +1.
A zero ReLU output hides how negative the sum became. Both −0.1 and −50 output 0, and a unit stuck below zero sends zero gradient backward. Inspect the pre-activation sum whenever a neuron stays silent.
! Check Your Prediction | Hold left at 2 and slide right from 1 to 4. Predict the sum and output first. At right 4, (2 × 4) − 2 − 1 = 5, so ReLU outputs 5. At right 1 and left 3, the sum is −2, clipped to 0.
@ table | One neuron with fixed weights and bias | Right | Left | Before ReLU | Output
3 | 2 | 3 | 3
2 | 3 | 0 | 0
1 | 3 | −2 | 0

# Learning From Errors
## Optimization
? Which quantity does a loss function measure? | A penalty for a prediction relative to its target | The number of input dimensions | The training set size | Loss supplies an objective for learning.
? What does backpropagation calculate? | Derivatives of the loss with respect to parameters | The next shuffled batch | A new validation split | The chain rule carries each parameter’s contribution backward.
? Training loss jumps after increasing the learning rate. What is a useful first experiment? | Reduce the step size on the same batch | Remove the target labels | Double the input coordinates | An overly large step can overshoot a minimum.
### losses | Predictions, Softmax & Loss
When a chart model classifies a photo as Vertical Stripe, Blank Chart, or Horizontal Stripe, its raw scores (logits) can be arbitrary numbers like 2.4, 0.2, and −0.5. To measure how badly it missed during training, you need probabilities and one penalty number.
Softmax turns raw scores into positive probabilities summing to 1.0, boosting the top score while keeping others above zero. A loss function compares those probabilities with the true label. Classification commonly uses cross-entropy: −ln(p) of the correct class. Continuous predictions like brightness use squared error directly.
Suppose the true label is Vertical Stripe. At probability 0.90, cross-entropy is 0.105, giving a gentle nudge. At 0.50, uncertainty raises the penalty to 0.693. At 0.20, favoring the wrong chart drives the penalty to 1.609, sending a much stronger correction signal. Drag the slider above to watch the curve spike near zero.
Check your framework's loss API before training. Many implementations accept raw logits and apply softmax internally for stability. Running softmax yourself before a logits-based loss applies it twice and distorts your gradients.
! Check Your Prediction | Which pays a larger penalty on the same Vertical Stripe photo: 0.50 or 0.20 probability on the true class? Dropping to 0.20 pushes cross-entropy from 0.693 to 1.609, more than doubling the penalty. At 0.01 it reaches 4.605.
@ table | Loss for a known label | Probability Given to Label | Cross-Entropy | Interpretation
0.90 | 0.105 | Small penalty
0.50 | 0.693 | Uncertain
0.20 | 1.609 | Large penalty
### backpropagation | Backpropagation & Gradient Descent
Once loss flags a wrong stripe prediction, you need to know whether each weight should rise or fall, and by how much. Random guesses across millions of weights are impossibly slow. You need a direct slope pointing downhill.
A gradient measures how fast loss changes with respect to one weight; its sign marks uphill, so subtracting it steps downhill. Backpropagation uses the chain rule backward from the loss to compute every gradient in one pass. Gradient descent then subtracts a fraction of the gradient scaled by the learning rate.
Follow input 2 with target 6. Starting at weight 1, prediction is 2 × 1 = 2 and squared error is (2 − 6)² = 16. The derivative with respect to prediction is −8; multiplying by input 2 gives weight gradient −16. A learning rate of 0.10 sets weight to 1 − 0.10 × (−16) = 2.6, prediction to 5.2, and error drops to 0.64.
Bigger learning rates are not always better. The minimum sits at weight 3.0. Step size 0.125 hits 3.0 (loss 0) in one move, while anything above 0.25 jumps past 5.0 and raises error above 16. Momentum smooths past directions, and Adam adapts step scales per weight.
! Check Your Prediction | Push the learning rate slider to 0.30 and predict the outcome. Weight becomes 1 + 0.30 × 16 = 5.8, prediction hits 11.6, and squared error jumps to (11.6 − 6)² = 31.36, nearly double the starting loss of 16.
@ trace | One update on input 2 with target 6 | Event | Weight | Prediction | Squared Error
Forward pass | 1 | 2 | 16
Gradient −16, step 0.1 | 2.6 | Recompute | Pending
New forward pass | 2.6 | 5.2 | 0.64

## Generalization
? What is an epoch? | A pass through the training set | A single parameter | A probability threshold | One epoch can contain many batch updates.
? What happens to standard dropout during inference? | It is disabled | It drops every unit | It updates weights using test labels | Inference uses the learned network with the appropriate scaling.
? Why keep pictures of the same object in one split? | To reduce leakage from near-duplicate images | To force every image to have the same resolution | To remove all rare labels | Otherwise a model can appear to generalize by recognizing a particular object.
### batches-epochs | Mini-Batches, Epochs & Learning Rates
Training on one classroom chart photo at a time produces noisy updates, while loading thousands at once overflows GPU memory. You need a steady middle ground that fits memory and feeds clean gradient estimates.
A mini-batch is the slice of examples used for one gradient estimate and weight update. An epoch is one full pass across the training set. The learning rate scales each update. Shuffling before every epoch mixes which photos travel together.
With 100 classroom chart photos and batch size 16, six full batches consume 96 photos and run 6 updates. Four photos remain as a partial batch. Keeping it adds a 7th update per epoch, so 3 epochs give 21 optimizer updates. Dropping those 4 leaves 6 updates per epoch (18 total).
Count optimizer steps separately when using gradient accumulation. Summing gradients across four micro-batches of 4 before stepping acts like one effective batch of 16 and triggers only one update per four micro-batches. Step-based schedules depend on that difference.
! Check Your Prediction | Before clicking Drop last 4 above, predict how many updates 3 epochs run without the partial batch. Each epoch stops after 6 full batches, yielding 18 optimizer updates instead of 21.
@ trace | Train on 100 images with batch size 16 | Event | Seen | Remaining | Updates
After first batch | 16 | 84 | 1
After six full batches | 96 | 4 | 6
After partial batch | 100 | 0 | 7
### overfitting | Overfitting, Dropout & Validation
A vertical-stripe detector can hit 99% accuracy on 100 training photos yet fail on a chart photographed near a window. High training scores never prove generalization; the model may have memorized shadows or desk edges instead of stripes.
Overfitting occurs when learning training-set quirks hurts performance on unseen data. Split photos into three roles: a training set to update weights, a validation set to monitor generalization and pick checkpoints, and a locked test set for one final check.
Plot training and validation losses on the same axes. At epoch 1 both are high (0.90 train, 0.96 val). At epoch 5, training falls to 0.29 and validation hits its lowest point at 0.40, our chosen checkpoint. By epoch 12, training drops to 0.06 while validation climbs to 0.72, revealing overfitting.
Keep near-duplicate photos from the same scene in one split so validation tests unseen charts. Regularizers like dropout (randomly silencing activations during training), weight decay (shrinking large weights), and label-preserving augmentation reduce memorization. Never tune repeatedly against the test set.
! Check Your Prediction | A teammate wants to ship epoch 12 because training loss 0.06 beats 0.29. Which checkpoint should you keep for unseen photos? Keep epoch 5: validation loss 0.40 beats 0.72 clearly.
@ table | Select a checkpoint by validation loss | Epoch | Training Loss | Validation Loss
1 | 0.90 | 0.96
5 | 0.29 | 0.40
12 | 0.06 | 0.72

# Learning Image Features
## Convolution & Transfer
? What does a convolutional filter reuse across locations? | The same learned weights | The same input pixel values | The same output regardless of content | Weight sharing lets a pattern be detected at different positions.
? What does stride 2 do? | Moves the filter two input positions per step | Doubles the number of channels | Adds a two-pixel border | Stride sets the spacing between windows.
? Why might you freeze a pretrained backbone initially? | To learn a new classification head with fewer trainable weights | To guarantee perfect results | To remove the need for validation | Freezing preserves existing features while adapting the prediction layer.
### convolution | Convolution, Stride & Pooling
A vertical stripe can appear near the left border, middle, or right edge of a classroom chart. Giving every pixel its own separate weight wastes parameters and forces the network to relearn the same stripe rule at each spot.
A convolutional layer slides one small grid of learned weights, a filter, across the input to produce a feature map. Reusing weights detects the same pattern anywhere. Stride sets the step size between stops. Padding adds zero borders so edges get covered. Pooling summarizes nearby scores, such as max pooling keeping the largest value.
Slide a 3 × 3 vertical-edge filter (−1 left, 0 center, +1 right) over a 5 × 5 chart patch with stripe value 10 in column 2. At stride 1, pad 0, the output is 3 × 3: column 0 scores +30 (stripe enters right), column 1 scores 0 (centered), and column 2 scores −30 (stripe exits left). Stride 2 gives 2 × 2, while pad 1 gives 5 × 5. Max pooling the top-left [+30, 0; +30, 0] window outputs +30.
The lab fixes weights so you can check the arithmetic; real training learns them from data. Note that frameworks call this sliding dot product convolution even though they skip flipping the filter (cross-correlation).
! Check Your Prediction | Before clicking Stride 2 above, predict the output size on the 5 × 5 input with no padding. Stepping two pixels leaves two stops per axis, shrinking the map from 3 × 3 (9 values) to 2 × 2 (4 values).
@ table | Output size of a 3×3 filter on 5×5 input | Stride | Padding Per Side | Output
1 | 0 | 3 × 3
2 | 0 | 2 × 2
1 | 1 | 5 × 5
### transfer-learning | Transfer Learning & Fine-Tuning
Training a deep network from scratch on 600 photos of three recycling bin types overfits fast. Early layers need thousands of varied images just to learn dependable edge, stripe, corner, and texture detectors. Reusing a pretrained model saves both data and time.
Transfer learning reuses a model trained on a large related dataset. The feature extractor is the backbone, and the final layer predicting labels is the head. Freezing locks layer weights so updates skip them. Fine-tuning unfreezes selected backbone layers and adapts them with a small learning rate.
Walk through the three phases above. First, load the pretrained model and match its resizing and normalization. Second, attach a fresh three-output head (one per bin type) and train only that head while the backbone stays frozen, limiting overfitting on 600 photos. Third, unfreeze the final backbone block and fine-tune it with the head at a small learning rate so high-level shapes adapt without erasing early edge filters.
Transfer helps most when source and target visuals match; outdoor photo datasets transfer well to recycling bins. Validate across separate bin locations so accuracy reflects unseen sites, not familiar walls.
! Check Your Prediction | During phase two (Train new head), which weights update when loss flows back from a bin label? Only the three-output prediction head updates; the entire backbone stays frozen until phase three.
@ trace | Adapt a classifier to three labels | Event | Backbone | Head
Load model | Pretrained | Original classes
Train new head | Frozen | Three classes
Fine-tune | Last block trainable | Three classes
`)
