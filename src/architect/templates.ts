import type { ConnKind } from './types';

// Pre-built reference agent designs. Each loads onto the canvas as a real
// editable diagram with a step-by-step walkthrough that spotlights components
// and animates the flow along the wires.
//
// Coordinates are world units. Nodes are 104x92, so ~200px column spacing and
// ~150px row spacing reads clean at 100% zoom.

export interface TemplateNode {
  key: string;
  serviceId: string;
  x: number;
  y: number;
}

export interface TemplateConn {
  from: string;
  to: string;
  kind: ConnKind;
}

export interface FlowStep {
  title: string;
  text: string;
  focusNodes: string[];
  focusConns: number[];
}

export interface ArchTemplate {
  id: string;
  title: string;
  tagline: string;
  nodes: TemplateNode[];
  conns: TemplateConn[];
  steps: FlowStep[];
  referenceLabel: string;
  referenceUrl: string;
}

export const TEMPLATES: ArchTemplate[] = [
  {
    id: 'rag-agent',
    title: 'RAG chat agent',
    tagline: 'The pattern to know cold: docs to embeddings to AI Search, retrieved before every answer.',
    nodes: [
      { key: 'docs', serviceId: 'blob-docs', x: 60, y: 60 },
      { key: 'cu', serviceId: 'content-understanding', x: 290, y: 60 },
      { key: 'embed', serviceId: 'embeddings', x: 520, y: 60 },
      { key: 'search', serviceId: 'ai-search', x: 750, y: 60 },
      { key: 'agent', serviceId: 'agent-service', x: 520, y: 290 },
      { key: 'llm', serviceId: 'llm', x: 290, y: 290 },
      { key: 'ground', serviceId: 'groundedness', x: 750, y: 290 },
      { key: 'mi', serviceId: 'managed-identity', x: 290, y: 470 },
      { key: 'trace', serviceId: 'app-insights', x: 750, y: 470 },
    ],
    conns: [
      { from: 'docs', to: 'cu', kind: 'data' },
      { from: 'cu', to: 'embed', kind: 'data' },
      { from: 'embed', to: 'search', kind: 'data' },
      { from: 'agent', to: 'search', kind: 'network' },
      { from: 'llm', to: 'agent', kind: 'data' },
      { from: 'agent', to: 'ground', kind: 'monitor' },
      { from: 'mi', to: 'agent', kind: 'identity' },
      { from: 'agent', to: 'trace', kind: 'monitor' },
    ],
    steps: [
      {
        title: 'Ingest: documents become clean text',
        text: "Source PDFs and scans land in Blob Storage. Content Understanding runs OCR and layout analysis and produces clean markdown, the representation the rest of the pipeline can actually use. Garbage in, garbage retrieved, so this step matters more than people think.",
        focusNodes: ['docs', 'cu'],
        focusConns: [0],
      },
      {
        title: 'Embed: text becomes vectors',
        text: "The cleaned text is split into chunks (a page or a section each), and an embeddings model converts every chunk into a vector that captures its meaning. Chunking strategy is a real design decision: too big and retrieval gets vague, too small and context fragments.",
        focusNodes: ['cu', 'embed'],
        focusConns: [1],
      },
      {
        title: 'Index: vectors land in AI Search',
        text: 'Azure AI Search stores the vectors and serves retrieval: vector search for meaning, hybrid search when you also want keyword precision. This index is the knowledge base the agent grounds on.',
        focusNodes: ['embed', 'search'],
        focusConns: [2],
      },
      {
        title: 'Retrieve, then generate',
        text: "When a question arrives, the agent retrieves the most relevant chunks from AI Search first, then hands them to the language model with the question. The model answers from the retrieved text instead of its training data. That ordering, retrieve then generate, is what retrieval-augmented generation means.",
        focusNodes: ['agent', 'search', 'llm'],
        focusConns: [3, 4],
      },
      {
        title: 'Check the answer is grounded',
        text: 'Groundedness detection compares the generated answer against the retrieved sources and flags claims the sources do not support. This is the fabrication catcher the exam loves.',
        focusNodes: ['agent', 'ground'],
        focusConns: [5],
      },
      {
        title: 'Keyless and observable',
        text: 'A managed identity with DefaultAzureCredential connects every hop without a single key in code, and Application Insights traces each run: what was retrieved, how many tokens, how long it took.',
        focusNodes: ['mi', 'agent', 'trace'],
        focusConns: [6, 7],
      },
    ],
    referenceLabel: 'Microsoft Learn: Azure AI Search docs (RAG tutorials)',
    referenceUrl: 'https://learn.microsoft.com/en-us/azure/search/',
  },
  {
    id: 'multi-agent',
    title: 'Multi-agent orchestration',
    tagline: 'A coordinator agent delegating to specialists, with tools, memory, and an approval gate.',
    nodes: [
      { key: 'coord', serviceId: 'agent-service', x: 420, y: 60 },
      { key: 'llm', serviceId: 'llm', x: 170, y: 60 },
      { key: 'research', serviceId: 'agent-service', x: 220, y: 280 },
      { key: 'action', serviceId: 'agent-service', x: 620, y: 280 },
      { key: 'web', serviceId: 'web-search', x: 80, y: 470 },
      { key: 'iq', serviceId: 'foundry-iq', x: 360, y: 470 },
      { key: 'fn', serviceId: 'custom-function', x: 540, y: 470 },
      { key: 'flow', serviceId: 'workflow', x: 760, y: 470 },
      { key: 'memory', serviceId: 'cosmos-memory', x: 850, y: 110 },
    ],
    conns: [
      { from: 'llm', to: 'coord', kind: 'data' },
      { from: 'coord', to: 'research', kind: 'event' },
      { from: 'coord', to: 'action', kind: 'event' },
      { from: 'research', to: 'web', kind: 'data' },
      { from: 'research', to: 'iq', kind: 'network' },
      { from: 'action', to: 'fn', kind: 'data' },
      { from: 'action', to: 'flow', kind: 'event' },
      { from: 'coord', to: 'memory', kind: 'data' },
    ],
    steps: [
      {
        title: 'One coordinator, focused specialists',
        text: 'The coordinator agent owns the conversation and the plan. It does not do the work itself; it breaks the task down and delegates to specialist agents. Agent-to-agent collaboration is a first-class Foundry capability.',
        focusNodes: ['coord', 'llm'],
        focusConns: [0],
      },
      {
        title: 'Delegation is a handoff, not a call stack',
        text: 'The coordinator triggers the research agent and the action agent asynchronously. Each specialist has its own narrow instructions, which is what keeps multi-agent systems controllable.',
        focusNodes: ['coord', 'research', 'action'],
        focusConns: [1, 2],
      },
      {
        title: 'The research agent gathers grounding',
        text: 'The research specialist pulls live facts from web search and internal knowledge through Foundry IQ, one MCP connection covering every knowledge source in the project.',
        focusNodes: ['research', 'web', 'iq'],
        focusConns: [3, 4],
      },
      {
        title: 'The action agent touches real systems',
        text: 'The action specialist calls a custom function tool for direct operations and triggers a Logic Apps workflow for the multistep process, where a human approval gate sits before anything irreversible.',
        focusNodes: ['action', 'fn', 'flow'],
        focusConns: [5, 6],
      },
      {
        title: 'Shared memory holds the thread',
        text: 'Cosmos DB keeps conversation history and task state, so the coordinator can track what each specialist did and resume after the approval gate without losing context.',
        focusNodes: ['coord', 'memory'],
        focusConns: [7],
      },
    ],
    referenceLabel: 'Microsoft Learn: Azure AI services (agents and orchestration)',
    referenceUrl: 'https://learn.microsoft.com/en-us/azure/ai-services/',
  },
  {
    id: 'doc-intelligence',
    title: 'Document understanding pipeline',
    tagline: 'Scans in, structured fields and a searchable knowledge base out.',
    nodes: [
      { key: 'docs', serviceId: 'blob-docs', x: 60, y: 200 },
      { key: 'cu', serviceId: 'content-understanding', x: 290, y: 200 },
      { key: 'lang', serviceId: 'language', x: 520, y: 60 },
      { key: 'embed', serviceId: 'embeddings', x: 520, y: 340 },
      { key: 'search', serviceId: 'ai-search', x: 750, y: 340 },
      { key: 'fn', serviceId: 'custom-function', x: 750, y: 60 },
      { key: 'mon', serviceId: 'monitor', x: 980, y: 200 },
    ],
    conns: [
      { from: 'docs', to: 'cu', kind: 'data' },
      { from: 'cu', to: 'lang', kind: 'data' },
      { from: 'cu', to: 'embed', kind: 'data' },
      { from: 'embed', to: 'search', kind: 'data' },
      { from: 'lang', to: 'fn', kind: 'data' },
      { from: 'search', to: 'mon', kind: 'monitor' },
    ],
    steps: [
      {
        title: 'Everything starts as mess',
        text: 'Faxes, phone photos, multi-page PDFs with tables: they all land in Blob Storage. The pipeline exists because no downstream system can use them as they are.',
        focusNodes: ['docs'],
        focusConns: [],
      },
      {
        title: 'Content Understanding does the heavy reading',
        text: 'One analyzer combines OCR, layout analysis, and field extraction: it finds the vendor, dates, line items, and totals, and emits both structured JSON and clean markdown. The markdown output is what makes the content usable for RAG later.',
        focusNodes: ['docs', 'cu'],
        focusConns: [0],
      },
      {
        title: 'Two outputs, two paths',
        text: 'The hot path sends structured fields through specialized text analysis (entities, sensitive-data checks) and then to a function that posts them into the payment system. Deterministic, auditable, no generation involved.',
        focusNodes: ['cu', 'lang', 'fn'],
        focusConns: [1, 4],
      },
      {
        title: 'The knowledge path feeds retrieval',
        text: 'The markdown also gets chunked, embedded, and indexed in AI Search, so an agent can later answer "what did we pay vendor X in March?" grounded in the actual invoices.',
        focusNodes: ['cu', 'embed', 'search'],
        focusConns: [2, 3],
      },
      {
        title: 'Watch the pipeline, not just the app',
        text: 'Azure Monitor tracks ingestion quality and index health. The study guide calls this out by name: monitoring data ingestion quality, search index health, and relevance performance.',
        focusNodes: ['search', 'mon'],
        focusConns: [5],
      },
    ],
    referenceLabel: 'Microsoft Learn: Azure AI Document Intelligence',
    referenceUrl: 'https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/',
  },
  {
    id: 'market-research-workflow',
    title: 'Market research workflow',
    tagline:
      'A Foundry workflow: specialist agents in sequence, an If/Else branch, a human approval gate, and a Go To loop.',
    nodes: [
      { key: 'start', serviceId: 'wf-start', x: 420, y: 30 },
      { key: 'legal', serviceId: 'agent-service', x: 420, y: 190 },
      { key: 'send1', serviceId: 'wf-send', x: 420, y: 350 },
      { key: 'proc', serviceId: 'agent-service', x: 420, y: 510 },
      { key: 'cond', serviceId: 'wf-condition', x: 420, y: 670 },
      { key: 'nego', serviceId: 'agent-service', x: 190, y: 830 },
      { key: 'review', serviceId: 'agent-service', x: 650, y: 830 },
      { key: 'human', serviceId: 'wf-human', x: 190, y: 990 },
      { key: 'send2', serviceId: 'wf-send', x: 650, y: 990 },
      { key: 'end', serviceId: 'wf-end', x: 190, y: 1150 },
      { key: 'goto', serviceId: 'wf-goto', x: 650, y: 1150 },
    ],
    conns: [
      { from: 'start', to: 'legal', kind: 'event' },
      { from: 'legal', to: 'send1', kind: 'data' },
      { from: 'send1', to: 'proc', kind: 'event' },
      { from: 'proc', to: 'cond', kind: 'data' },
      { from: 'cond', to: 'nego', kind: 'event' },
      { from: 'cond', to: 'review', kind: 'event' },
      { from: 'nego', to: 'human', kind: 'event' },
      { from: 'human', to: 'end', kind: 'event' },
      { from: 'review', to: 'send2', kind: 'data' },
      { from: 'send2', to: 'goto', kind: 'event' },
      { from: 'goto', to: 'proc', kind: 'event' },
    ],
    steps: [
      {
        title: 'Start: the workflow owns the order',
        text: 'A supplier request hits the Start node and the workflow hands it to the first specialist, a legal and compliance researcher. This is the sequential orchestration pattern: the workflow, not the agents, decides who runs next. Agents stay focused; the control flow stays deterministic.',
        focusNodes: ['start', 'legal'],
        focusConns: [0],
      },
      {
        title: 'Status out, next specialist in',
        text: 'A Send Message node posts a status update to the requester, then the procurement researcher takes over with the compliance findings as input. Each agent in the chain builds on the last one\'s output. That handoff of results is what makes it a pipeline instead of a group chat.',
        focusNodes: ['legal', 'send1', 'proc'],
        focusConns: [1, 2],
      },
      {
        title: 'If/Else: deterministic branching',
        text: 'The researcher\'s output lands in an If/Else condition that evaluates an expression like =result.is_competitive="true" (Power Fx style). Branching on a checked expression beats asking a model to decide: it is auditable, testable, and never hallucinates a route.',
        focusNodes: ['proc', 'cond'],
        focusConns: [3],
      },
      {
        title: 'Competitive: draft, then a human signs off',
        text: 'On the competitive branch, a negotiator agent drafts terms and a summary. Before anything irreversible happens, a human approval node pauses the flow until a person reviews it. Human-in-the-loop is a first-class workflow step, and the exam blueprint calls out approval workflows by name.',
        focusNodes: ['nego', 'human', 'end'],
        focusConns: [4, 6, 7],
      },
      {
        title: 'Not competitive: dismiss with a reason',
        text: 'On the other branch, a review agent writes up why the offer was dismissed and a Send Message node tells the requester. Both branches end with the human informed. Silent failure is a design smell in agentic systems.',
        focusNodes: ['review', 'send2'],
        focusConns: [5, 8],
      },
      {
        title: 'Go To: the pipeline becomes a loop',
        text: 'A Go To node jumps back to the procurement researcher for the next supplier on the list, turning the straight pipeline into a loop. Sequential, group chat, and human-in-the-loop ship as workflow templates in the Foundry portal; this design combines sequential with a loop and a gate.',
        focusNodes: ['goto', 'proc'],
        focusConns: [9, 10],
      },
    ],
    referenceLabel: 'Microsoft Learn: Build a workflow in Microsoft Foundry',
    referenceUrl: 'https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/workflow',
  },
];
