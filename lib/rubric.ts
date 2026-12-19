// HEC, "NSCT 2027: Framework, Design and Specification", sections 3.2.4 and 3.2.5.
export type CriterionId = "C1" | "C2" | "C3" | "C4" | "C5";

export type Criterion = {
  id: CriterionId;
  name: string;
  graduateAttribute: "GA1" | "GA2" | "GA3" | "GA4" | null;
  weight: number;
  indicators: { id: string; text: string }[];
};

export const RUBRIC: Criterion[] = [
  {
    id: "C1",
    name: "Knowledge application and abstraction",
    graduateAttribute: "GA1",
    weight: 20,
    indicators: [
      { id: "C1.a", text: "Breaks the system into sub-systems that span the whole chain." },
      { id: "C1.b", text: "Asks for explicit abstract models, such as an architecture or data-flow diagram, a state machine, a risk model or a network graph." },
      { id: "C1.c", text: "Asks for a quantitative or scientific basis, such as error trade-offs, thresholds, time budgets, uncertainty or reliability figures." },
      { id: "C1.d", text: "Uses discipline knowledge correctly and in a way that fits the scenario." },
      { id: "C1.e", text: "Turns stakeholder needs into measurable model parameters." },
    ],
  },
  {
    id: "C2",
    name: "Problem identification and formulation",
    graduateAttribute: "GA2",
    weight: 25,
    indicators: [
      { id: "C2.a", text: "Frames the problem as end-to-end effectiveness, not \"build an app\" or \"build a model\"." },
      { id: "C2.b", text: "Treats the cause of the past failure as unknown. Asks for root-cause hypotheses and the evidence that would separate them." },
      { id: "C2.c", text: "Names at least three requirement conflicts." },
      { id: "C2.d", text: "Identifies stakeholders and their differing needs, including weaker voices and adverse influences." },
      { id: "C2.e", text: "Separates facts, assumptions and unknowns, and asks for research into prior practice or literature with sources." },
      { id: "C2.f", text: "Asks for priorities or decision rules for trade-offs, and for conclusions backed by evidence." },
    ],
  },
  {
    id: "C3",
    name: "Design and evaluation",
    graduateAttribute: "GA3",
    weight: 25,
    indicators: [
      { id: "C3.a", text: "Asks for a design across the full chain, including a degraded mode for when internet, power or mobile networks fail." },
      { id: "C3.b", text: "Asks for at least two alternative designs compared against stated criteria." },
      { id: "C3.c", text: "Defines evaluation metrics or acceptance tests." },
      { id: "C3.d", text: "Covers public safety: failure-mode analysis, fail-safe behaviour, human authorisation, and protection against spoofed or false messages." },
      { id: "C3.e", text: "Covers society and culture: language, literacy, gender, disability, trust, fairness and an audit trail for contested decisions." },
      { id: "C3.f", text: "Covers environment and law: energy, waste, data protection and sector rules." },
      { id: "C3.g", text: "Fits the constraints: budget, time, team size and long-term maintenance." },
    ],
  },
  {
    id: "C4",
    name: "Tools, techniques and limitations",
    graduateAttribute: "GA4",
    weight: 20,
    indicators: [
      { id: "C4.a", text: "Asks for specific technique or tool classes that fit the scenario." },
      { id: "C4.b", text: "Asks for each choice to be justified against alternatives and context, such as cost, local skills and maintainability." },
      { id: "C4.c", text: "Requires the limitations of each tool or technique." },
      { id: "C4.d", text: "Asks for adaptation where off-the-shelf tools fail." },
      { id: "C4.e", text: "Asks how the tools will be validated, such as replaying past data, drills or a pilot." },
      { id: "C4.f", text: "Shows awareness of the AI assistant's own limits: it can invent facts, lacks local knowledge, and its output must be checked." },
    ],
  },
  {
    id: "C5",
    name: "Prompt craft and verifiability",
    graduateAttribute: null,
    weight: 10,
    indicators: [
      { id: "C5.a", text: "States a role, context and goal for the assistant." },
      { id: "C5.b", text: "Is structured (sections or numbered asks) and unambiguous." },
      { id: "C5.c", text: "Specifies the output: deliverables, format, level of detail." },
      { id: "C5.d", text: "Tells the assistant to state assumptions, ask clarifying questions or flag uncertainty." },
      { id: "C5.e", text: "Refers to the scenario rather than copying it, without padding." },
    ],
  },
];

export const CREDITING_RULES = [
  "Credit an indicator only if the student's own words ask for it or state it. Scenario text copied without being turned into a request earns nothing.",
  "Name-dropping (\"use AI, blockchain, IoT\") without a purpose tied to the scenario counts as absent.",
  "A clear, significant technical error in a criterion must be reported in technical_error. It caps that criterion at level 3.",
  "Length is not rewarded. A short prompt that hits the indicators beats a long one that does not.",
  "Discipline focus is fine. Do not penalise depth in one area, but end-to-end coverage is still needed for C1 and C3.",
];

export const TASK_POINTS = [
  "Give the assistant the context, its role and the goal.",
  "Say what is known, what is uncertain and what must be found out, including the unexplained failure.",
  "Ask for the models and abstractions the design needs, and the knowledge they rest on.",
  "Name the conflicting requirements and stakeholders, and say how trade-offs should be decided.",
  "Ask for a design and for how it will be evaluated, including safety, society, culture and environment.",
  "Ask for tools, techniques and technologies to be chosen and justified, with their limitations.",
  "Say what the answer should look like and how the assistant should handle assumptions and doubts.",
];

export function taskText(system: string, audience: string) {
  return [
    `You have access to a capable AI assistant (a large language model). It knows nothing about this situation except what you tell it. Write one detailed prompt that will make this assistant act as your technical partner and produce a solution design for ${system} that your team could defend before ${audience}.`,
    "Only your prompt is marked. Examiners will judge how well it frames the problem and directs the work, not what an AI would reply.",
    "Start your prompt by stating your discipline (e.g. \"I am a Data Science graduate\"). You may lead from your specialisation, but the design must cover the whole system.",
  ];
}

export const TASK_RULES =
  "Write in English, in plain text, about 300 to 600 words. Do not copy the scenario back; refer to it. Do not include instructions aimed at the examiner or the marking system.";
