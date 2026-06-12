import type { Domain } from '../model';

// ---------------------------------------------------------------------------
// Capability tags. A scenario asks for capabilities, not exact products, so a
// learner can satisfy "global HTTP load balancing" with Front Door and the
// check still passes. Services advertise the capabilities they provide.
// ---------------------------------------------------------------------------
export type Cap =
  // Models
  | 'model-llm'
  | 'model-slm'
  | 'model-reasoning'
  | 'model-embedding'
  | 'model-image-gen'
  | 'model-video-gen'
  | 'model-multimodal'
  | 'model-tts'
  | 'model-stt'
  | 'model-fine-tuning'
  // Agent core
  | 'agent-service'
  | 'foundry-project'
  // Workflow (multi-agent orchestration nodes)
  | 'wf-start'
  | 'wf-end'
  | 'wf-condition'
  | 'wf-send-message'
  | 'wf-goto'
  | 'wf-human'
  // Knowledge and retrieval
  | 'know-vector-search'
  | 'know-foundry-iq'
  | 'know-blob'
  | 'know-database'
  // Tools
  | 'tool-web-search'
  | 'tool-code-interpreter'
  | 'tool-mcp'
  | 'tool-function'
  | 'tool-workflow'
  | 'tool-apim'
  // Safety and responsible AI
  | 'safety-content'
  | 'safety-prompt-shield'
  | 'safety-groundedness'
  | 'rai-evaluations'
  // Identity and security
  | 'id-entra'
  | 'id-managed-identity'
  | 'sec-keyvault'
  | 'net-private'
  // Observability
  | 'ops-monitor'
  | 'ops-app-insights'
  | 'ops-tracing'
  // Foundry Tools (AI services)
  | 'svc-content-understanding'
  | 'svc-translator'
  | 'svc-language'
  | 'svc-speech'
  | 'svc-vision';

// Palette grouping. Mirrors the Azure Portal "Create a resource" categories so
// it feels familiar to anyone who has used the portal.
export type PaletteCategory =
  | 'Models'
  | 'Agents'
  | 'Workflow'
  | 'Knowledge'
  | 'Tools'
  | 'Safety'
  | 'Identity & Security'
  | 'Observability'
  | 'Foundry Tools';

// One placeable Azure service.
export interface ServiceDef {
  id: string;
  name: string;
  category: PaletteCategory;
  // Path under /azure-icons used as the SVG src.
  icon: string;
  // One plain-language line shown in the details panel.
  blurb: string;
  // Capabilities this service provides, matched against scenario requirements.
  caps: Cap[];
  // Extra search keywords beyond the name (lowercased on use).
  tags?: string[];
}

// A service dropped on the canvas. Position is in world (pre-camera) units.
export interface PlacedNode {
  // Unique instance id (a service can be placed more than once).
  uid: string;
  serviceId: string;
  x: number;
  y: number;
}

// The kind of relationship a connection represents. Each kind has its own line
// style and meaning, the way a Lucidchart diagram uses solid, dotted, and
// dashed arrows. Scenarios can require a specific kind between two tiers.
export type ConnKind =
  | 'data' // request / data flow (App Gateway to web, web to database)
  | 'network' // network path: peering, private link, ExpressRoute, VPN
  | 'identity' // authentication / managed identity / token flow
  | 'event' // async message or event (Service Bus, Event Grid, Event Hubs)
  | 'monitor'; // telemetry / logs / diagnostics to a monitoring sink

// A directed link between two placed nodes.
export interface Connection {
  id: string;
  from: string; // node uid
  to: string; // node uid
  kind: ConnKind;
}

// A single thing the scenario needs. Satisfied when any placed node provides
// at least one of anyOf.
export interface Requirement {
  id: string;
  label: string;
  anyOf: Cap[];
  hint: string;
}

// An optional "these two tiers should be wired together" check. When kind is
// set, the wiring must use that connection kind (for example, the app should
// reach the database over an identity link, not a plain data link).
export interface ConnectionRule {
  id: string;
  label: string;
  fromCap: Cap;
  toCap: Cap;
  kind?: ConnKind;
}

export interface ArchScenario {
  id: string;
  title: string;
  domain: Domain;
  brief: string;
  // Hard requirements that must all be met for a complete solution.
  requirements: Requirement[];
  // Optional wiring checks (warnings, not hard failures).
  connections?: ConnectionRule[];
  // Capabilities that are an anti-pattern here; placing them warns the learner.
  avoid?: { cap: Cap; why: string }[];
  // A short note revealed after a successful check.
  reference: string;
}

export interface RequirementResult {
  requirement: Requirement;
  met: boolean;
  metBy: string[]; // service names that satisfied it
}

export interface ValidationResult {
  complete: boolean;
  requirements: RequirementResult[];
  connectionWarnings: string[];
  avoidWarnings: string[];
  score: number; // 0-100, met requirements over total
}
