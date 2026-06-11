import { useState } from 'react';
import type { Demo } from '../model';

// The pattern the beta review said to know cold. Click through the stages of a
// retrieval-augmented generation pipeline and watch a question travel it.

interface Stage {
  id: string;
  label: string;
  side: 'ingest' | 'query';
  text: string;
  detail: string;
}

const STAGES: Stage[] = [
  {
    id: 'docs',
    label: '1 · Documents land',
    side: 'ingest',
    text: 'Source files arrive in Blob Storage: policy PDFs, scans, even audio.',
    detail:
      'Everything starts as unstructured mess. The ingestion side of the pipeline runs ahead of time, not per question.',
  },
  {
    id: 'extract',
    label: '2 · Extract clean text',
    side: 'ingest',
    text: 'Content Understanding runs optical character recognition (OCR) plus layout analysis and emits clean markdown.',
    detail:
      'Tables, headings, and reading order survive. Garbage text here poisons everything downstream, which is why ingestion quality is a named monitoring target.',
  },
  {
    id: 'chunk',
    label: '3 · Chunk',
    side: 'ingest',
    text: 'The text splits into chunks, roughly a page or section each.',
    detail:
      'Chunks are the unit of retrieval. Too big: matches get vague and context wastes tokens. Too small: meaning fragments. This is a real design decision the exam expects you to own.',
  },
  {
    id: 'embed',
    label: '4 · Embed',
    side: 'ingest',
    text: 'An embeddings model turns each chunk into a vector that captures its meaning.',
    detail:
      'Embeddings models (Ada and Cohere class) are specialized models. Similar meaning lands close together in vector space, which is what makes semantic search work.',
  },
  {
    id: 'index',
    label: '5 · Index',
    side: 'ingest',
    text: 'Vectors and text go into an Azure AI Search index.',
    detail:
      'AI Search serves vector search for meaning and hybrid search when exact keywords (part numbers, error codes) also matter.',
  },
  {
    id: 'question',
    label: '6 · A question arrives',
    side: 'query',
    text: 'A user asks: "How many days do I have to file a claim?"',
    detail:
      'Now the query side runs, per request. The question itself gets embedded with the same model, so it lives in the same vector space as the chunks.',
  },
  {
    id: 'retrieve',
    label: '7 · Retrieve',
    side: 'query',
    text: 'The index returns the most relevant chunks: the claims-filing policy section.',
    detail:
      'Retrieval happens BEFORE generation. That ordering is the whole pattern. The agent can also call this retrieval as a knowledge tool.',
  },
  {
    id: 'generate',
    label: '8 · Generate, grounded',
    side: 'query',
    text: 'The language model answers from the retrieved chunks, citing the policy.',
    detail:
      'The prompt contains the question plus the retrieved text, so the answer comes from your documents, not the model\'s training data.',
  },
  {
    id: 'check',
    label: '9 · Check groundedness',
    side: 'query',
    text: 'Groundedness detection verifies each claim is supported by the retrieved sources.',
    detail:
      'The fabrication catcher. If the model drifted beyond the sources, this flags it before the user sees it.',
  },
];

function RagPipelineDemo() {
  const [step, setStep] = useState(0);
  const stage = STAGES[step];
  return (
    <div className="rag-demo">
      <div className="rag-track">
        {STAGES.map((s, i) => (
          <button
            key={s.id}
            className={
              'rag-stage' +
              (i === step ? ' active' : '') +
              (i < step ? ' done' : '') +
              (s.side === 'query' ? ' query' : '')
            }
            onClick={() => setStep(i)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="rag-detail card card-pad">
        <span className={'rag-side ' + stage.side}>
          {stage.side === 'ingest' ? 'Ingestion (runs ahead of time)' : 'Query (runs per question)'}
        </span>
        <h3>{stage.text}</h3>
        <p>{stage.detail}</p>
        <div className="q-actions">
          <button className="btn" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Back
          </button>
          <button
            className="btn primary"
            disabled={step === STAGES.length - 1}
            onClick={() => setStep((s) => s + 1)}
          >
            Next stage
          </button>
        </div>
      </div>
    </div>
  );
}

export const demo: Demo = {
  id: 'rag-pipeline',
  title: 'The RAG pipeline, end to end',
  domain: 'genai-agents',
  component: RagPipelineDemo,
};
