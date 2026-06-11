import type { CaseStudy } from './model';

// Mini case studies with chained questions over a shared scenario. The real
// AI-103 includes at least one case study; these train the format.
export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case-fabrikam',
    title: 'Fabrikam Mutual: claims assistant',
    domain: 'genai-agents',
    background:
      'Fabrikam Mutual is an insurer building a claims assistant on Microsoft Foundry. Requirements: (1) answers must be grounded in the claims policy library, a set of PDF manuals updated quarterly; (2) adjusters dictate notes by voice that the assistant must transcribe and attach to claims; (3) the assistant files an escalation through the existing case system when a claim exceeds authority limits, but a supervisor must approve first; (4) compliance requires zero API keys in source control and an audit trail of every assistant action; (5) responses must never invent policy text. The team is two Python developers on a tight budget.',
    questions: [
      {
        id: 'cs-fab-1',
        domain: 'genai-agents',
        scenario: 'Requirement 1: grounded answers from the quarterly-updated policy library.',
        question: 'Which approach grounds the assistant correctly?',
        options: [
          { text: 'A RAG pipeline: chunk and embed the PDF library into Azure AI Search, retrieve before generating', correct: true, whyRightOrWrong: 'Right. Quarterly-changing factual content is the RAG case: re-ingest on update, answers ground on retrieval.' },
          { text: 'Fine-tune a model on the policy PDFs each quarter', correct: false, whyRightOrWrong: 'Cost and lag every quarter, and fine-tuning shapes behavior, not reliable factual recall with citations.' },
          { text: 'Paste the manuals into the system prompt', correct: false, whyRightOrWrong: 'A policy library outruns any context window, and you would pay for it on every call.' },
          { text: 'Enable web search', correct: false, whyRightOrWrong: 'Internal policy manuals are not on the public web.' },
        ],
        multiSelect: false,
        difficulty: 'exam',
        episodeRef: 'Study guide',
      },
      {
        id: 'cs-fab-2',
        domain: 'genai-agents',
        scenario: 'Requirement 3: escalations through the case system, gated by supervisor approval.',
        question: 'How should the escalation capability be built?',
        options: [
          { text: 'A workflow tool (Logic Apps style) the agent triggers, with a human approval step inside the workflow', correct: true, whyRightOrWrong: 'Right. Deterministic multistep process plus an approval gate is exactly the workflow-as-tool pattern with approval flow controls.' },
          { text: 'Let the model call the case system API directly with no gate', correct: false, whyRightOrWrong: 'That violates the supervisor-approval requirement outright.' },
          { text: 'Email the supervisor and stop there', correct: false, whyRightOrWrong: 'The escalation must actually file in the case system after approval.' },
          { text: 'A second autonomous agent that approves on the supervisor\'s behalf', correct: false, whyRightOrWrong: 'An agent approving for a human is the opposite of a human approval gate.' },
        ],
        multiSelect: false,
        difficulty: 'exam',
        episodeRef: 'Study guide',
      },
      {
        id: 'cs-fab-3',
        domain: 'plan-manage',
        scenario: 'Requirement 4: zero keys in source control, full audit trail.',
        question: 'Which pair satisfies compliance?',
        options: [
          { text: 'Managed identity with DefaultAzureCredential, plus trace logging to Application Insights', correct: true, whyRightOrWrong: 'Right. Keyless auth removes secrets from code; tracing gives the per-action audit trail.' },
          { text: 'API keys in Key Vault, plus weekly log exports', correct: false, whyRightOrWrong: 'Closer, but keyless beats vaulted keys for the model connection, and weekly exports are not an action-level audit trail.' },
          { text: 'Keys in environment variables, plus a shared spreadsheet of actions', correct: false, whyRightOrWrong: 'Env vars still leak and a spreadsheet is not an audit system.' },
          { text: 'One shared admin account for the team', correct: false, whyRightOrWrong: 'Shared credentials destroy accountability, the opposite of audit.' },
        ],
        multiSelect: false,
        difficulty: 'exam',
        episodeRef: 'Study guide',
      },
      {
        id: 'cs-fab-4',
        domain: 'plan-manage',
        scenario: 'Requirement 5: responses must never invent policy text. The team wants a control that runs on every response, not just at release.',
        question: 'What do they add?',
        options: [
          { text: 'Groundedness detection on responses, checking claims against the retrieved policy chunks', correct: true, whyRightOrWrong: 'Right. Groundedness runs per-response, flagging anything the sources do not support.' },
          { text: 'A lower temperature', correct: false, whyRightOrWrong: 'Reduces variance, does not detect or prevent fabrication.' },
          { text: 'ToxiGen screening', correct: false, whyRightOrWrong: 'ToxiGen is a hate-speech detection benchmark, unrelated to fabrication.' },
          { text: 'A bigger model', correct: false, whyRightOrWrong: 'Might fabricate less; guarantees nothing; detects nothing.' },
        ],
        multiSelect: false,
        difficulty: 'exam',
        episodeRef: 'Study guide',
      },
    ],
  },
  {
    id: 'case-northwind',
    title: 'Northwind Field Services: multimodal triage',
    domain: 'extraction',
    background:
      'Northwind maintains industrial equipment. Technicians photograph nameplates and handwritten service tags, dictate voice notes, and file PDF inspection forms. Northwind wants: (1) every artifact (photo, audio, form) ingested into one searchable knowledge base; (2) structured fields (serial number, model, fault code) extracted from the photos and forms into the asset database; (3) a technician-facing agent that answers repair questions grounded in service manuals and past inspections; (4) ingestion quality monitored, since bad extractions poison the knowledge base.',
    questions: [
      {
        id: 'cs-nw-1',
        domain: 'extraction',
        scenario: 'Requirement 2: structured fields from photos of nameplates and scanned forms with handwriting and tables.',
        question: 'Which service does the extraction?',
        options: [
          { text: 'Content Understanding: OCR plus layout analysis plus field extraction in one analyzer', correct: true, whyRightOrWrong: 'Right. Multimodal pipelines combining OCR, layout, and field extraction are exactly what Content Understanding analyzers do, with structured output.' },
          { text: 'An embeddings model on the raw images', correct: false, whyRightOrWrong: 'Embeddings need extracted text first and produce vectors, not fields.' },
          { text: 'Translator', correct: false, whyRightOrWrong: 'Nothing here is a translation problem.' },
          { text: 'A video generation model', correct: false, whyRightOrWrong: 'Generation, not extraction. Wrong direction entirely.' },
        ],
        multiSelect: false,
        difficulty: 'exam',
        episodeRef: 'Study guide',
      },
      {
        id: 'cs-nw-2',
        domain: 'extraction',
        scenario: 'Requirement 1: photos, audio, and PDFs in one searchable knowledge base.',
        question: 'What makes the audio notes searchable alongside the documents?',
        options: [
          { text: 'Transcribe with speech-to-text during ingestion, then chunk, embed, and index the transcripts like any text', correct: true, whyRightOrWrong: 'Right. Audio enters the same pipeline through transcription; retrieval pipelines ingest documents, images, audio, and video.' },
          { text: 'Store the audio files in the index as binary', correct: false, whyRightOrWrong: 'Binary blobs are not semantically searchable.' },
          { text: 'Ask technicians to type instead', correct: false, whyRightOrWrong: 'Defeats the dictation workflow the business asked for.' },
          { text: 'Audio cannot be part of a knowledge base', correct: false, whyRightOrWrong: 'It can, via transcription and enrichment.' },
        ],
        multiSelect: false,
        difficulty: 'exam',
        episodeRef: 'Study guide',
      },
      {
        id: 'cs-nw-3',
        domain: 'genai-agents',
        scenario: 'Requirement 3: the repair agent should consult manuals AND past inspections, which live as two separate knowledge sources, with more sources coming.',
        question: 'How should knowledge be wired so future sources do not multiply connections?',
        options: [
          { text: 'Foundry IQ: one central MCP knowledge connection all agents share', correct: true, whyRightOrWrong: 'Right. Foundry IQ is built for the many-sources case: one connection point, every source behind it.' },
          { text: 'One tool connection per source per agent', correct: false, whyRightOrWrong: 'That is the combinatorial mess Foundry IQ removes.' },
          { text: 'Merge everything into one PDF', correct: false, whyRightOrWrong: 'Unmaintainable and loses structure.' },
          { text: 'Give the agent web search', correct: false, whyRightOrWrong: 'Internal manuals and inspections are not public.' },
        ],
        multiSelect: false,
        difficulty: 'exam',
        episodeRef: 'Ep 2',
      },
      {
        id: 'cs-nw-4',
        domain: 'plan-manage',
        scenario: 'Requirement 4: catch bad extractions before they poison retrieval.',
        question: 'Which monitoring targets does the study guide name for this concern?',
        options: [
          { text: 'Data ingestion quality, search index health, and relevance performance', correct: true, whyRightOrWrong: 'Right, verbatim from the manage-monitor-secure skill list.' },
          { text: 'Only CPU and memory of the indexer', correct: false, whyRightOrWrong: 'Infrastructure health says nothing about extraction quality.' },
          { text: 'Marketing conversion rates', correct: false, whyRightOrWrong: 'A business metric, not pipeline health.' },
          { text: 'Nothing; retrieval is self-correcting', correct: false, whyRightOrWrong: 'It is not. Bad chunks get retrieved and grounded on.' },
        ],
        multiSelect: false,
        difficulty: 'exam',
        episodeRef: 'Study guide',
      },
    ],
  },
];
