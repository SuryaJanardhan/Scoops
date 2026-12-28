import { readCourse } from '../../packages/core/src/course-data.mjs'

export const genaiGroups = readCourse(`
# Language Model Foundations
## Tokens & Attention
? Why can two prompts of equal character length have different costs? | The tokenizer can split them into different numbers of tokens | Every word costs exactly one token | Prompt length is always measured in bytes | The model processes token IDs.
? What does a causal attention mask prevent? | Looking at future positions during prediction | Looking back at previous words | Updating any learned weights | The prediction can use only the allowed prefix.
? An assistant forgets the first turn in a long conversation. What would you inspect first? | The exact context actually sent to the model | The color of the chat interface | The maximum batch size used during training | Earlier turns may have been truncated or summarized.
### tokens-context | Tokens, Context & Next-Token Prediction
Complete the sentence “Train 7 leaves at …”. Many times would fit. Once the prompt includes “Train 7 departs 08:30”, the same sentence has a specific answer you can check.
A language model estimates which token could come next. A token is a piece of text represented by a number. The context is the sequence of tokens available for this prediction.
The tokenizer breaks text into pieces. The model scores possible continuations, a decoding rule chooses one, and the chosen token becomes part of the next input. A context window limits how much text can participate. Instructions, conversation history and retrieved passages all take space.
A likely completion can still be wrong. If a train time matters, supply the timetable and ask the model to point to the relevant row.
@ trace | Illustrative generation using a timetable that says 08:30 | Event | Text Available | Next Choice
Read question | When does train 7 leave? | Look for train 7
Include timetable | Train 7 departs 08:30 | Use departure field
Generate answer | Train 7 leaves at | 08:30
### transformer-attention | Transformers & Self-Attention
In “Mira put the milk in the fridge because it needed cooling”, which earlier words help explain “it”?
A transformer updates each token’s representation by mixing information from other positions. Self-attention computes how strongly each allowed position contributes to that update.
A query describes what the current position seeks. Keys describe what previous positions can match. The model compares the query with the keys and turns scores into weights. A weighted combination of values carries information forward. Multiple heads learn different mixtures, and later layers refine them.
A single head’s weights are only one intermediate calculation. Many heads, residual connections and feed-forward layers contribute to the final answer.
@ table | One simplified attention head at “it” | Earlier Word | Weight | Contribution
milk | 0.60 | 60% of its value vector
fridge | 0.25 | 25% of its value vector
other positions | 0.15 | Remaining weighted information

## Training & Decoding
? What changes during ordinary supervised fine-tuning? | Learned model parameters or adapters | Only the current prompt | Only the retrieval index | Example responses supply a training signal.
? What does lowering temperature typically do? | Concentrates probability on higher-scoring choices | Increases the context limit | Verifies facts against sources | Temperature rescales scores before sampling.
? A report varies between runs. What would you hold fixed for a controlled comparison? | Input, model version and decoding settings | Only the report filename | Only the output length | Changing multiple inputs obscures the cause.
### model-training | Pretraining, Instruction Tuning & Preferences
A model can finish a paragraph fluently yet struggle to follow “give only the date”. Different training stages teach different behavior.
Pretraining learns patterns from examples of text. Instruction tuning uses demonstrations of responses to requests. Preference training uses comparisons between responses to guide behavior.
For a support task, pretraining supplies language patterns. Demonstrations show how to answer with a policy citation. Preference comparisons can favor an answer that admits missing evidence. Evaluate on held-out questions that were excluded from training.
Training performance alone can reward memorization. Split near-duplicate tickets together so the evaluation measures generalization.
@ table | One support question at different stages | Stage | Signal | Intended Behavior
Pretraining | Next token | Fluent text
Instruction tuning | Request and target response | Follow a requested format
Preference training | Preferred vs rejected answer | Favor evidence-backed replies
### sampling-decoding | Temperature, Top-p & Decoding
A writing assistant may need several alternative headlines. A receipt extractor usually needs consistent field names. The same model can use different selection rules.
Decoding chooses a token from model scores. Temperature adjusts how concentrated the distribution is. Top-p keeps a high-probability set whose cumulative probability reaches a chosen threshold.
Suppose three options have probabilities 0.60, 0.25 and 0.15. At top-p 0.8 the first two reach 0.85. A sampler can renormalize them and draw one. Greedy decoding always chooses a highest-scoring option at that position.
Low variability cannot establish correctness. Validate dates, numbers and required fields using the original input.
@ table | Top-p 0.8 on a three-token distribution | Candidate | Probability | Cumulative | Kept
A | 0.60 | 0.60 | Yes
B | 0.25 | 0.85 | Yes
C | 0.15 | 1.00 | No

# Building Applications
## Prompts & Tools
? Which instruction helps with missing evidence? | Specify an explicit unknown result | Always require a confident answer | Increase randomness until a date appears | Give the model a valid way to abstain.
? What validates the shape of a tool request? | A schema check | A similarity score | The model’s confidence | Types and required fields can be checked in code.
? A model requests a refund for another customer. What must decide access? | Server-side authorization for the current user | The wording of the request | A valid JSON object | A well-formed call still requires permission.
### prompting-structured-output | Prompt Design & Structured Output
An invoice says “Total 24.50” but gives no currency. The application needs two fields without inventing the missing currency.
A prompt specifies a task, relevant evidence and constraints. Structured output uses a schema to define acceptable fields, types and values.
Separate instructions from invoice text. Give one example of a missing value and allow null for currency. Parse the response, validate the schema, then compare the amount to the invoice. Reject results that fail these checks.
A valid data type can hold the wrong value. Include ambiguous dates and missing fields in your evaluation examples.
@ table | Extract two fields from “Total 24.50” | Field | Required Type | Accepted Result
amount | Number | 24.50
currency | Currency code or null | null
### tool-calling | Tool Calling & Validation
A customer asks where order 42 is. Its shipping status can change minutes after a model was trained.
Tool calling lets a model propose a named function and arguments. Application code validates the request, executes an allowed operation and returns its result to the model.
Define a read-only lookup that accepts an order number. Check order ownership using the signed-in session. If authorized, read the shipping record and give the model the status and timestamp for its answer.
Keep write operations behind explicit approval and use an idempotency key when repeating a request could cause a second side effect.
@ trace | An authorized lookup of order 42 | Event | Application | Evidence
Question received | Propose lookup(42) | No result yet
Validate request | Verify ownership | Access granted
Run lookup | Read order record | Shipped at 10:15
Compose response | Cite returned status | Order 42 shipped

## Retrieval & Grounding
? What does a high embedding similarity suggest? | Related meaning under that model | A verified answer | A document the user always has permission to see | Similarity ranks candidates.
? Why include keyword search for product manuals? | Exact codes can matter more than paraphrases | It automatically removes obsolete versions | It guarantees every answer has a citation | Exact matches complement semantic retrieval.
? A cited document contradicts the answer. What should the evaluator check? | Whether the passage supports the specific claim | Whether the source URL opens | Whether the answer was short | Citation presence alone cannot establish support.
### embeddings | Embeddings & Vector Similarity
“Money back” and “refund” share meaning even though their spelling differs. A search system can use this connection to find a relevant policy.
An embedding represents text as a list of numbers. A similarity measure compares two such representations so the search system can rank related passages.
Encode a question and candidate passages with compatible encoders. Cosine similarity compares the directions of their vectors. Rank candidates by the resulting scores and read the best matches before using them as evidence.
Scores depend on model, corpus and metric. Calibrate a threshold on labeled examples, including questions with no matching document.
@ table | Illustrative scores for “Can I get my money back?” | Document | Cosine Similarity | Rank
Refund policy | 0.91 | 1
Return labels | 0.74 | 2
Warehouse hours | 0.21 | 3
### chunking-hybrid-search | Chunking & Hybrid Search
A customer asks, “Can I return an X7?” The general guide explains returns, the product specifications mention X7, and only the X7 policy contains the exceptions. How can search find that page when the user phrases the question differently?
Chunking splits documents into searchable passages. Hybrid search combines keyword matching with embedding-based retrieval.
Keep the rule and its exceptions together. Store the source, heading, version and access scope alongside each passage. Retrieve candidates from both search methods, combine their ranks, then remove duplicates. Test with exact product codes and paraphrased questions.
Overlapping chunks can preserve boundary context but fill a short candidate list with repeated text. Measure the fraction of questions where supporting evidence appears among the first few results.
@ table | Search for a return rule containing the exact code X7 | Passage | Keyword Rank | Semantic Rank
X7 return policy | 1 | 2
General return guide | 3 | 1
X7 specifications | 2 | 8
### rag-reranking-citations | RAG, Reranking & Citations
The user asks whether a 14-day-old purchase qualifies. A shipping guide and a return policy both mention days, but only one establishes the deadline.
Retrieval-augmented generation (RAG) supplies retrieved documents to the model. A reranker evaluates candidate passages against the full question before generation.
Retrieve a broad candidate set, rerank the question-passage pairs and keep the evidence that fits the prompt budget. Ask the model to cite the exact passage for each policy claim. If eligibility also depends on the item category, ask for it before making a promise.
Check retrieval and generation separately. A model cannot reliably cite an exception that retrieval left out. Even when the passage is present, verify that the response respects its conditions.
@ trace | Find evidence for a refund request | Event | Candidate Set | Decision
Retrieve | Policy, labels, shipping | Keep three candidates
Rerank | Policy and labels | Remove shipping guide
Generate | Policy paragraph A | Cite 30-day limit and check exceptions

## Agents & Integration
? What should follow a tool action in an agent loop? | Inspect the actual result | Assume the action succeeded | Skip directly to another write | Decisions should use observations.
? What does MCP standardize? | How applications discover and use capabilities exposed by servers | Model training loss | How many tokens a document contains | MCP defines a client-server protocol.
? How can an agent avoid an endless retry loop? | Limit steps and stop on repeated failures | Raise temperature indefinitely | Drop all tool errors from context | Explicit budgets bound time and work.
### agent-loops | ReAct Agents & Bounded Workflows
A support assistant must find an order, check a policy, and draft a reply. One result determines which lookup should happen next.
An agent chooses actions using a goal and observations. A ReAct-style workflow alternates decisions and actions with evidence from the environment.
Start with a narrow set of allowed tools. Look up the order and use its category to select the policy. Stop once the answer is supported. If a lookup fails twice, report the missing evidence instead of repeatedly calling the same tool.
For a fixed sequence of known steps, a deterministic workflow can be easier to test. Log tool names, outcomes and durations to diagnose failures.
@ trace | A bounded order-support workflow | Event | Observation | Next Action
Read order | Category unknown | Look up order 42
Inspect result | Category is books | Fetch books policy
Check evidence | Rule located | Draft reply and stop
### mcp | Model Context Protocol
A desktop assistant and a web app both need to search the same handbook. Each could use a compatible client to talk to one handbook server.
Model Context Protocol (MCP) provides a common way for a host application to connect to servers offering tools, resources and prompts.
A host manages clients and user permissions. A client negotiates capabilities with its server and discovers available tools. A handbook search tool can return passages, while a resource can expose a document identified by a URI.
Review permissions independently of protocol support. Treat content retrieved from an external server as data, and keep authorization checks in the application and service.
@ table | A handbook server’s capabilities | Capability | Example | Result
Tool | search_handbook | Matching sections
Resource | Handbook document URI | Document text
Prompt | Summarize policy | Reusable instructions

# Quality & Production
## Evaluation & Guardrails
? Which metric directly checks retrieval coverage? | Fraction of questions with a relevant passage in the first k results | Median response length | Tokens per second | Recall-style checks inspect retrieved evidence.
? Where should a tenant boundary be enforced? | In the authenticated application and retrieval filters | Only in model instructions | In the answer formatting template | Enforce access before content enters the prompt.
? A new prompt improves the overall mean but fails all refund exceptions. What should block release? | A required minimum for that critical evaluation slice | Higher fluency on other requests | Lower generation latency | Critical cases need their own acceptance criteria.
### guardrails | Guardrails, Permissions & Privacy
A customer requests their own invoice. The document store also contains invoices belonging to other accounts.
Guardrails are controls that constrain input, data access, tool use and output. Each control addresses a particular failure mode.
Use the authenticated account ID to scope retrieval before ranking. Pass only relevant fields to the model. Validate proposed actions and require review for consequential writes. Check output for unsupported claims and prevent unnecessary personal data from entering logs.
Test the failure path. Missing authorization should produce a clear refusal from application code even when the model proposes a well-formed request.
@ table | Controls around invoice lookup | Boundary | Check | On Failure
Retrieval | Account owns invoice | Exclude document
Tool call | Allowed operation | Decline request
Output | Matches approved fields | Withhold sensitive fields
### evaluations | Evaluation Sets & Failure Analysis
A new search setting answers nine of ten questions correctly but misses the only final-sale exception. The average hides a consequential mistake.
An evaluation set pairs realistic inputs with expected behavior or grading criteria. A regression is a case that used to pass and now fails.
Include routine questions, rare exceptions and unanswerable requests. Compare both versions on the same cases. Record whether evidence was retrieved, whether claims follow the evidence and whether the answer format is usable. Review disagreements with a human.
Keep a held-out set for release decisions. Repeatedly tuning against the same small evaluation set can make the score optimistic.
@ table | A small evaluation split by case type | Case Type | Correct | Total
Routine | 8 | 8
No evidence | 1 | 1
Final-sale exception | 0 | 1

## Serving & Adaptation
? Which part of a request can benefit from prefix caching? | Repeated leading input tokens | Every newly generated token | Any unrelated question with the same length | Cached prefix computation depends on shared input.
? What usually keeps changing product prices current? | Retrieving them from an updated source | Training once on old receipts | Raising the sampling temperature | Current data must come from an updated source.
? A model has the correct facts but consistently misses the required style. What is a reasonable next experiment after prompting? | Fine-tune on curated examples and compare on held-out cases | Increase the number of unrelated documents | Remove the format check | Examples can teach a recurring output behavior.
### latency-caching | Latency, Token Budgets & Caching
A support bot repeats a long policy instruction on every request. Users notice the wait before the first word and the time to finish the answer.
Latency is elapsed time from request to response. Prefix caching can reuse computation for identical leading tokens. Response caching reuses a completed answer for an equivalent request.
Measure time to first token separately from total response time. Keep stable instructions together where the provider supports prefix caching. For answer caches, include permissions, source versions and relevant parameters in the key and expire entries when facts change.
Streaming can make the first words arrive earlier on screen while the full answer still takes time. Measure both speed and quality after shortening context.
@ table | Two requests sharing the same instruction prefix | Part | First Call | Second Call
Stable instructions | Process prefix | Reuse if eligible
New user question | Process input | Process new input
Answer | Generate | Generate again
### finetuning-vs-rag | Prompting, RAG & Fine-Tuning
A retailer wants replies in a consistent voice and accurate prices. Price changes every morning, but the writing style stays stable.
Prompting supplies instructions at request time. RAG retrieves current evidence. Fine-tuning adjusts model parameters or adapters using examples of desired behavior.
Start with a prompt and a measured baseline. Retrieve current prices from an authorized source. If a style problem persists, collect representative input-output pairs and fine-tune a candidate. Compare accuracy, style, latency and cost on held-out cases before switching.
These techniques can work together. Fine-tuning cannot keep facts synchronized with a live database. Retrieval still needs an explicit update and access policy.
@ table | Choose a method for the failure you observed | Need | Initial Experiment | Test
Stable format | Prompt and schema | Valid fields
Changing prices | Retrieve current catalog | Matches current price
Recurring tone errors | Fine-tune with examples | Held-out style review
`)
