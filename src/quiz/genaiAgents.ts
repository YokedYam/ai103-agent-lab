import type { QuizQuestion } from '../model';

// Implement generative AI and agentic solutions (30-35%). The heart of the
// exam: RAG, agents, tools, orchestration, optimization.
export const GENAI_AGENTS_QUIZ: QuizQuestion[] = [
  {
    id: 'ga-1',
    domain: 'genai-agents',
    scenario:
      'You are building retrieval-augmented generation (RAG) over 4,000 human resources (HR) policy pages. A teammate proposes: embed the user question, search the vector index, then paste the top chunks into the prompt before the model generates.',
    question: 'What is your review verdict?',
    options: [
      { text: 'Correct: retrieve first, then generate with the retrieved context', correct: true, whyRightOrWrong: 'Right. That ordering is the entire pattern: ground the generation in retrieved text so answers come from your documents, not the model\'s training data.' },
      { text: 'Wrong: generation should happen first, retrieval verifies it afterward', correct: false, whyRightOrWrong: 'Generate-then-check describes groundedness detection as a safety net, not the RAG pattern itself. Retrieval must precede generation to ground it.' },
      { text: 'Wrong: the documents should be fine-tuned into the model instead', correct: false, whyRightOrWrong: 'Fine-tuning bakes style and domain behavior into weights. For factual content that changes (policies do), RAG keeps answers current without retraining.' },
      { text: 'Wrong: vector search should be replaced by keyword search', correct: false, whyRightOrWrong: 'Keyword search misses semantic matches. Vector (or hybrid) search is the retrieval layer RAG depends on.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-2',
    domain: 'genai-agents',
    scenario:
      'Your RAG pipeline must ingest a folder of scanned contracts (images inside Portable Document Format (PDF) files) into Azure AI Search.',
    question: 'Put the pipeline in the right conceptual order.',
    options: [
      { text: 'Optical character recognition (OCR) and layout extraction, then chunking, then embeddings, then indexing', correct: true, whyRightOrWrong: 'Right. Scans need OCR before there is text at all; chunk the text, embed each chunk into vectors, and write them to the index.' },
      { text: 'Embeddings, then OCR, then indexing, then chunking', correct: false, whyRightOrWrong: 'You cannot embed images of text meaningfully here; OCR must come first, and chunking before embedding.' },
      { text: 'Indexing, then embeddings, then OCR', correct: false, whyRightOrWrong: 'Indexing is the last step; there is nothing to index before extraction and embedding.' },
      { text: 'Chunking, then OCR, then indexing', correct: false, whyRightOrWrong: 'Chunking operates on extracted text. OCR precedes it for scanned sources.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-3',
    domain: 'genai-agents',
    scenario:
      'An agent needs to check live order status in your fulfillment system when customers ask. The fulfillment system has a REST API.',
    question: 'How does the agent get this ability?',
    options: [
      { text: 'Define a function tool with a schema describing the order-lookup operation, and let the agent call it', correct: true, whyRightOrWrong: 'Right. Function calling is how agents act: you describe the tool\'s name, parameters, and purpose, and the agent invokes it when the conversation needs it.' },
      { text: 'Fine-tune the model on order records nightly', correct: false, whyRightOrWrong: 'Stale by morning and absurdly expensive. Live data is what tools are for.' },
      { text: 'Paste the full order database into the system prompt', correct: false, whyRightOrWrong: 'Context windows are finite and order data changes by the minute.' },
      { text: 'Enable the built-in web search tool', correct: false, whyRightOrWrong: 'Web search grounds on the public internet. Your fulfillment system is not (hopefully) public.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'ga-4',
    domain: 'genai-agents',
    scenario:
      'The exam definition: an AI agent combines three components.',
    question: 'Which three?',
    options: [
      { text: 'A language model, focused instructions, and tools', correct: true, whyRightOrWrong: 'Right. Model for reasoning, instructions for role and boundaries, tools for taking action. That trio is the exam\'s agent definition.' },
      { text: 'A model, a vector store, and a dashboard', correct: false, whyRightOrWrong: 'A vector store is common (for grounding) but not part of the core definition; a dashboard never was.' },
      { text: 'Instructions, memory, and a user interface', correct: false, whyRightOrWrong: 'Memory and UI are valuable additions, but the canonical trio is model, instructions, tools.' },
      { text: 'A model, an API key, and a deployment name', correct: false, whyRightOrWrong: 'Those are connection details for calling a model, not the anatomy of an agent.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 1',
  },
  {
    id: 'ga-5',
    domain: 'genai-agents',
    scenario:
      'Your agent must use seven internal knowledge sources: three SharePoint libraries, two databases, a wiki, and a file share. The team is drowning in per-source tool connections.',
    question: 'What is the Foundry way to simplify this?',
    options: [
      { text: 'Enable Foundry IQ for one central Model Context Protocol (MCP) knowledge connection covering all sources', correct: true, whyRightOrWrong: 'Right. Foundry IQ exists for exactly this: one MCP-based connection point through which every agent in the project reaches all connected knowledge.' },
      { text: 'Merge all seven sources into one giant database', correct: false, whyRightOrWrong: 'A data-engineering project nobody asked for, and the sources have owners and update cycles of their own.' },
      { text: 'Create seven separate agents, one per source', correct: false, whyRightOrWrong: 'Multiplies the orchestration problem instead of solving the connection problem.' },
      { text: 'Have the agent browse SharePoint through web search', correct: false, whyRightOrWrong: 'Internal sources are not web-searchable, and that is not what the built-in tool is for.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'ga-6',
    domain: 'genai-agents',
    scenario:
      'A planning agent decomposes a request and hands subtasks to a billing agent and a shipping agent, then assembles their results.',
    question: 'What is this pattern called in Foundry?',
    options: [
      { text: 'Orchestrated multi-agent solution with agent-to-agent collaboration', correct: true, whyRightOrWrong: 'Right. Agents in Foundry can collaborate with other agents, not just users, enabling orchestrated workflows where specialists handle parts of a larger process.' },
      { text: 'Model parallelism', correct: false, whyRightOrWrong: 'That is an infrastructure technique for splitting one model across hardware, unrelated to task delegation.' },
      { text: 'Federated learning', correct: false, whyRightOrWrong: 'A distributed training technique, not an agent runtime pattern.' },
      { text: 'Retrieval-augmented generation', correct: false, whyRightOrWrong: 'RAG grounds generation in retrieved text. This scenario is about delegation between agents.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'ga-7',
    domain: 'genai-agents',
    scenario:
      'An autonomous remediation agent can restart services and scale resources. The operations director signs off only if a human approves anything destructive, and every action is reviewable later.',
    question: 'Which TWO safeguards satisfy the director?',
    options: [
      { text: 'Approval flow controls gating destructive actions', correct: true, whyRightOrWrong: 'Right. Semiautonomous workflows pause for human approval at defined gates; the study guide names approval flows explicitly.' },
      { text: 'Trace logging of every agent action for audit', correct: true, whyRightOrWrong: 'Right. Auditing through trace logging and provenance metadata is the named pattern for reviewability.' },
      { text: 'A larger context window', correct: false, whyRightOrWrong: 'Context size has nothing to do with control or auditability.' },
      { text: 'Removing all tools from the agent', correct: false, whyRightOrWrong: 'That makes it safe by making it useless. The ask was controlled autonomy, not none.' },
    ],
    multiSelect: true,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-8',
    domain: 'genai-agents',
    scenario:
      'Your chat application needs consistent, deterministic-feeling answers for compliance questions. The team is fiddling with generation parameters.',
    question: 'Which adjustment moves output toward consistency?',
    options: [
      { text: 'Lower the temperature', correct: true, whyRightOrWrong: 'Right. Lower temperature makes token selection more predictable and outputs more consistent; higher invites variation.' },
      { text: 'Raise the temperature', correct: false, whyRightOrWrong: 'Exactly backwards: higher temperature increases variation and creativity.' },
      { text: 'Raise max tokens', correct: false, whyRightOrWrong: 'Max tokens caps response length. It does not influence determinism.' },
      { text: 'Disable streaming', correct: false, whyRightOrWrong: 'Streaming changes delivery, not content selection.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 7',
  },
  {
    id: 'ga-9',
    domain: 'genai-agents',
    scenario:
      'Before release, the team wants automatic checks that the assistant\'s answers are relevant to questions, free of fabrications, and safe.',
    question: 'What does Foundry call this capability?',
    options: [
      { text: 'Evaluations: automated evaluators scoring quality, relevance, groundedness, and safety', correct: true, whyRightOrWrong: 'Right. Evaluators run against model and agent outputs, including fabrication detection and safety evaluations, before and after deployment.' },
      { text: 'Unit tests', correct: false, whyRightOrWrong: 'Unit tests verify deterministic code. Model output quality needs evaluator-based scoring.' },
      { text: 'The model leaderboard', correct: false, whyRightOrWrong: 'The leaderboard compares base models on public benchmarks; it does not score YOUR app\'s outputs.' },
      { text: 'Quota monitoring', correct: false, whyRightOrWrong: 'Quota tracks usage volume, not answer quality.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-10',
    domain: 'genai-agents',
    scenario:
      'A teammate asks why your agent code connects to a "project endpoint" while their older chatbot code hits an Azure OpenAI endpoint directly.',
    question: 'What is the correct explanation?',
    options: [
      { text: 'Agent features run through the Foundry Agent Service on the project endpoint; plain OpenAI-compatible model calls can use the Azure OpenAI endpoint', correct: true, whyRightOrWrong: 'Right. Two access patterns by design: Foundry-native features (agents, Foundry IQ) need the project endpoint and Foundry SDK; OpenAI-syntax model access works through the Azure OpenAI endpoint.' },
      { text: 'The project endpoint is the new name for the OpenAI endpoint', correct: false, whyRightOrWrong: 'They are distinct endpoints serving different APIs against the same deployments.' },
      { text: 'Agents require the OpenAI endpoint; models require the project endpoint', correct: false, whyRightOrWrong: 'Reversed. Agents are the Foundry-native feature.' },
      { text: 'The choice is purely regional', correct: false, whyRightOrWrong: 'Endpoint choice is about API surface, not geography.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'ga-11',
    domain: 'genai-agents',
    scenario:
      'Users paste long meeting transcripts and ask for action items as structured JavaScript Object Notation (JSON) your tracker can ingest. Sometimes the model adds chatty commentary that breaks parsing.',
    question: 'What is the BEST first fix?',
    options: [
      { text: 'Use structured output / JSON mode so responses must conform to a schema', correct: true, whyRightOrWrong: 'Right. Structured output constrains generation to a schema, eliminating the chatty wrapper problem at the source.' },
      { text: 'Parse with regular expressions and strip the commentary', correct: false, whyRightOrWrong: 'Fragile post-processing for a problem the platform can prevent outright.' },
      { text: 'Switch to a reasoning model', correct: false, whyRightOrWrong: 'Reasoning power is not the issue; output format discipline is.' },
      { text: 'Lower max tokens until the commentary does not fit', correct: false, whyRightOrWrong: 'You would truncate the data along with the chatter.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-12',
    domain: 'genai-agents',
    scenario:
      'An agent must remember what a customer said earlier in the conversation and across sessions (their open case, preferences).',
    question: 'How is this handled in an agent design?',
    options: [
      { text: 'Conversation tracking plus a memory store the agent reads and writes, such as a database keyed by user', correct: true, whyRightOrWrong: 'Right. Agents integrate conversation memory: in-session tracking plus a persistent store (Cosmos DB is typical) for cross-session state.' },
      { text: 'Models remember users automatically between sessions', correct: false, whyRightOrWrong: 'Models are stateless between calls. Everything remembered must be supplied or stored by the application.' },
      { text: 'Raise the temperature so the model improvises continuity', correct: false, whyRightOrWrong: 'Temperature controls randomness. Improvised continuity is fabrication.' },
      { text: 'Store the chat log in the model\'s weights via fine-tuning', correct: false, whyRightOrWrong: 'Fine-tuning is training, not memory, and per-user retraining is not a real pattern.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-13',
    domain: 'genai-agents',
    scenario:
      'Finance flags a spike in token spend. You need per-request visibility: which agent runs burned tokens, where latency went, and whether safety filters triggered.',
    question: 'What does the study guide call this practice?',
    options: [
      { text: 'Observability: tracing with token analytics, latency breakdowns, and safety signals', correct: true, whyRightOrWrong: 'Right, and verbatim from the optimize-and-operationalize skill: set up observability by implementing tracing, token analytics, safety signals, and latency breakdowns.' },
      { text: 'Profiling', correct: false, whyRightOrWrong: 'Profiling is code-level performance analysis; this is request-level operational telemetry for AI workloads.' },
      { text: 'A/B testing', correct: false, whyRightOrWrong: 'Experimentation compares variants; it does not explain spend per run.' },
      { text: 'Penetration testing', correct: false, whyRightOrWrong: 'Security testing, unrelated to cost and latency visibility.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-14',
    domain: 'genai-agents',
    scenario:
      'For a complex compliance-review flow, the architect proposes the model draft an answer, critique its own draft against a checklist, then revise before responding.',
    question: 'What is this technique?',
    options: [
      { text: 'A self-critique / reflection loop', correct: true, whyRightOrWrong: 'Right. Model reflection and self-critique loops are named exam techniques for improving output quality on high-stakes tasks.' },
      { text: 'Few-shot prompting', correct: false, whyRightOrWrong: 'Few-shot supplies examples in the prompt; it does not iterate on the model\'s own draft.' },
      { text: 'Quantization', correct: false, whyRightOrWrong: 'A model compression technique, nothing to do with output review.' },
      { text: 'Speculative decoding', correct: false, whyRightOrWrong: 'An inference speed optimization, not a quality loop.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-15',
    domain: 'genai-agents',
    scenario:
      'A cost-sensitive triage flow should answer easy questions with a cheap, fast model and escalate genuinely hard ones to a frontier model.',
    question: 'What is this design called?',
    options: [
      { text: 'Orchestrating multiple models (a routing / hybrid flow)', correct: true, whyRightOrWrong: 'Right. Orchestrating multiple models, flows, or hybrid language-model-plus-rules engines is a named pattern: route by difficulty, pay frontier prices only when needed.' },
      { text: 'Model distillation', correct: false, whyRightOrWrong: 'Distillation trains a small model from a large one offline; this scenario routes between live models.' },
      { text: 'Load balancing', correct: false, whyRightOrWrong: 'Load balancing spreads identical work for capacity; routing here is by task difficulty, not load.' },
      { text: 'Prompt caching', correct: false, whyRightOrWrong: 'Caching reuses computed prefixes; it does not pick models.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-16',
    domain: 'genai-agents',
    scenario:
      'Your agent should run code the model writes to analyze a spreadsheet a user uploads, without you provisioning any execution infrastructure.',
    question: 'Which tool fits?',
    options: [
      { text: 'The built-in code interpreter tool', correct: true, whyRightOrWrong: 'Right. Code interpreter is a built-in agent tool: the model writes code and runs it in a managed sandbox.' },
      { text: 'A custom function tool wrapping Azure Functions', correct: false, whyRightOrWrong: 'Viable for YOUR predefined operations, but the ask is running model-authored analysis code, which the built-in sandbox already provides.' },
      { text: 'The web search tool', correct: false, whyRightOrWrong: 'Search retrieves; it does not execute.' },
      { text: 'A Logic Apps workflow', correct: false, whyRightOrWrong: 'Workflows run predefined deterministic steps, not ad hoc generated code.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'ga-17',
    domain: 'genai-agents',
    scenario:
      'You must connect an agent to a third-party ticketing product whose vendor publishes an integration speaking the Model Context Protocol.',
    question: 'Why is this good news?',
    options: [
      { text: 'MCP is the standard way to wire external tools into Foundry agents, so the integration plugs in consistently', correct: true, whyRightOrWrong: 'Right. MCP connections are how custom and third-party tools attach to agents in a consistent, extensible way: no bespoke adapter needed.' },
      { text: 'MCP means the tool runs inside the model', correct: false, whyRightOrWrong: 'Tools never run inside models; MCP standardizes how agents call them.' },
      { text: 'MCP replaces the need for authentication', correct: false, whyRightOrWrong: 'Connections still authenticate; the protocol standardizes the interface, not the trust.' },
      { text: 'MCP is only for knowledge sources, so this will not work', correct: false, whyRightOrWrong: 'MCP covers tools and knowledge connections both (Foundry IQ uses it for knowledge).' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'ga-18',
    domain: 'genai-agents',
    scenario:
      'Reviewing a teammate\'s Python: a chat completion call includes messages=[{"role": "system", "content": "You are a billing assistant. Only discuss billing."}, ...]. Users report it cheerfully answers cooking questions.',
    question: 'What is the most likely gap?',
    options: [
      { text: 'Instructions alone do not enforce boundaries; add evaluation and guardrails (and tighten the instructions)', correct: true, whyRightOrWrong: 'Right. System instructions steer but do not guarantee. Boundary enforcement combines firm instructions with safety tooling and evaluation, the govern-agent-behavior skill.' },
      { text: 'The system role is deprecated', correct: false, whyRightOrWrong: 'System (or developer) messages remain the instruction mechanism.' },
      { text: 'Python cannot send system messages', correct: false, whyRightOrWrong: 'It plainly can; the snippet does.' },
      { text: 'The model needs a higher temperature to focus', correct: false, whyRightOrWrong: 'Higher temperature reduces focus. And temperature is not a boundary mechanism.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-19',
    domain: 'genai-agents',
    scenario:
      'Your RAG answers cite the right documents but miss obvious keyword matches users expect (exact part numbers, error codes).',
    question: 'Which retrieval configuration addresses this?',
    options: [
      { text: 'Hybrid search combining vector similarity with keyword matching', correct: true, whyRightOrWrong: 'Right. Hybrid search pairs semantic vectors with traditional keyword scoring, catching exact identifiers vectors blur over.' },
      { text: 'Pure vector search with a bigger embeddings model', correct: false, whyRightOrWrong: 'Bigger embeddings still smooth over exact-match tokens like part numbers.' },
      { text: 'Lower the chunk size to one sentence', correct: false, whyRightOrWrong: 'Chunk size tuning will not make vector similarity behave like exact match.' },
      { text: 'Disable retrieval and trust the model', correct: false, whyRightOrWrong: 'That abandons grounding entirely.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'ga-20',
    domain: 'genai-agents',
    scenario:
      'Which statements about agent tools in Foundry are TRUE? (Select TWO.)',
    question: 'Pick the true statements.',
    options: [
      { text: 'Web search and code interpreter are available as built-in tools', correct: true, whyRightOrWrong: 'Right. Both are natively available without custom wiring.' },
      { text: 'Custom and third-party tools connect through Model Context Protocol connections', correct: true, whyRightOrWrong: 'Right. MCP is the consistent, extensible path for everything beyond the built-ins.' },
      { text: 'Agents can only use one tool each', correct: false, whyRightOrWrong: 'Agents integrate multiple tools and choose among them per task.' },
      { text: 'Tools can only be added in the portal, never in code', correct: false, whyRightOrWrong: 'The SDK manages agents and tools programmatically; that is the automation story.' },
    ],
    multiSelect: true,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
];
