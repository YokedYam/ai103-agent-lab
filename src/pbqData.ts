import type { Pbq } from './model';

// Performance-based questions mirroring the real exam's interactive items:
// build-list/reorder and select-and-place. The beta review confirmed these
// item types appear on AI-103.
export const PBQS: Pbq[] = [
  {
    id: 'pbq-rag-order',
    kind: 'ordering',
    title: 'Build the RAG ingestion pipeline',
    domain: 'genai-agents',
    scenario:
      'You are turning a folder of scanned policy documents into a knowledge base an agent can ground on. Every step below belongs in the pipeline exactly once.',
    instruction: 'Put the ingestion steps in the correct end-to-end order.',
    episodeRef: 'Study guide',
    items: [
      { id: 'r1', text: 'Land the scanned documents in Blob Storage' },
      { id: 'r2', text: 'Run optical character recognition and layout analysis to get clean text' },
      { id: 'r3', text: 'Split the text into chunks' },
      { id: 'r4', text: 'Run each chunk through an embeddings model to produce vectors' },
      { id: 'r5', text: 'Write the vectors into the Azure AI Search index' },
      { id: 'r6', text: 'Connect the index to the agent as a knowledge tool' },
    ],
  },
  {
    id: 'pbq-deploy-match',
    kind: 'matching',
    title: 'Pick the deployment type',
    domain: 'plan-manage',
    scenario:
      'Five workloads need model deployments. Match each workload to the deployment type that fits its constraints. Types may tempt you more than once; each workload has one best answer.',
    instruction: 'Match each workload to its deployment type.',
    episodeRef: 'Ep 7',
    options: ['Global standard', 'Global provisioned', 'Global batch', 'Data zone standard', 'Developer'],
    prompts: [
      { id: 'd1', text: 'General chat workload, no special requirements, recommended default', correct: 'Global standard', why: 'Global standard is the pay-per-token default with the highest quota.' },
      { id: 'd2', text: 'Trading-floor assistant needing guaranteed consistent throughput', correct: 'Global provisioned', why: 'Provisioned Throughput Units reserve capacity for predictable performance.' },
      { id: 'd3', text: 'Overnight summarization of two million records, cost-sensitive', correct: 'Global batch', why: 'Batch trades a 24-hour window for a 50% token discount.' },
      { id: 'd4', text: 'Workload whose prompts must stay within the European Union', correct: 'Data zone standard', why: 'Data zone deployments keep data inside the EU or US boundary.' },
      { id: 'd5', text: 'Evaluating a freshly fine-tuned model before any production decision', correct: 'Developer', why: 'The developer type exists only for fine-tuned model evaluation.' },
    ],
  },
  {
    id: 'pbq-safety-match',
    kind: 'matching',
    title: 'Match the threat to the control',
    domain: 'plan-manage',
    scenario:
      'Your security review lists five AI-specific risks. Match each risk to the control that addresses it directly.',
    instruction: 'Pick the control for each risk.',
    episodeRef: 'Study guide',
    options: ['Prompt Shields', 'Groundedness detection', 'Content Safety filters', 'Managed identity', 'Evaluations'],
    prompts: [
      { id: 's1', text: 'Instructions hidden in an uploaded document hijack the agent', correct: 'Prompt Shields', why: 'Prompt Shields detect jailbreaks and indirect injection, including embedded instructions.' },
      { id: 's2', text: 'The assistant cites policy clauses that do not exist', correct: 'Groundedness detection', why: 'Groundedness compares answers against retrieved sources and flags unsupported claims.' },
      { id: 's3', text: 'Users coax the bot into hateful or violent output', correct: 'Content Safety filters', why: 'Content Safety classifies and filters harmful content in prompts and responses.' },
      { id: 's4', text: 'An API key for the model endpoint leaks from a config file', correct: 'Managed identity', why: 'Keyless auth with managed identity removes the key entirely.' },
      { id: 's5', text: 'A release ships answers that drifted in quality and safety', correct: 'Evaluations', why: 'Evaluators score quality, relevance, and safety as a release gate.' },
    ],
  },
  {
    id: 'pbq-model-sort',
    kind: 'category-sort',
    title: 'Sort the model for the job',
    domain: 'plan-manage',
    scenario:
      'Eight workloads, three model classes. Place each workload with the model class that fits its constraints best.',
    instruction: 'Sort each workload into the right model class.',
    episodeRef: 'Ep 5',
    categories: ['Large language model', 'Small language model', 'Specialized model'],
    items: [
      { id: 'm1', text: 'Long-context legal reasoning over 300-page agreements', category: 'Large language model', why: 'Deep reasoning plus extensive context is the LLM sweet spot.' },
      { id: 'm2', text: 'On-device text classification on warehouse scanners', category: 'Small language model', why: 'SLMs run on lower-end and edge hardware.' },
      { id: 'm3', text: 'Converting support articles into vectors for search', category: 'Specialized model', why: 'That is an embeddings model, a specialized type.' },
      { id: 'm4', text: 'High-volume routine chat where cost per call dominates', category: 'Small language model', why: 'Speed and cost-efficiency on common tasks is the SLM trade-off.' },
      { id: 'm5', text: 'Generating product photos from text prompts', category: 'Specialized model', why: 'Image generation (GPT-image-1 class) is a specialized model type.' },
      { id: 'm6', text: 'Multistep strategy planning that must show its work', category: 'Large language model', why: 'Reasoning-class frontier models handle complex multistep problems.' },
      { id: 'm7', text: 'Reading speech aloud for accessibility', category: 'Specialized model', why: 'Text-to-speech is a specialized model type.' },
      { id: 'm8', text: 'Creative long-form drafting with nuanced tone control', category: 'Large language model', why: 'Sophisticated generation quality is LLM territory.' },
    ],
  },
  {
    id: 'pbq-agent-order',
    kind: 'ordering',
    title: 'Trace one agent turn',
    domain: 'genai-agents',
    scenario:
      'A grounded support agent with a ticket-lookup tool receives a question. Reconstruct one full turn of the agent loop.',
    instruction: 'Order the steps of the turn.',
    episodeRef: 'Ep 2',
    items: [
      { id: 'a1', text: 'User message arrives at the agent through the project endpoint' },
      { id: 'a2', text: 'Instructions and conversation memory frame the task for the model' },
      { id: 'a3', text: 'The model decides a tool call is needed and emits the function call' },
      { id: 'a4', text: 'The tool executes against the ticket system and returns results' },
      { id: 'a5', text: 'The model generates the final answer using the tool results' },
      { id: 'a6', text: 'Safety filters check the response before it reaches the user' },
      { id: 'a7', text: 'The turn is traced to Application Insights with token counts' },
    ],
  },
  {
    id: 'pbq-benchmarks-match',
    kind: 'matching',
    title: 'Read the benchmark like an architect',
    domain: 'plan-manage',
    scenario:
      'You are comparing models on the Foundry leaderboard. Match each requirement to the metric that answers it.',
    instruction: 'Match each requirement to its benchmark metric.',
    episodeRef: 'Ep 6',
    options: ['Quality index', 'HarmBench attack success rate', 'Time to first token', 'Estimated cost', 'Latency P99'],
    prompts: [
      { id: 'b1', text: 'Best all-round accuracy across reasoning, knowledge, and coding', correct: 'Quality index', why: 'The quality index averages the seven public benchmark datasets, normalized 0 to 1.' },
      { id: 'b2', text: 'Hardest to manipulate into harmful output', correct: 'HarmBench attack success rate', why: 'Lower attack success rate means better resistance.' },
      { id: 'b3', text: 'Feels instantly responsive when streaming a voice reply', correct: 'Time to first token', why: 'TTFT measures when the first streamed token lands.' },
      { id: 'b4', text: 'Cheapest blended price assuming typical 3:1 input-output usage', correct: 'Estimated cost', why: 'Estimated cost blends input and output prices at the standard 3:1 ratio.' },
      { id: 'b5', text: 'Worst-case response time for 99% of requests', correct: 'Latency P99', why: 'P99 captures tail behavior, what the slowest 1% experience.' },
    ],
  },
  {
    id: 'pbq-capability-sort',
    kind: 'category-sort',
    title: 'Which core AI capability is this?',
    domain: 'text',
    scenario:
      'The exam defines five core AI capabilities. Sort each application feature into the capability it belongs to.',
    instruction: 'Sort each feature into its capability.',
    episodeRef: 'Ep 1',
    categories: ['Generative AI and agents', 'Computer vision', 'Information extraction', 'Computer speech'],
    items: [
      { id: 'c1', text: 'Drafting original replies to customer emails', category: 'Generative AI and agents', why: 'Producing original contextual text is generative AI.' },
      { id: 'c2', text: 'Spotting which products sit in a checkout basket from camera input', category: 'Computer vision', why: 'Interpreting live visual input is computer vision.' },
      { id: 'c3', text: 'Turning a photographed receipt into vendor, date, and total fields', category: 'Information extraction', why: 'Combining capabilities to produce structured data from messy sources is information extraction.' },
      { id: 'c4', text: 'Real-time transcription of a support call', category: 'Computer speech', why: 'Speech recognition converts spoken input to text.' },
      { id: 'c5', text: 'An assistant that books travel using airline tools autonomously', category: 'Generative AI and agents', why: 'An LLM with instructions and tools acting autonomously is the agent definition.' },
      { id: 'c6', text: 'Reading every field off a scanned tax form into a database', category: 'Information extraction', why: 'Document fields to structured data is the signature extraction scenario.' },
    ],
  },
];
