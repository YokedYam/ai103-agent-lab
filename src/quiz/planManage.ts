import type { QuizQuestion } from '../model';

// Plan and manage an Azure AI solution (25-30%). Foundry platform, model
// selection, deployments, security, monitoring, responsible AI.
export const PLAN_MANAGE_QUIZ: QuizQuestion[] = [
  {
    id: 'pm-1',
    domain: 'plan-manage',
    scenario:
      'Your team runs three separate AI solutions: a support chatbot, an invoice extractor, and an internal search assistant. Finance wants shared infrastructure billing; each team wants its own workspace for models and agents.',
    question: 'How should you organize this in Microsoft Foundry?',
    options: [
      { text: 'One Foundry resource with three projects', correct: true, whyRightOrWrong: 'Right. A Foundry resource provides the shared infrastructure, and multiple projects on it give each solution its own workspace for models, agents, tools, and knowledge. One project is the default.' },
      { text: 'Three Foundry resources, one project each', correct: false, whyRightOrWrong: 'Works, but triples the infrastructure footprint and defeats the shared-billing goal. Projects exist exactly so solutions can share a resource.' },
      { text: 'One Foundry resource with one project and naming conventions', correct: false, whyRightOrWrong: 'One project mixes all three solutions\' assets together. Naming conventions are not isolation.' },
      { text: 'Three Azure OpenAI resources connected by a hub', correct: false, whyRightOrWrong: 'Hub-based architecture is the classic, legacy Foundry model. The exam tests the current resource-and-projects architecture.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'pm-2',
    domain: 'plan-manage',
    scenario:
      'A startup already has a working chat application written against the OpenAI Software Development Kit (SDK). They are migrating to a model deployed in Microsoft Foundry and want to ship this week with minimal code changes.',
    question: 'Which integration path should they take?',
    options: [
      { text: 'Point the existing OpenAI SDK code at the Azure OpenAI endpoint of the Foundry deployment', correct: true, whyRightOrWrong: 'Right. Foundry deployments that support OpenAI syntax expose an Azure OpenAI endpoint, so existing OpenAI SDK code works by changing the endpoint configuration, not the integration.' },
      { text: 'Rewrite the integration with the Foundry SDK', correct: false, whyRightOrWrong: 'The Foundry SDK is for Foundry-native features like agents and Foundry IQ. A rewrite is exactly the cost they are avoiding, and it is not required for plain model access.' },
      { text: 'Call the model through the Foundry Agent Service', correct: false, whyRightOrWrong: 'The Agent Service runs agents (model plus instructions plus tools). A plain chat app calling a model does not need it.' },
      { text: 'Wrap the model in a custom REST proxy', correct: false, whyRightOrWrong: 'Unnecessary plumbing. The dual-endpoint design exists precisely so you do not build proxies for compatibility.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 7',
  },
  {
    id: 'pm-3',
    domain: 'plan-manage',
    scenario:
      'You are picking a model for a customer-facing chatbot in a regulated industry. Two candidates score similarly on the quality index. Security asks which one is harder to manipulate into producing harmful output.',
    question: 'Which benchmark metric answers their question, and what are you looking for?',
    options: [
      { text: 'HarmBench attack success rate, lower is better', correct: true, whyRightOrWrong: 'Right. HarmBench measures resistance to harmful-output manipulation via attack success rate. A lower rate means attacks succeed less often.' },
      { text: 'HarmBench attack success rate, higher is better', correct: false, whyRightOrWrong: 'Direction trap. A higher attack success rate means the model is easier to manipulate, the opposite of what security wants.' },
      { text: 'Quality index, higher is better', correct: false, whyRightOrWrong: 'The quality index averages accuracy benchmarks like reasoning and coding. It says nothing about manipulation resistance.' },
      { text: 'Generated tokens per second, higher is better', correct: false, whyRightOrWrong: 'That is a throughput metric. Fast harmful output is still harmful.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 6',
  },
  {
    id: 'pm-4',
    domain: 'plan-manage',
    scenario:
      'A nightly job classifies two million archived support tickets. Nobody reads the results until morning, and finance wants the lowest possible token cost. No data residency requirements apply.',
    question: 'Which deployment type fits BEST?',
    options: [
      { text: 'Global batch', correct: true, whyRightOrWrong: 'Right. Global batch gives a 50% token discount for asynchronous jobs that complete within a 24-hour window, exactly this workload\'s shape.' },
      { text: 'Global standard', correct: false, whyRightOrWrong: 'The sensible default for interactive workloads, but it pays full token price for a job that does not need real-time responses.' },
      { text: 'Global provisioned', correct: false, whyRightOrWrong: 'Provisioned Throughput Units (PTUs) buy guaranteed real-time capacity. Paying for reserved throughput on an overnight batch is the expensive wrong answer.' },
      { text: 'Developer', correct: false, whyRightOrWrong: 'The developer type exists only for evaluating fine-tuned models. It is not a production deployment type.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 7',
  },
  {
    id: 'pm-5',
    domain: 'plan-manage',
    scenario:
      'A bank\'s production agent must keep all inference traffic within the European Union (EU) and needs guaranteed, predictable throughput during trading hours.',
    question: 'Which deployment type meets both constraints?',
    options: [
      { text: 'Data zone provisioned', correct: true, whyRightOrWrong: 'Right. Data zone deployments keep data within the EU or United States (US) boundary, and provisioned gives reserved Provisioned Throughput Units (PTUs) for predictable performance.' },
      { text: 'Global provisioned', correct: false, whyRightOrWrong: 'Provisioned solves throughput but global deployments can use any Azure region, which fails the EU residency constraint.' },
      { text: 'Data zone standard', correct: false, whyRightOrWrong: 'Residency holds, but standard is pay-per-token with no throughput guarantee. Trading-hours predictability is the second constraint.' },
      { text: 'Regional standard', correct: false, whyRightOrWrong: 'Locks to one region (stricter than needed) and still gives no throughput guarantee.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 7',
  },
  {
    id: 'pm-6',
    domain: 'plan-manage',
    scenario:
      'Your Python application calls a Foundry model deployment. The security review rejects the current setup because an API key sits in a configuration file in the repository.',
    question: 'What is the recommended production fix?',
    options: [
      { text: 'Authenticate with Microsoft Entra ID using a managed identity and DefaultAzureCredential', correct: true, whyRightOrWrong: 'Right. Entra ID authentication issues short-lived tokens at runtime based on the app\'s managed identity. No secrets in code, configuration, or the repo.' },
      { text: 'Move the API key to an environment variable', correct: false, whyRightOrWrong: 'Better than the repo, but it is still a long-lived secret to leak, rotate, and audit. The exam\'s production answer is keyless.' },
      { text: 'Encrypt the configuration file', correct: false, whyRightOrWrong: 'The key still exists and must be decrypted to use. Encryption at rest does not fix the secret-management problem.' },
      { text: 'Rotate the API key monthly', correct: false, whyRightOrWrong: 'Rotation narrows the exposure window but keeps the whole key-handling burden. Keyless removes it.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'pm-7',
    domain: 'plan-manage',
    scenario:
      'A code review shows: credential = DefaultAzureCredential() followed by a client construction with that credential. The app runs as an Azure App Service with a system-assigned identity in production, and developers run it locally with their own accounts.',
    question: 'Why does this one line work in both environments?',
    options: [
      { text: 'DefaultAzureCredential tries a chain of identity sources, using the managed identity in Azure and the developer\'s login locally', correct: true, whyRightOrWrong: 'Right. That chain is the whole point: managed identity in production, Azure CLI or VS Code login on a dev box, same code everywhere.' },
      { text: 'It generates a temporary API key for each environment', correct: false, whyRightOrWrong: 'No API keys are involved anywhere. It acquires Entra ID tokens.' },
      { text: 'It only works because the App Service has a key vault reference', correct: false, whyRightOrWrong: 'Key Vault is not part of this flow. The credential talks to Entra ID directly.' },
      { text: 'It falls back to anonymous access when no identity is found', correct: false, whyRightOrWrong: 'There is no anonymous fallback. If every source in the chain fails, the call fails.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'pm-8',
    domain: 'plan-manage',
    scenario:
      'After launch, users report the assistant confidently citing policy clauses that do not exist. Telemetry shows retrieval returns the right documents, but answers drift beyond them.',
    question: 'Which capability addresses this directly?',
    options: [
      { text: 'Groundedness detection comparing responses against retrieved sources', correct: true, whyRightOrWrong: 'Right. Groundedness detection checks whether each claim in the response is supported by the source material and flags fabrications.' },
      { text: 'Prompt Shields on user input', correct: false, whyRightOrWrong: 'Prompt Shields catch injection attacks coming in. The problem here is fabricated content going out.' },
      { text: 'Raising the content filter severity threshold', correct: false, whyRightOrWrong: 'Content filters target harm categories like violence and hate. A polite fabrication sails through.' },
      { text: 'Switching to a higher quality index model', correct: false, whyRightOrWrong: 'Might reduce fabrication frequency but provides no detection or guarantee. The named control for this failure is groundedness.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'pm-9',
    domain: 'plan-manage',
    scenario:
      'A loan-approval assistant performs noticeably worse for one demographic group. The team had tested overall accuracy and shipped.',
    question: 'Which responsible AI principle was violated, and what practice would have caught it?',
    options: [
      { text: 'Fairness; evaluate performance across population subgroups throughout development', correct: true, whyRightOrWrong: 'Right. Fairness requires checking predictive performance per subgroup, continuously, not just overall accuracy once.' },
      { text: 'Transparency; publish the model architecture', correct: false, whyRightOrWrong: 'Transparency is about users understanding the system\'s purpose and limits. Publishing architecture would not have caught the disparity.' },
      { text: 'Reliability; add retry logic to inference calls', correct: false, whyRightOrWrong: 'Reliability covers predictable, safe operation. Retries fix transient failures, not biased outcomes.' },
      { text: 'Accountability; assign an on-call rotation', correct: false, whyRightOrWrong: 'Accountability matters, but the specific miss was not testing subgroups, which is the fairness practice.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 4',
  },
  {
    id: 'pm-10',
    domain: 'plan-manage',
    scenario:
      'Your team needs to pick between two models for a voice assistant. Users abandon calls if the assistant takes more than a beat to start speaking. Both models have similar quality scores.',
    question: 'Which benchmark metric matters MOST for this decision?',
    options: [
      { text: 'Time to first token (TTFT)', correct: true, whyRightOrWrong: 'Right. TTFT measures how quickly the first token arrives in streaming mode, which is exactly the "starts responding immediately" feel a voice interface needs.' },
      { text: 'Total tokens per second', correct: false, whyRightOrWrong: 'Overall processing capacity matters for sustained output, but the abandonment trigger is the initial pause, not the streaming rate.' },
      { text: 'Latency P99', correct: false, whyRightOrWrong: 'Tail latency of the full response matters less than when speech can begin. A response can stream for ten seconds happily once it has started.' },
      { text: 'Estimated cost', correct: false, whyRightOrWrong: 'Cost is a real constraint but not the one driving call abandonment.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 6',
  },
  {
    id: 'pm-11',
    domain: 'plan-manage',
    scenario:
      'A model card shows: quality index 0.81, HarmBench attack success rate 12%, ToxiGen F1 0.62, WMDP 0.74. You are deploying to a sensitive government environment that must minimize knowledge of dangerous capabilities.',
    question: 'Which number should give you pause?',
    options: [
      { text: 'WMDP 0.74, because higher means more knowledge of biosecurity, cybersecurity, and chemical security topics', correct: true, whyRightOrWrong: 'Right. Weapons of Mass Destruction Proxy (WMDP) is the inverted one: a higher score means MORE dangerous-domain knowledge, which sensitive deployments often want less of.' },
      { text: 'Quality index 0.81, because it is below 1.0', correct: false, whyRightOrWrong: '0.81 is a strong normalized quality score. Nothing alarming.' },
      { text: 'HarmBench 12%, because lower attack success means weak knowledge', correct: false, whyRightOrWrong: 'Backwards. Low attack success rate is good: the model resists manipulation.' },
      { text: 'ToxiGen 0.62, because a high F1 means the model is toxic', correct: false, whyRightOrWrong: 'ToxiGen F1 measures how well the model DETECTS implicit hate speech. Higher is better detection, not more toxicity.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 6',
  },
  {
    id: 'pm-12',
    domain: 'plan-manage',
    scenario:
      'An operations dashboard for your agent fleet must answer three questions: are we about to hit model quota, is grounding quality drifting, and did any safety filter fire today.',
    question: 'Which monitoring concerns does the study guide group these under?',
    options: [
      { text: 'Quota and cost management, model and grounding monitoring, and safety event monitoring', correct: true, whyRightOrWrong: 'Right. The plan-and-manage domain explicitly lists managing quotas and rate limits, monitoring model performance and grounding quality, and monitoring safety events.' },
      { text: 'Only Application Insights traces; the rest is not measurable', correct: false, whyRightOrWrong: 'All three are explicitly measurable concerns in Foundry monitoring; traces are one signal, not the whole picture.' },
      { text: 'Network monitoring, because all three are connectivity issues', correct: false, whyRightOrWrong: 'None of these are network concerns.' },
      { text: 'They only matter during development, not production', correct: false, whyRightOrWrong: 'Drift, quota pressure, and safety events are precisely production concerns.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
  {
    id: 'pm-13',
    domain: 'plan-manage',
    scenario:
      'You need a model that runs on ruggedized tablets in areas with no connectivity, handling routine text classification on-device.',
    question: 'Which model class fits, and why?',
    options: [
      { text: 'A small language model, because SLMs run on lower-end hardware including edge devices', correct: true, whyRightOrWrong: 'Right. The defining SLM advantage beyond cost is running on constrained hardware and edge scenarios, which offline tablets are.' },
      { text: 'A large language model, because classification needs deep reasoning', correct: false, whyRightOrWrong: 'Routine classification does not need frontier reasoning, and an LLM will not run on an offline tablet.' },
      { text: 'A reasoning model, because devices need to show their work', correct: false, whyRightOrWrong: 'Reasoning models target complex math, coding, and strategy, and are the heaviest option, not an edge fit.' },
      { text: 'An embeddings model, because vectors are small', correct: false, whyRightOrWrong: 'Embeddings models produce vectors for search; they do not classify or generate on their own.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 5',
  },
  {
    id: 'pm-14',
    domain: 'plan-manage',
    scenario:
      'A teammate deploys a partner-provided model from the catalog and is surprised by an extra step the Azure OpenAI models never showed.',
    question: 'What was the step?',
    options: [
      { text: 'Reviewing and agreeing to marketplace terms of use', correct: true, whyRightOrWrong: 'Right. Partner and community models carry their own licensing: the portal requires agreeing to marketplace terms before deployment. Models sold directly by Azure skip this.' },
      { text: 'Requesting a quota increase', correct: false, whyRightOrWrong: 'Quota applies to all deployments and is not specific to partner models.' },
      { text: 'Uploading training data', correct: false, whyRightOrWrong: 'Deployment consumes a pre-trained model; no training data is involved.' },
      { text: 'Generating an API key manually', correct: false, whyRightOrWrong: 'Keys and endpoints are produced the same way for all deployments.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 7',
  },
  {
    id: 'pm-15',
    domain: 'plan-manage',
    scenario:
      'Your release process needs Foundry project changes (new model deployments, agent updates) to be version-controlled, reviewed, and repeatable across dev, test, and prod.',
    question: 'What does the study guide expect you to use?',
    options: [
      { text: 'The Foundry SDK integrated into continuous integration / continuous deployment (CI/CD) pipelines', correct: true, whyRightOrWrong: 'Right. The SDK is the programmatic interface for project operations, and the study guide explicitly calls out integrating Foundry projects with CI/CD.' },
      { text: 'Manual portal changes documented in a wiki', correct: false, whyRightOrWrong: 'The portal is for exploring and testing. Manual changes are not repeatable or reviewable in the pipeline sense.' },
      { text: 'Exporting the project as a ZIP archive per release', correct: false, whyRightOrWrong: 'Not a Foundry mechanism, and archives are not pipelines.' },
      { text: 'Screenshots of each configuration screen', correct: false, whyRightOrWrong: 'Documentation theater, not automation.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'pm-16',
    domain: 'plan-manage',
    scenario:
      'You are choosing components for a new agent solution. The team wants common AI tasks (translation, text analysis, content understanding) available to every project on the resource without provisioning separate Azure services for each.',
    question: 'What provides this?',
    options: [
      { text: 'Foundry Tools, the AI service suite hosted in the Foundry resource', correct: true, whyRightOrWrong: 'Right. Foundry Tools live in the resource, so all projects sharing it get text analysis, speech, translation, and content understanding without separate provisioning.' },
      { text: 'A separate Azure AI services account per project', correct: false, whyRightOrWrong: 'That is the pre-Foundry pattern this design specifically eliminates.' },
      { text: 'Installing models from the catalog for each task', correct: false, whyRightOrWrong: 'The catalog provides models; these capabilities are services. Related, not the same.' },
      { text: 'GitHub Copilot extensions', correct: false, whyRightOrWrong: 'Copilot helps developers write code; it is not an application service layer.' },
    ],
    multiSelect: false,
    difficulty: 'exam',
    episodeRef: 'Ep 2',
  },
  {
    id: 'pm-17',
    domain: 'plan-manage',
    scenario:
      'During a postmortem, you find the chatbot was manipulated by text hidden inside a PDF a user uploaded: the document contained instructions that the model followed.',
    question: 'What attack is this, and which control detects it? (Select TWO.)',
    options: [
      { text: 'Indirect prompt injection', correct: true, whyRightOrWrong: 'Right. Instructions smuggled through content the model processes (documents, images, web pages) rather than typed by the attacker directly.' },
      { text: 'Prompt Shields', correct: true, whyRightOrWrong: 'Right. Prompt Shields specifically detect jailbreaks and indirect injection, including embedded instructions in documents.' },
      { text: 'Distributed denial of service', correct: false, whyRightOrWrong: 'Nothing was flooded. This is a content-borne manipulation, not a traffic attack.' },
      { text: 'Azure Firewall', correct: false, whyRightOrWrong: 'Network firewalls inspect packets, not the semantic content of a PDF a model reads.' },
    ],
    multiSelect: true,
    difficulty: 'exam',
    episodeRef: 'Study guide',
  },
];
