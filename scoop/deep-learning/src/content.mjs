import { readCourse } from '../../packages/core/src/course-data.mjs'

export const deepLearningGroups = readCourse(`
# Neural Network Foundations
## Representing an Input
? What does a tensor shape describe? | The size of each axis | The average value of an input | The number of optimizer updates | A shape gives the lengths of the dimensions.
? How does a bias affect a weighted sum? | Adds an offset before activation | Multiplies every input by the same factor | Changes the number of input features | A bias shifts the point at which the unit activates.
? Why does stacking linear layers alone limit what a network can learn? | They compose into one linear map | They always make every output zero | They erase all gradients | A nonlinear activation lets the network bend its decision boundary.
### tensors | Tensors, Features & Batches
Take a three-by-three patch from a camera image. It contains nine pixels. A grayscale camera reports one brightness for each pixel. A color camera can report three numbers per pixel. How much space does a batch of four patches need?
Deep learning uses layers of adjustable calculations to learn patterns from examples. A tensor is a grid of numbers with one or more axes. An input feature is a measured value, such as a pixel’s brightness.
Start with a small grayscale patch. Each row has three brightness values, and the patch has three rows. A batch stacks several examples together so the same calculation can process them at once. A channel separates types of measurements, such as red, green and blue.
Check which axis represents channels before reshaping an image. Changing the shape without rearranging the data can put neighboring pixels in the wrong positions.
@ table | Shapes in a channels-last image pipeline | Input | Shape | Number of Values
Grayscale patch | 3 × 3 × 1 | 9
RGB patch | 3 × 3 × 3 | 27
Batch of four RGB patches | 4 × 3 × 3 × 3 | 108
### neuron-relu | Weights, Bias & ReLU
A bright patch on the right and a dark patch on the left suggest an edge. A neuron can test that idea with two inputs.
A neuron multiplies inputs by learned weights, adds a bias, then applies an activation function. ReLU keeps positive values and replaces negative ones with zero.
Give the right brightness a weight of 2 and the left brightness a weight of −1. Add a bias of −1. With inputs 3 and 2 the weighted sum is 6 − 2 − 1 = 3. With inputs reversed it becomes 4 − 3 − 1 = 0.
A zero ReLU output can hide a negative input. Inspect the value before activation when diagnosing a unit that always returns zero.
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
A classifier gives the correct label a probability of 0.9 on one photo and 0.2 on another. Both cases give the optimizer different amounts of feedback.
A loss function assigns a penalty to a prediction. Softmax converts class scores into positive probabilities that sum to one. Cross-entropy for one correct class penalizes low probability assigned to that class.
For a correct-class probability of 0.9, negative natural log gives about 0.105. At 0.2 it gives about 1.609. For predicting a continuous quantity, such as brightness, a squared distance can measure the size of the error directly.
Check the loss API. Some implementations take raw scores and apply the softmax calculation internally. Applying softmax twice changes the objective.
@ table | Loss for a known label | Probability Given to Label | Cross-Entropy | Interpretation
0.90 | 0.105 | Small penalty
0.50 | 0.693 | Uncertain
0.20 | 1.609 | Large penalty
### backpropagation | Backpropagation & Gradient Descent
A one-weight model predicts twice its weight. The correct output is 6. Can one update bring it closer?
A gradient measures how loss changes as a parameter changes. Backpropagation computes gradients by following the chain rule through the model. Gradient descent subtracts a scaled gradient from each parameter.
Start with weight 1, prediction 2 and squared error 16. The derivative of the squared error with respect to prediction is −8. Multiply by the input 2 for a weight gradient of −16. A learning rate of 0.1 changes the weight to 2.6, so prediction becomes 5.2 and loss falls to 0.64.
The optimizer chooses the update after gradients are known. Momentum uses past updates, while Adam also keeps estimates of gradient magnitudes to adapt the scale.
@ trace | One update on input 2 with target 6 | Event | Weight | Prediction | Squared Error
Forward pass | 1 | 2 | 16
Gradient −16, step 0.1 | 2.6 | Recompute | Pending
New forward pass | 2.6 | 5.2 | 0.64

## Generalization
? What is an epoch? | A pass through the training set | A single parameter | A probability threshold | One epoch can contain many batch updates.
? What happens to standard dropout during inference? | It is disabled | It drops every unit | It updates weights using test labels | Inference uses the learned network with the appropriate scaling.
? Why keep pictures of the same object in one split? | To reduce leakage from near-duplicate images | To force every image to have the same resolution | To remove all rare labels | Otherwise a model can appear to generalize by recognizing a particular object.
### batches-epochs | Mini-Batches, Epochs & Learning Rates
A folder contains 100 training photos. Memory fits only 16 at a time, so the trainer uses several batches.
A mini-batch is the set of examples used for a gradient estimate. An epoch covers the training data once. The learning rate scales an optimizer update.
Six full batches consume 96 photos. Keeping the final four gives seven updates per epoch if the optimizer steps after every batch. Three such epochs give 21 updates. Shuffling changes which photos contribute together.
Count optimizer steps separately when accumulating gradients across batches. A learning-rate schedule expressed in steps depends on that distinction.
@ trace | Train on 100 images with batch size 16 | Event | Seen | Remaining | Updates
After first batch | 16 | 84 | 1
After six full batches | 96 | 4 | 6
After partial batch | 100 | 0 | 7
### overfitting | Overfitting, Dropout & Validation
The model reaches 99% training accuracy while accuracy on unseen photos falls. It may have memorized backgrounds or labels specific to the training set.
Overfitting happens when learning the training examples hurts performance on new examples. Validation data helps choose settings. A separate test set estimates performance after those decisions.
Inspect training and validation losses together. If validation loss bottoms out at epoch 5 then rises, keep the earlier checkpoint as a candidate. Dropout randomly disables some activations during training. Weight decay discourages large weights, and label-preserving augmentation adds variation.
Keep near-duplicates from the same scene in one split. Comparing many model versions on the test set gradually makes it part of the tuning process.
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
A stripe can occur anywhere in a photograph. A shared filter tests many nearby patches for the same pattern.
A convolutional layer applies learned weights to local regions and builds feature maps. Stride controls movement between regions. Padding extends the boundaries. Pooling summarizes nearby responses.
A 3×3 filter on a 5×5 image fits in three positions horizontally and three vertically at stride 1 without padding. Stride 2 gives two positions along each axis. Max pooling over a 2×2 patch keeps its largest response.
The signed filter in the lab has fixed weights so you can inspect the arithmetic. In training, examples shape those weights. Deep learning libraries commonly use cross-correlation under the name convolution.
@ table | Output size of a 3×3 filter on 5×5 input | Stride | Padding Per Side | Output
1 | 0 | 3 × 3
2 | 0 | 2 × 2
1 | 1 | 5 × 5
### transfer-learning | Transfer Learning & Fine-Tuning
A small team has 600 photos of three kinds of recycling bins. It can start with features learned from a larger image collection.
Transfer learning reuses a model trained on a related task. A backbone extracts features and a prediction head turns those features into labels. Fine-tuning adjusts some existing weights to the new task.
Match the original preprocessing, replace the head with three outputs, and train it with the backbone frozen. Compare that baseline with a small learning rate on the final backbone blocks. Inspect errors for each bin type before accepting a change.
A useful transfer depends on how closely the source features fit the new data. Keep validation locations separate when the goal is to classify bins at unseen sites.
@ trace | Adapt a classifier to three labels | Event | Backbone | Head
Load model | Pretrained | Original classes
Train new head | Frozen | Three classes
Fine-tune | Last block trainable | Three classes
`)
