import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Architect } from '../components/Architect';
import { CATALOG_BY_ID } from './catalog';
import { SCENARIOS } from './scenarios';

describe('Architect smoke', () => {
  it('renders without throwing and shows palette, toolbar, and scenarios', () => {
    const html = renderToStaticMarkup(<Architect onSolved={() => {}} onOpenSettings={() => {}} />);
    expect(html).toContain('Search components');
    expect(html).toContain(CATALOG_BY_ID['llm'].name);
    expect(html).toContain('Select');
    expect(html).toContain('Connect');
    expect(html).toContain('New link');
    expect(html).toContain('Explain');
    for (const sc of SCENARIOS) expect(html).toContain(sc.title);
    expect(html).toContain('Drag a node here to start building');
    // Foundry chrome: header tabs and the New node pill are present.
    expect(html).toContain('New node');
    expect(html).toContain('Evaluate');
    expect(html).toContain('Run check');
  });
});
