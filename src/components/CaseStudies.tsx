import { useState } from 'react';
import { CASE_STUDIES } from '../caseStudyData';
import { domainName } from '../study';
import { QuestionCard } from './QuestionCard';
import { EmptyState } from './EmptyState';
import { ArrowLeft } from '../icons';

export function CaseStudies({ onCompleted }: { onCompleted: (id: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (CASE_STUDIES.length === 0) {
    return (
      <EmptyState title="No case studies yet" module="src/caseStudyData.ts">
        The plan calls for 3 mini case studies with 5 chained questions each, mirroring the real
        exam's BlueRock / ApexCore / IronClad format. Add <code>CaseStudy</code> objects to{' '}
        <code>src/caseStudyData.ts</code>.
      </EmptyState>
    );
  }

  const open = CASE_STUDIES.find((c) => c.id === openId);

  if (open) {
    return (
      <div>
        <button className="back-link" onClick={() => setOpenId(null)}>
          <ArrowLeft size={14} /> All case studies
        </button>
        <div className="card card-pad" style={{ marginBottom: 16 }}>
          <span className="lc-tag">{domainName(open.domain)}</span>
          <h2 style={{ margin: '4px 0 8px' }}>{open.title}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{open.background}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {open.questions.map((q, i) => (
            <div key={q.id}>
              <div className="section-title" style={{ marginBottom: 8 }}>
                Question {i + 1} of {open.questions.length}
              </div>
              <QuestionCard question={q} showMeta={false} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16 }}>
          <button className="btn primary" onClick={() => onCompleted(open.id)}>
            Mark case study complete
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="list">
      {CASE_STUDIES.map((c) => (
        <button key={c.id} className="list-card" onClick={() => setOpenId(c.id)}>
          <span className="lc-tag">{domainName(c.domain)}</span>
          <h3>{c.title}</h3>
          <p>{c.background.slice(0, 140)}…</p>
          <span className="badge">{c.questions.length} chained questions</span>
        </button>
      ))}
    </div>
  );
}
