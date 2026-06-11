import type { Concept } from './model';

// Concept pages feed the acronym registry. Every acronym a question or
// flashcard uses must be expanded on a Concept here so the content test can
// enforce "spell it out in full on first use".
//
// Content is sourced from the official AI-103 study guide (April 16, 2026),
// the AI-103 Ultimate Course video series, and a beta exam-taker review.
export const CONCEPTS: Concept[] = [
  {
    id: 'foundry',
    title: 'Microsoft Foundry',
    domain: 'plan-manage',
    summary:
      'The recommended platform for AI development on Azure. A Foundry resource provides the infrastructure; projects inside it organize the four asset types: models, agents, tools, and knowledge. Portal for visual work, SDK for automation.',
    acronyms: [
      { short: 'AI', full: 'Artificial Intelligence' },
      { short: 'SDK', full: 'Software Development Kit' },
      { short: 'API', full: 'Application Programming Interface' },
      { short: 'REST', full: 'Representational State Transfer' },
      { short: 'CI/CD', full: 'Continuous Integration / Continuous Deployment' },
      { short: 'CI', full: 'Continuous Integration' },
      { short: 'CD', full: 'Continuous Deployment' },
      { short: 'IQ', full: 'Intelligence Quotient (Foundry IQ, the central knowledge connection)' },
      { short: 'YAML', full: 'Yet Another Markup Language' },
      { short: 'VM', full: 'Virtual Machine' },
      { short: 'SKU', full: 'Stock Keeping Unit' },
      { short: 'ZIP', full: 'ZIP (compressed archive format)' },
      { short: 'CPU', full: 'Central Processing Unit' },
    ],
  },
  {
    id: 'models',
    title: 'Models and the catalog',
    domain: 'plan-manage',
    summary:
      'The Foundry model catalog holds 1900+ models in two categories: sold directly by Azure, and partner/community. Model cards carry provider, capabilities, benchmarks, responsible AI notes, and deployment options.',
    acronyms: [
      { short: 'LLM', full: 'Large Language Model' },
      { short: 'SLM', full: 'Small Language Model' },
      { short: 'GPT', full: 'Generative Pre-trained Transformer' },
      { short: 'TTS', full: 'Text-to-Speech' },
      { short: 'STT', full: 'Speech-to-Text' },
      { short: 'NLP', full: 'Natural Language Processing' },
      { short: 'PTU', full: 'Provisioned Throughput Unit' },
      { short: 'EU', full: 'European Union' },
      { short: 'US', full: 'United States' },
    ],
  },
  {
    id: 'benchmarks',
    title: 'Benchmarks and model selection',
    domain: 'plan-manage',
    summary:
      'Foundry benchmarks cover quality (quality index from datasets like MMLU Pro and HumanEval Plus), safety (HarmBench, ToxiGen, WMDP), cost (per-token, estimated 3:1 blend), and performance (latency percentiles, time to first token, tokens per second).',
    acronyms: [
      { short: 'ASR', full: 'Attack Success Rate' },
      { short: 'WMDP', full: 'Weapons of Mass Destruction Proxy' },
      { short: 'MMLU', full: 'Massive Multitask Language Understanding' },
      { short: 'GPQA', full: 'Graduate-level Google-Proof Question Answering' },
      { short: 'MATH', full: 'MATH (mathematical reasoning benchmark)' },
      { short: 'TTFT', full: 'Time To First Token' },
      { short: 'GTPS', full: 'Generated Tokens Per Second' },
      { short: 'TTPS', full: 'Total Tokens Per Second' },
      { short: 'P50', full: '50th percentile (median)' },
      { short: 'P90', full: '90th percentile' },
      { short: 'P95', full: '95th percentile' },
      { short: 'P99', full: '99th percentile' },
      { short: 'F1', full: 'F1 score (harmonic mean of precision and recall)' },
    ],
  },
  {
    id: 'rag',
    title: 'Retrieval-augmented generation',
    domain: 'genai-agents',
    summary:
      'The grounding pattern: chunk documents, run them through an embeddings model, store vectors in Azure AI Search, retrieve relevant chunks at question time, and generate from the retrieved text. Know it cold.',
    acronyms: [
      { short: 'RAG', full: 'Retrieval-Augmented Generation' },
      { short: 'OCR', full: 'Optical Character Recognition' },
      { short: 'JSON', full: 'JavaScript Object Notation' },
      { short: 'PDF', full: 'Portable Document Format' },
    ],
  },
  {
    id: 'agents',
    title: 'Agents and orchestration',
    domain: 'genai-agents',
    summary:
      'An agent is an LLM plus instructions plus tools. The Foundry Agent Service builds and runs them through the project endpoint. Tools are built-in (web search, code interpreter) or connected via the Model Context Protocol. Agents can collaborate agent-to-agent.',
    acronyms: [
      { short: 'MCP', full: 'Model Context Protocol' },
      { short: 'A2A', full: 'Agent-to-Agent' },
      { short: 'HR', full: 'Human Resources' },
    ],
  },
  {
    id: 'identity-security',
    title: 'Identity and security for AI apps',
    domain: 'plan-manage',
    summary:
      'Production AI apps authenticate keylessly: managed identities with DefaultAzureCredential, Entra ID tokens for users, role-based access control for permissions, Key Vault for residual secrets, Private Link for network isolation.',
    acronyms: [
      { short: 'RBAC', full: 'Role-Based Access Control' },
      { short: 'ID', full: 'Identifier / Identity' },
      { short: 'URL', full: 'Uniform Resource Locator' },
      { short: 'TLS', full: 'Transport Layer Security' },
    ],
  },
  {
    id: 'responsible-ai',
    title: 'Responsible AI',
    domain: 'plan-manage',
    summary:
      'Six principles: fairness, reliability and safety, privacy and security, inclusiveness, transparency, accountability. In practice: Content Safety filters, Prompt Shields against injection, groundedness detection against fabrication, evaluators before and after release.',
    acronyms: [{ short: 'RAI', full: 'Responsible Artificial Intelligence' }],
  },
  {
    id: 'vision-speech',
    title: 'Vision, speech, and multimodal',
    domain: 'vision',
    summary:
      'Multimodal models analyze images alongside text; image and video generation models create media from prompts; speech models convert between audio and text. Content Understanding handles visual extraction in Foundry Tools.',
    acronyms: [{ short: 'QA', full: 'Question Answering' }],
  },
];
