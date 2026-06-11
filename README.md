# AI-103 Agent Lab

An interactive study lab for the **Azure AI Apps and Agents Developer Associate (AI-103)** beta exam, styled after Microsoft Copilot Studio. Built by request for Derrick Sharpe, because AI-103 is brand new and real prep resources barely exist yet.

AI-103 replaces AI-102 (retiring June 30, 2026) and pivots hard: end-to-end app development, code-first, in Microsoft Foundry. This lab is built from the official study guide (April 16, 2026), the AI-103 Ultimate Course video series, and a real beta exam-taker review, weighted by the published blueprint.

## What's in it

**Agent Builder** is the centerpiece: a drag-and-drop canvas where you assemble AI agents the way Copilot Studio does.

- 35 components across Models, Agents, Knowledge, Tools, Safety, Identity, Observability, and Foundry Tools
- Wire them with five typed connections: data, grounding, identity, trigger, telemetry
- Five exam-style scenarios that grade your build by capability, plus AI-generated scenarios on demand
- Three reference templates (RAG chat agent, multi-agent orchestration, document understanding) with step-by-step data-flow walkthroughs
- Lucidchart-grade canvas: undo/redo, snap guides, magnetic connectors, marquee select
- "Explain my build": AI reviews your design in plain language

The drill modes, weighted by the real blueprint:

- **Quiz**: 54 scenario questions at exam difficulty. Every answer gets full reasoning (why the winner wins, why your pick lost) plus official study material links. "Generate a similar question" writes fresh variants on demand
- **Case Studies**: chained questions over shared scenarios, the format the real exam uses
- **PBQs**: drag-to-order, matching, and category-sort, mirroring the exam's interactive items, with AI-generated variants
- **Flashcards**: 60 cards of the hard facts: deployment types, benchmark directions, metric traps
- **Demos**: the RAG pipeline walked end to end (the beta review said to know it cold)

## How it was built

This is the third lab in a family (Net+ Visual Lab, AZ-305 Architect Lab): React 19 + Vite + TypeScript, hand-rolled SVG canvas, typed content modules enforced by Vitest (including a no-em-dash voice guard and an acronym-expansion rule). The AI features run on an Azure Function proxying an Azure OpenAI deployment over the v1 Responses API, with per-minute, per-IP, and global daily rate limits.

Research that fed the content: the official AI-103 study guide, all seven episodes of the AI-103 Ultimate Course (transcribed and digested), and Tim Warner's NDA-compliant beta exam review.

## What it costs

Azure for Students account. Static Web Apps Free tier: $0. Azure Functions bundled: $0. The shared gpt-5-mini Azure OpenAI deployment costs about a penny a month at current traffic, and the rate limits keep it capped. No keys in this repo; they live in Static Web Apps application settings.

## Run it locally

```bash
npm install
npm run dev        # AI buttons fall back locally; the Function runs on SWA
npm run build      # type-check + production build
npm test           # content + structure tests
```

Deep links: `#architect`, `#quiz`, `#pbqs`. Add `?template=rag-agent` to land on a loaded reference diagram.

## Credit

Content follows the official AI-103 study guide and is a study aid, not official Microsoft material. Always confirm against the current study guide at https://aka.ms/AI103-StudyGuide. Component icons are original artwork in a consistent family, not Microsoft's icon set.
