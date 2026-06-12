import type { ComponentType, SVGProps } from 'react';
import { RagAgentIcon, MultiAgentIcon, DocAgentIcon, FlowAgentIcon, BotIcon } from './icons';

// Visual identity for each predefined agent: a distinct icon, a solid tint for
// monochrome contexts (the rail), and a gradient for icon chips (Home, Store).
// Anything not listed falls back to the generic bot.
export interface AgentMeta {
  icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
  tint: string;
  grad: string;
}

const META: Record<string, AgentMeta> = {
  'rag-agent': {
    icon: RagAgentIcon,
    tint: '#8b90f8',
    grad: 'linear-gradient(135deg, #9b8cff, #5b5fc7)',
  },
  'multi-agent': {
    icon: MultiAgentIcon,
    tint: '#2dc4b2',
    grad: 'linear-gradient(135deg, #2dc4b2, #0e8d80)',
  },
  'doc-intelligence': {
    icon: DocAgentIcon,
    tint: '#f59e42',
    grad: 'linear-gradient(135deg, #f59e42, #d96c1e)',
  },
  'market-research-workflow': {
    icon: FlowAgentIcon,
    tint: '#34c77b',
    grad: 'linear-gradient(135deg, #34c77b, #1e8e54)',
  },
};

const FALLBACK: AgentMeta = {
  icon: BotIcon,
  tint: '#8b90f8',
  grad: 'linear-gradient(135deg, #8b90f8, #5b5fc7)',
};

export function agentMeta(templateId: string): AgentMeta {
  return META[templateId] ?? FALLBACK;
}
