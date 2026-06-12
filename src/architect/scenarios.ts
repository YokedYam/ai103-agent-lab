import type { ArchScenario } from './types';

// Agent design challenges. Each asks: "Given this scenario, does your build
// provide a complete solution?" Requirements grade by capability so there is
// usually more than one right answer. Briefs hide the deciding constraints the
// way the real exam does. Voice: plain language, no em dashes.
export const SCENARIOS: ArchScenario[] = [
  {
    id: 'hr-rag-agent',
    title: 'HR policy answer agent',
    domain: 'genai-agents',
    brief:
      'A company wants an internal chat agent that answers questions about HR policy using only the official policy PDFs, which change monthly. Answers must cite real policy text, fabrications are unacceptable, and the agent must never store credentials in code.',
    requirements: [
      {
        id: 'model',
        label: 'A language model to reason and generate answers',
        anyOf: ['model-llm', 'model-slm'],
        hint: 'Every agent starts with a model. A large language model is the default for general chat.',
      },
      {
        id: 'agent',
        label: 'An agent runtime combining model, instructions, and tools',
        anyOf: ['agent-service'],
        hint: 'The Foundry Agent Service is how agents are built and consumed, through the project endpoint.',
      },
      {
        id: 'embed',
        label: 'A way to turn policy documents into searchable vectors',
        anyOf: ['model-embedding'],
        hint: 'An embeddings model vectorizes the chunked PDFs. This is the heart of retrieval-augmented generation.',
      },
      {
        id: 'store',
        label: 'A retrieval store for grounding',
        anyOf: ['know-vector-search', 'know-foundry-iq'],
        hint: 'Azure AI Search holds the vector index the agent retrieves from.',
      },
      {
        id: 'docs',
        label: 'A home for the source documents',
        anyOf: ['know-blob'],
        hint: 'Blob Storage holds the policy PDFs that get chunked and embedded.',
      },
      {
        id: 'truth',
        label: 'A check that answers are supported by the sources',
        anyOf: ['safety-groundedness'],
        hint: 'Groundedness detection catches fabrications by comparing the answer against retrieved text.',
      },
      {
        id: 'keyless',
        label: 'Keyless authentication for the app',
        anyOf: ['id-managed-identity'],
        hint: 'A managed identity with DefaultAzureCredential keeps secrets out of code.',
      },
    ],
    connections: [
      {
        id: 'agent-store',
        label: 'Wire the agent to its retrieval store with a grounding link.',
        fromCap: 'agent-service',
        toCap: 'know-vector-search',
        kind: 'network',
      },
      {
        id: 'docs-embed',
        label: 'Wire the documents to the embeddings model (the ingestion path).',
        fromCap: 'know-blob',
        toCap: 'model-embedding',
        kind: 'data',
      },
    ],
    avoid: [
      {
        cap: 'tool-web-search',
        why: 'Web search grounds answers in the public internet. This agent must answer from official policy documents only.',
      },
    ],
    reference:
      'This is the standard RAG agent: Blob docs chunked and embedded, vectors in AI Search, the agent retrieving before it generates, groundedness checking the output, and a managed identity keeping it keyless.',
  },
  {
    id: 'support-triage',
    title: 'Autonomous support triage with approvals',
    domain: 'genai-agents',
    brief:
      'A support team wants incoming tickets triaged automatically: classify, look up the customer, draft a response, and open a refund workflow when needed. Refunds over a threshold must wait for human approval, and every agent action needs an audit trail.',
    requirements: [
      {
        id: 'model',
        label: 'A model to read and reason over tickets',
        anyOf: ['model-llm', 'model-slm'],
        hint: 'A language model powers the triage reasoning.',
      },
      {
        id: 'agent',
        label: 'An agent that can act, not just answer',
        anyOf: ['agent-service'],
        hint: 'The Foundry Agent Service runs the autonomous loop with tools.',
      },
      {
        id: 'lookup',
        label: 'A tool to query customer records',
        anyOf: ['tool-function', 'tool-mcp'],
        hint: 'A custom function tool (or an MCP connection) exposes the customer API to the agent.',
      },
      {
        id: 'refund',
        label: 'A deterministic process for refunds with an approval gate',
        anyOf: ['tool-workflow'],
        hint: 'A Logic Apps workflow handles the refund steps and pauses for human approval.',
      },
      {
        id: 'audit',
        label: 'Tracing for every agent action',
        anyOf: ['ops-app-insights', 'ops-tracing'],
        hint: 'Application Insights traces each run: which tool was called, when, and why.',
      },
      {
        id: 'memory',
        label: 'Somewhere to keep conversation and case state',
        anyOf: ['know-database'],
        hint: 'Cosmos DB stores the ticket thread and agent state between steps.',
      },
    ],
    connections: [
      {
        id: 'agent-workflow',
        label: 'Wire the agent to the refund workflow with a trigger link.',
        fromCap: 'agent-service',
        toCap: 'tool-workflow',
        kind: 'event',
      },
      {
        id: 'agent-trace',
        label: 'Wire the agent to tracing with a telemetry link.',
        fromCap: 'agent-service',
        toCap: 'ops-tracing',
        kind: 'monitor',
      },
    ],
    reference:
      'Semiautonomous agents pair tools for action with safeguards for control: function tools for lookups, a workflow with an approval gate for the risky step, state in Cosmos, and tracing so every action is auditable.',
  },
  {
    id: 'invoice-pipeline',
    title: 'Invoice extraction pipeline',
    domain: 'extraction',
    brief:
      'Accounts payable receives thousands of scanned invoices monthly: photos, faxes, PDFs with tables. The business needs vendor, date, line items, and totals as clean structured output feeding both a payment system and a searchable knowledge base for an agent.',
    requirements: [
      {
        id: 'source',
        label: 'Storage for incoming scanned documents',
        anyOf: ['know-blob'],
        hint: 'Blob Storage is the landing zone for the scans.',
      },
      {
        id: 'extract',
        label: 'OCR plus layout plus field extraction in one pipeline',
        anyOf: ['svc-content-understanding'],
        hint: 'Content Understanding combines OCR, layout analysis, and field extraction, and outputs markdown or structured data.',
      },
      {
        id: 'embed',
        label: 'Vectorization for the searchable knowledge base',
        anyOf: ['model-embedding'],
        hint: 'Extracted text gets embedded before indexing.',
      },
      {
        id: 'index',
        label: 'A search index agents can retrieve from',
        anyOf: ['know-vector-search'],
        hint: 'AI Search stores the vectors and serves hybrid retrieval.',
      },
      {
        id: 'monitor',
        label: 'Monitoring for ingestion quality',
        anyOf: ['ops-monitor', 'ops-app-insights'],
        hint: 'The study guide calls out monitoring data ingestion quality and index health.',
      },
    ],
    connections: [
      {
        id: 'blob-cu',
        label: 'Wire the documents into Content Understanding (the extraction path).',
        fromCap: 'know-blob',
        toCap: 'svc-content-understanding',
        kind: 'data',
      },
    ],
    avoid: [
      {
        cap: 'model-image-gen',
        why: 'Image generation creates pictures. This pipeline reads them; nothing here needs to generate images.',
      },
    ],
    reference:
      'The exam-favorite extraction flow: scans land in Blob, Content Understanding turns them into structured fields and clean markdown, embeddings plus AI Search make the output retrievable, and ingestion is monitored.',
  },
  {
    id: 'field-voice-assistant',
    title: 'Voice assistant for field technicians',
    domain: 'vision',
    brief:
      'Field technicians wearing gloves need a hands-free assistant: they describe a fault aloud, snap a photo of the equipment label, and get spoken repair guidance grounded in the service manuals. The customer is sensitive about harmful or off-policy responses reaching technicians.',
    requirements: [
      {
        id: 'hear',
        label: 'Convert technician speech to text',
        anyOf: ['model-stt', 'svc-speech'],
        hint: 'A speech-to-text model is the input side of a voice interface.',
      },
      {
        id: 'see',
        label: 'Understand the photo of the equipment label',
        anyOf: ['model-multimodal', 'svc-vision'],
        hint: 'A multimodal model reads the image alongside the spoken question.',
      },
      {
        id: 'reason',
        label: 'Reason over the fault and the manuals',
        anyOf: ['model-llm', 'model-multimodal'],
        hint: 'A language model generates the repair guidance.',
      },
      {
        id: 'ground',
        label: 'Ground answers in the service manuals',
        anyOf: ['know-vector-search', 'know-foundry-iq'],
        hint: 'The manuals live in a retrieval store so guidance cites real procedures.',
      },
      {
        id: 'speak',
        label: 'Speak the answer back',
        anyOf: ['model-tts'],
        hint: 'Text-to-speech closes the loop for a hands-free experience.',
      },
      {
        id: 'safe',
        label: 'Filter harmful or off-policy output',
        anyOf: ['safety-content'],
        hint: 'Content Safety moderates both prompts and responses.',
      },
    ],
    reference:
      'A multimodal voice loop: speech in, image plus text understanding, retrieval-grounded reasoning, speech out, with Content Safety wrapped around the whole exchange.',
  },
  {
    id: 'secure-rollout',
    title: 'Enterprise rollout: secure and observable',
    domain: 'plan-manage',
    brief:
      'A bank is taking its pilot agent to production. Security review demands no API keys anywhere, no public network exposure, secrets vaulted, and full visibility: token spend, latency, safety events, and an evaluation gate before each release.',
    requirements: [
      {
        id: 'identity',
        label: 'Keyless authentication for services',
        anyOf: ['id-managed-identity'],
        hint: 'Managed identity plus DefaultAzureCredential is the production pattern; API keys fail the review.',
      },
      {
        id: 'users',
        label: 'User authentication and role policies',
        anyOf: ['id-entra'],
        hint: 'Entra ID handles who can reach the agent and with what role.',
      },
      {
        id: 'network',
        label: 'Keep traffic off the public internet',
        anyOf: ['net-private'],
        hint: 'Private Link puts the AI endpoints on the private network.',
      },
      {
        id: 'secrets',
        label: 'A vault for the secrets that remain',
        anyOf: ['sec-keyvault'],
        hint: 'Third-party keys and certificates still need Key Vault.',
      },
      {
        id: 'observe',
        label: 'Tracing with token and latency analytics',
        anyOf: ['ops-app-insights'],
        hint: 'Application Insights gives the traces, token analytics, and latency breakdowns the review asks for.',
      },
      {
        id: 'evaluate',
        label: 'An evaluation gate before release',
        anyOf: ['rai-evaluations'],
        hint: 'Evaluators score quality and safety as part of the release process.',
      },
      {
        id: 'guard',
        label: 'Defense against prompt injection',
        anyOf: ['safety-prompt-shield'],
        hint: 'Prompt Shields detect jailbreaks and indirect injection from retrieved content.',
      },
    ],
    connections: [
      {
        id: 'mi-agent',
        label: 'Wire managed identity to the agent with an identity link.',
        fromCap: 'id-managed-identity',
        toCap: 'agent-service',
        kind: 'identity',
      },
    ],
    reference:
      'The production checklist the study guide tests: managed identity, Entra ID roles, private networking, Key Vault for residual secrets, tracing with token analytics, evaluations as a gate, and Prompt Shields on the input path.',
  },
  {
    id: 'procurement-workflow',
    title: 'Approval-gated procurement workflow',
    domain: 'genai-agents',
    brief:
      'A retailer wants to automate supplier research. Each request should flow through specialist agents in a fixed order, then branch: competitive offers move toward a draft contract, weak ones get dismissed with a reason. Nothing irreversible may happen without a person signing off, the requester must be told the outcome either way, and the flow has to loop to the next supplier on the list until it is done.',
    requirements: [
      {
        id: 'entry',
        label: 'A defined entry point that kicks the flow off',
        anyOf: ['wf-start'],
        hint: 'Every Foundry workflow begins at a Start node. The incoming request triggers the run.',
      },
      {
        id: 'agents',
        label: 'Specialist agents to do the research and drafting',
        anyOf: ['agent-service'],
        hint: 'Foundry Agent Service runs each specialist. The workflow passes results agent to agent (the sequential pattern).',
      },
      {
        id: 'branch',
        label: 'Deterministic branching on the research result',
        anyOf: ['wf-condition'],
        hint: 'An If/Else condition evaluates an expression like =result.is_competitive="true" and routes each branch.',
      },
      {
        id: 'gate',
        label: 'A person approves before anything irreversible',
        anyOf: ['wf-human'],
        hint: 'A human-in-the-loop step pauses the flow until someone reviews and approves. This is the approval-workflow pattern the blueprint names.',
      },
      {
        id: 'notify',
        label: 'The requester is told the outcome',
        anyOf: ['wf-send-message'],
        hint: 'A Send Message node reports the decision back, on both branches.',
      },
      {
        id: 'loop',
        label: 'The flow repeats for the next supplier',
        anyOf: ['wf-goto'],
        hint: 'A Go To node jumps back to an earlier step, turning the pipeline into a loop over the list.',
      },
    ],
    connections: [
      {
        id: 'start-agent',
        label: 'Wire Start into the first specialist agent (an event handoff).',
        fromCap: 'wf-start',
        toCap: 'agent-service',
        kind: 'event',
      },
      {
        id: 'cond-human',
        label: 'The approval gate should sit on a branch after the condition.',
        fromCap: 'wf-condition',
        toCap: 'wf-human',
      },
    ],
    avoid: [
      {
        cap: 'tool-workflow',
        why: 'Logic Apps is an external automation an agent can call as a tool. This scenario asks for the orchestration to live inside a Foundry workflow with its own nodes.',
      },
    ],
    reference:
      'This is the Foundry workflow pattern: Start, specialist agents in sequence, an If/Else condition with a Power Fx style expression, a human-in-the-loop approval before irreversible actions, Send Message on both branches, and Go To for the loop. Templates for sequential, human-in-the-loop, and group chat ship in the portal.',
  },
];
