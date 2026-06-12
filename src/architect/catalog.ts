import type { ServiceDef, PaletteCategory } from './types';

// The Agent Builder palette: the building blocks of a Foundry agent solution,
// grouped the way you'd reason about them in Copilot Studio or the Foundry
// portal. Each component advertises capabilities (caps) that scenarios grade
// against, so there's usually more than one right answer.
const icon = (id: string) => `/azure-icons/svc/${id}.svg`;

export const CATALOG: ServiceDef[] = [
  // ---------------- Models ----------------
  {
    id: 'llm',
    name: 'Large Language Model',
    category: 'Models',
    icon: icon('llm'),
    blurb:
      'A frontier chat-completion model (GPT-5 class) for deep reasoning, complex generation, and long context. Highest cost and latency.',
    caps: ['model-llm'],
    tags: ['gpt', 'chat completion', 'frontier', 'generation'],
  },
  {
    id: 'slm',
    name: 'Small Language Model',
    category: 'Models',
    icon: icon('slm'),
    blurb:
      'A small language model (Phi class) optimized for speed and cost. Runs on lower-end hardware and edge devices.',
    caps: ['model-slm'],
    tags: ['phi', 'edge', 'cheap', 'fast', 'efficient'],
  },
  {
    id: 'reasoning-model',
    name: 'Reasoning Model',
    category: 'Models',
    icon: icon('reasoning-model'),
    blurb:
      'A model built for multi-step problems: math, coding, strategy, logistics. Shows its reasoning process instead of pattern matching.',
    caps: ['model-reasoning'],
    tags: ['chain of thought', 'math', 'coding', 'complex'],
  },
  {
    id: 'embeddings',
    name: 'Embeddings Model',
    category: 'Models',
    icon: icon('embeddings'),
    blurb:
      'Converts text into vector representations for semantic search. The foundation of every retrieval-augmented generation pipeline.',
    caps: ['model-embedding'],
    tags: ['vectors', 'rag', 'semantic', 'ada', 'cohere'],
  },
  {
    id: 'image-gen',
    name: 'Image Generation Model',
    category: 'Models',
    icon: icon('image-gen'),
    blurb:
      'Generates images from text prompts and reference media (GPT-image-1 class). Supports inpainting and mask-based edits.',
    caps: ['model-image-gen'],
    tags: ['gpt-image-1', 'inpainting', 'create'],
  },
  {
    id: 'video-gen',
    name: 'Video Generation Model',
    category: 'Models',
    icon: icon('video-gen'),
    blurb: 'Generates video from text prompts and reference media (Sora 2 class).',
    caps: ['model-video-gen'],
    tags: ['sora', 'create', 'clip'],
  },
  {
    id: 'multimodal',
    name: 'Multimodal Model',
    category: 'Models',
    icon: icon('multimodal'),
    blurb:
      'Accepts text plus images or audio together (GPT-4.1 class). Powers visual question answering, captioning, and chart analysis.',
    caps: ['model-multimodal'],
    tags: ['vision', 'image analysis', 'caption', 'visual qa'],
  },
  {
    id: 'tts',
    name: 'Text-to-Speech Model',
    category: 'Models',
    icon: icon('tts'),
    blurb: 'Synthesizes natural speech from text, enabling voice replies and accessibility.',
    caps: ['model-tts'],
    tags: ['voice', 'speech synthesis', 'audio out'],
  },
  {
    id: 'stt',
    name: 'Speech-to-Text Model',
    category: 'Models',
    icon: icon('stt'),
    blurb: 'Transcribes spoken audio into text, the front door for voice-first agents.',
    caps: ['model-stt'],
    tags: ['transcribe', 'audio in', 'voice'],
  },
  {
    id: 'fine-tuned',
    name: 'Fine-Tuned Model',
    category: 'Models',
    icon: icon('fine-tuning'),
    blurb:
      'A base model customized on your domain data. Evaluate with the developer deployment type before production.',
    caps: ['model-fine-tuning'],
    tags: ['custom', 'domain', 'training', 'developer deployment'],
  },

  // ---------------- Agents ----------------
  {
    id: 'agent-service',
    name: 'Foundry Agent Service',
    category: 'Agents',
    icon: icon('agent-service'),
    blurb:
      'Builds and runs agents: a model plus instructions plus tools, accessed through the project endpoint. Agents can collaborate with other agents.',
    caps: ['agent-service'],
    tags: ['agent', 'orchestration', 'a2a', 'multi-agent', 'instructions'],
  },
  {
    id: 'foundry-project',
    name: 'Foundry Project',
    category: 'Agents',
    icon: icon('foundry-project'),
    blurb:
      'The workspace that organizes models, agents, tools, and knowledge for one AI solution. Lives inside a Foundry resource.',
    caps: ['foundry-project'],
    tags: ['workspace', 'resource', 'default project', 'endpoint'],
  },

  // ---------------- Workflow ----------------
  // The node types from Foundry's visual workflow designer. Workflows chain
  // agents with deterministic control flow: the orchestration layer the exam
  // tests under multi-agent patterns (sequential, group chat, handoff,
  // human-in-the-loop).
  {
    id: 'wf-start',
    name: 'Start',
    category: 'Workflow',
    icon: icon('wf-start'),
    blurb:
      'The workflow entry point. Every Foundry workflow begins here: an incoming request, event, or schedule kicks the flow off.',
    caps: ['wf-start'],
    tags: ['workflow', 'trigger', 'entry', 'begin'],
  },
  {
    id: 'wf-end',
    name: 'End',
    category: 'Workflow',
    icon: icon('wf-end'),
    blurb: 'The workflow exit. Marks where a branch finishes and the run completes.',
    caps: ['wf-end'],
    tags: ['workflow', 'finish', 'terminate'],
  },
  {
    id: 'wf-condition',
    name: 'If/Else Condition',
    category: 'Workflow',
    icon: icon('wf-condition'),
    blurb:
      'Branches the flow on an expression (Power Fx style), like =result.is_competitive="true". Deterministic logic between agent calls.',
    caps: ['wf-condition'],
    tags: ['workflow', 'branch', 'logic', 'if else', 'power fx', 'condition'],
  },
  {
    id: 'wf-send',
    name: 'Send Message',
    category: 'Workflow',
    icon: icon('wf-send'),
    blurb:
      'Sends a message out of the workflow: a status update to the user, a notification to a channel, or a result to the caller.',
    caps: ['wf-send-message'],
    tags: ['workflow', 'message', 'notify', 'output', 'basics'],
  },
  {
    id: 'wf-goto',
    name: 'Go To',
    category: 'Workflow',
    icon: icon('wf-goto'),
    blurb:
      'Jumps back to an earlier node, turning a straight pipeline into a loop: retry, iterate over the next item, or re-run after review.',
    caps: ['wf-goto'],
    tags: ['workflow', 'loop', 'jump', 'iterate', 'retry'],
  },
  {
    id: 'wf-human',
    name: 'Human Approval',
    category: 'Workflow',
    icon: icon('wf-human'),
    blurb:
      'Human-in-the-loop step: the flow pauses until a person reviews, approves, or adds detail. The gate before anything irreversible.',
    caps: ['wf-human'],
    tags: ['workflow', 'human in the loop', 'approval', 'review', 'gate', 'hitl'],
  },

  // ---------------- Knowledge ----------------
  {
    id: 'ai-search',
    name: 'Azure AI Search',
    category: 'Knowledge',
    icon: icon('ai-search'),
    blurb:
      'The vector store and retrieval engine: semantic, hybrid, and vector search over your indexed content. Where RAG embeddings live.',
    caps: ['know-vector-search'],
    tags: ['vector store', 'index', 'rag', 'hybrid search', 'semantic'],
  },
  {
    id: 'foundry-iq',
    name: 'Foundry IQ',
    category: 'Knowledge',
    icon: icon('foundry-iq'),
    blurb:
      'One central MCP-based knowledge connection for all your sources, so every agent in the project shares a single integration point.',
    caps: ['know-foundry-iq'],
    tags: ['knowledge hub', 'mcp', 'central connection'],
  },
  {
    id: 'blob-docs',
    name: 'Blob Storage (Documents)',
    category: 'Knowledge',
    icon: icon('storage'),
    blurb:
      'Raw source documents: PDFs, images, audio, and video waiting to be chunked, embedded, and indexed.',
    caps: ['know-blob'],
    tags: ['documents', 'pdf', 'data lake', 'source'],
  },
  {
    id: 'cosmos-memory',
    name: 'Cosmos DB (Memory)',
    category: 'Knowledge',
    icon: icon('cosmos'),
    blurb:
      'Operational store for agent state: conversation history, session memory, and structured records.',
    caps: ['know-database'],
    tags: ['memory', 'conversation history', 'state', 'nosql'],
  },

  // ---------------- Tools ----------------
  {
    id: 'web-search',
    name: 'Web Search (built-in)',
    category: 'Tools',
    icon: icon('web-search'),
    blurb: 'Built-in agent tool for live web grounding when answers need current information.',
    caps: ['tool-web-search'],
    tags: ['built-in', 'grounding', 'current'],
  },
  {
    id: 'code-interpreter',
    name: 'Code Interpreter (built-in)',
    category: 'Tools',
    icon: icon('code-interpreter'),
    blurb: 'Built-in agent tool that writes and runs code in a sandbox for analysis and math.',
    caps: ['tool-code-interpreter'],
    tags: ['built-in', 'python', 'sandbox', 'analysis'],
  },
  {
    id: 'mcp-connector',
    name: 'MCP Connection',
    category: 'Tools',
    icon: icon('mcp'),
    blurb:
      'Model Context Protocol connection wiring custom and third-party tools into agents in a consistent, extensible way.',
    caps: ['tool-mcp'],
    tags: ['model context protocol', 'custom tools', 'third party'],
  },
  {
    id: 'custom-function',
    name: 'Custom Function Tool',
    category: 'Tools',
    icon: icon('functions'),
    blurb:
      'Your own API or function exposed as a tool schema the agent can call: create a ticket, check an order, post a record.',
    caps: ['tool-function'],
    tags: ['function calling', 'api', 'schema', 'action'],
  },
  {
    id: 'workflow',
    name: 'Workflow (Logic Apps)',
    category: 'Tools',
    icon: icon('logic-apps'),
    blurb:
      'A deterministic automation flow agents can trigger, for multistep business processes and approval chains.',
    caps: ['tool-workflow'],
    tags: ['automation', 'approval', 'trigger', 'process'],
  },
  {
    id: 'apim-tool',
    name: 'API Management',
    category: 'Tools',
    icon: icon('apim'),
    blurb:
      'Governs and secures the APIs your tools call: throttling, auth, and one consistent surface.',
    caps: ['tool-apim'],
    tags: ['gateway', 'governance', 'throttle'],
  },

  // ---------------- Safety ----------------
  {
    id: 'content-safety',
    name: 'Content Safety',
    category: 'Safety',
    icon: icon('content-safety'),
    blurb:
      'Classifies and filters harmful text and images in prompts and responses. The moderation layer for every user-facing AI app.',
    caps: ['safety-content'],
    tags: ['moderation', 'filters', 'harm', 'guardrails'],
  },
  {
    id: 'prompt-shields',
    name: 'Prompt Shields',
    category: 'Safety',
    icon: icon('prompt-shields'),
    blurb:
      'Detects jailbreaks and indirect prompt injection, including instructions hidden in documents and images.',
    caps: ['safety-prompt-shield'],
    tags: ['injection', 'jailbreak', 'attack', 'indirect'],
  },
  {
    id: 'groundedness',
    name: 'Groundedness Detection',
    category: 'Safety',
    icon: icon('groundedness'),
    blurb:
      'Checks whether model responses are actually supported by the retrieved source material, catching fabrications in RAG answers.',
    caps: ['safety-groundedness'],
    tags: ['hallucination', 'fabrication', 'grounding quality'],
  },
  {
    id: 'evaluations',
    name: 'Evaluations',
    category: 'Safety',
    icon: icon('evaluations'),
    blurb:
      'Automated evaluators scoring quality, relevance, and safety of model and agent outputs, before and after deployment.',
    caps: ['rai-evaluations'],
    tags: ['evaluators', 'quality', 'safety evaluation', 'testing'],
  },

  // ---------------- Identity & Security ----------------
  {
    id: 'entra-id',
    name: 'Microsoft Entra ID',
    category: 'Identity & Security',
    icon: icon('entra-id'),
    blurb:
      'Identity provider for users and applications. Production apps authenticate with Entra ID tokens instead of API keys.',
    caps: ['id-entra'],
    tags: ['authentication', 'tokens', 'keyless'],
  },
  {
    id: 'managed-identity',
    name: 'Managed Identity',
    category: 'Identity & Security',
    icon: icon('managed-identity'),
    blurb:
      'An identity Azure manages for your app, used with DefaultAzureCredential so no secrets ever live in code.',
    caps: ['id-managed-identity'],
    tags: ['defaultazurecredential', 'keyless', 'system-assigned', 'user-assigned'],
  },
  {
    id: 'key-vault',
    name: 'Key Vault',
    category: 'Identity & Security',
    icon: icon('key-vault'),
    blurb:
      'Stores the secrets you cannot eliminate: connection strings, third-party keys, certificates.',
    caps: ['sec-keyvault'],
    tags: ['secrets', 'certificates', 'keys'],
  },
  {
    id: 'private-link',
    name: 'Private Link',
    category: 'Identity & Security',
    icon: icon('private-link'),
    blurb: 'Keeps traffic to your AI endpoints on the private network, off the public internet.',
    caps: ['net-private'],
    tags: ['private networking', 'endpoint', 'isolation'],
  },

  // ---------------- Observability ----------------
  {
    id: 'monitor',
    name: 'Azure Monitor',
    category: 'Observability',
    icon: icon('monitor'),
    blurb: 'Platform metrics, alerts, and dashboards for your AI workloads: quota, cost, drift signals.',
    caps: ['ops-monitor'],
    tags: ['metrics', 'alerts', 'quota', 'cost'],
  },
  {
    id: 'app-insights',
    name: 'Application Insights',
    category: 'Observability',
    icon: icon('app-insights'),
    blurb:
      'Distributed tracing for agent runs: token analytics, latency breakdowns, and failure analysis.',
    caps: ['ops-app-insights', 'ops-tracing'],
    tags: ['tracing', 'token analytics', 'latency', 'telemetry'],
  },
  {
    id: 'log-analytics',
    name: 'Log Analytics',
    category: 'Observability',
    icon: icon('log-analytics'),
    blurb: 'Central query surface for logs: audit trails, safety events, and trace history.',
    caps: ['ops-tracing'],
    tags: ['logs', 'audit', 'workspace'],
  },

  // ---------------- Foundry Tools ----------------
  {
    id: 'content-understanding',
    name: 'Content Understanding',
    category: 'Foundry Tools',
    icon: icon('content-understanding'),
    blurb:
      'Multimodal extraction: OCR plus layout analysis plus field extraction, producing clean markdown and structured output for RAG and agents.',
    caps: ['svc-content-understanding'],
    tags: ['ocr', 'layout', 'field extraction', 'markdown', 'analyzer'],
  },
  {
    id: 'translator',
    name: 'Translator',
    category: 'Foundry Tools',
    icon: icon('translator'),
    blurb: 'Text translation across languages, hosted in the Foundry resource as a Foundry Tool.',
    caps: ['svc-translator'],
    tags: ['translation', 'languages', 'localization'],
  },
  {
    id: 'language',
    name: 'Language (Text Analysis)',
    category: 'Foundry Tools',
    icon: icon('language'),
    blurb:
      'Specialized text analytics: entities, sentiment, summarization, and sensitive-data detection where precision beats general generation.',
    caps: ['svc-language'],
    tags: ['sentiment', 'entities', 'summarization', 'pii'],
  },
  {
    id: 'speech-tool',
    name: 'Speech (Foundry Tool)',
    category: 'Foundry Tools',
    icon: icon('stt'),
    blurb:
      'The Speech service for custom speech models, real-time transcription, and speech translation as a Foundry Tool.',
    caps: ['svc-speech'],
    tags: ['custom speech', 'speech translation', 'real-time'],
  },
  {
    id: 'vision-tool',
    name: 'Vision (Foundry Tool)',
    category: 'Foundry Tools',
    icon: icon('multimodal'),
    blurb:
      'Image analysis as a service: objects, regions, captions, and alt-text aligned to accessibility guidelines.',
    caps: ['svc-vision'],
    tags: ['image analysis', 'objects', 'alt text', 'captions'],
  },
];

export const CATALOG_BY_ID: Record<string, ServiceDef> = Object.fromEntries(
  CATALOG.map((s) => [s.id, s]),
);

export const CATEGORY_ORDER: PaletteCategory[] = [
  'Models',
  'Agents',
  'Workflow',
  'Knowledge',
  'Tools',
  'Safety',
  'Identity & Security',
  'Observability',
  'Foundry Tools',
];
