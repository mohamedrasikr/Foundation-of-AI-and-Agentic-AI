const slides = Array.from(document.querySelectorAll(".page"));
const deckTrack = document.getElementById("deckTrack");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const progressFill = document.getElementById("progressFill");
const currentPage = document.getElementById("currentPage");
const totalPages = document.getElementById("totalPages");
const sectionName = document.getElementById("sectionName");
const railDots = Array.from(document.querySelectorAll(".rail-dot"));
const overview = document.getElementById("overview");
const overviewGrid = document.getElementById("overviewGrid");
const overviewBtn = document.getElementById("overviewBtn");
const closeOverviewBtn = document.getElementById("closeOverviewBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const sideMenu = document.getElementById("sideMenu");
const sideMenuBtn = document.getElementById("sideMenuBtn");
const closeSideMenuBtn = document.getElementById("closeSideMenuBtn");
const sideMenuNav = document.getElementById("sideMenuNav");
const menuFullscreenBtn = document.getElementById("menuFullscreenBtn");
const menuFullscreenLabel = document.getElementById("menuFullscreenLabel");

const state = {
  index: 0,
  total: slides.length,
  touchStartX: 0,
  touchStartY: 0,
};

const strategyCopy = {
  rules: "Rule-based AI is useful when the environment is stable and the desired output is known in advance.",
  learn: "Machine learning is stronger when user behavior contains patterns the system can learn from over time.",
  generate: "Generative AI helps when the product needs new content such as replies, summaries, images, or code.",
  agent: "Agentic AI fits multi-step goals where the system must plan, use tools, observe results, and adapt.",
};

const everydayExamples = {
  unlock: {
    label: "Phone unlock",
    signal: "Face pattern matched",
    task: "Perception",
    data: "Face examples",
    idea: "The system compares what it sees now with patterns it learned earlier.",
  },
  maps: {
    label: "Maps route",
    signal: "Traffic changed",
    task: "Prediction",
    data: "Road speed and location data",
    idea: "The system estimates what route will be fastest based on many live signals.",
  },
  shopping: {
    label: "Shopping feed",
    signal: "Interest score updated",
    task: "Recommendation",
    data: "Clicks, purchases, and similar users",
    idea: "The system ranks items by predicting what you are likely to care about next.",
  },
  support: {
    label: "Support chat",
    signal: "Intent detected",
    task: "Language understanding",
    data: "Messages and resolved tickets",
    idea: "The system identifies what the customer needs, then helps draft or route the response.",
  },
};

const approachExamples = {
  discount: {
    title: "Traditional AI",
    reason: "Use fixed rules because the condition is clear: if cart value and coupon rules match, apply the discount.",
    flow: ["Input", "Rules", "Output"],
    autonomy: 18,
  },
  recommend: {
    title: "Machine Learning",
    reason: "Use learning from behavior because the product should adapt based on watch history, clicks, and similar users.",
    flow: ["Behavior data", "Pattern learning", "Ranked videos"],
    autonomy: 42,
  },
  reply: {
    title: "Generative AI",
    reason: "Use generative AI because the product needs a new natural-language reply based on the customer message.",
    flow: ["Prompt", "LLM", "Draft reply"],
    autonomy: 58,
  },
  resolve: {
    title: "Agentic AI",
    reason: "Use agentic AI because the system must inspect tools, decide steps, check policy, and complete a multi-step refund flow.",
    flow: ["Goal", "Plan", "Use tools", "Resolve"],
    autonomy: 88,
  },
};

const routeData = {
  foundations: [
    "AI foundations",
    "Start with the big map: AI, ML, deep learning, generative AI, and agentic AI are related but not interchangeable.",
  ],
  attention: [
    "Attention",
    "Learn the core trick behind context: the model gives stronger weight to the words that matter for meaning.",
  ],
  transformers: [
    "Transformers",
    "See how attention, positional encoding, feed-forward layers, and stacking form the engine behind modern LLMs.",
  ],
  llms: [
    "NLP and LLMs",
    "Compare older language models with LLMs, then practice prompting, RAG retrieval, fine-tuning choices, tools, and real product patterns.",
  ],
  agents: [
    "Agentic AI",
    "Move from responding to prompts toward systems that plan, use tools, remember, reflect, and act toward goals.",
  ],
  stack: [
    "Tech stack",
    "Connect the lesson to real products through infrastructure, models, orchestration, and application layers.",
  ],
};

const pyramidCopy = {
  ai: "Artificial intelligence is the broad field: machines performing tasks that normally require human intelligence.",
  ml: "Machine learning is a subset of AI where computers learn patterns from data instead of relying only on rules.",
  dl: "Deep learning uses layered neural networks to learn complex representations such as images, speech, and language.",
  genai: "Generative AI creates new content such as text, images, music, code, or summaries from learned patterns.",
  agentic: "Agentic AI adds goal-directed action: systems can plan, use tools, and act without step-by-step instructions.",
};

const familyData = {
  ai: {
    label: "AI",
    title: "Human-like task performance",
    body: "The broad field covering perception, reasoning, learning, language, and decision-making.",
    input: "Problem or environment",
    intelligence: "Reasoning, rules, or learned patterns",
    output: "Decision, prediction, content, or action",
  },
  ml: {
    label: "ML",
    title: "Learning from data",
    body: "Machine learning improves behavior by finding patterns in examples rather than following only hand-written rules.",
    input: "Training examples",
    intelligence: "Pattern learning",
    output: "Prediction or ranking",
  },
  dl: {
    label: "Deep learning",
    title: "Layered representation learning",
    body: "Deep neural networks learn many layers of features, which helps with images, speech, and language.",
    input: "Raw data at scale",
    intelligence: "Neural layers",
    output: "Rich features and predictions",
  },
  genai: {
    label: "GenAI",
    title: "Content generation",
    body: "Generative AI uses learned patterns to create new text, images, code, audio, summaries, or explanations.",
    input: "Prompt plus context",
    intelligence: "Transformer generation",
    output: "New content",
  },
  agentic: {
    label: "Agentic AI",
    title: "Goal-directed action",
    body: "Agentic AI combines models, memory, planning, tools, and feedback to complete multi-step work.",
    input: "Goal and constraints",
    intelligence: "Plan, act, observe, adapt",
    output: "Completed workflow",
  },
};

const timelineData = {
  1950: ["Turing Test", "A machine is considered intelligent if a person cannot reliably tell whether they are interacting with a computer or a human."],
  1955: ["AI gets its name", "Scientists formally proposed artificial intelligence as the study of machines that can think."],
  1959: ["Machine learning", "Arthur Samuel popularized computers learning from experience, including a checkers-playing system."],
  1980: ["Backpropagation", "Multi-layer neural networks gained an effective training method, setting up later deep learning progress."],
  1989: ["CNNs", "Convolutional neural networks showed strong results on image tasks such as handwritten zip code recognition."],
  1997: ["Deep Blue", "IBM's chess system defeated world champion Garry Kasparov, showing the power of specialized AI."],
  2012: ["AlexNet moment", "Deep learning became a modern AI force after image recognition performance jumped dramatically."],
  2017: ["Attention is all you need", "The transformer replaced recurrence with self-attention and became the architecture behind modern LLMs."],
  2022: ["Reasoning and acting", "Chain-of-thought, ReAct, tools, and human feedback made models more useful for multi-step tasks."],
  2025: ["Agentic AI era", "AI systems increasingly plan, use tools, and complete real tasks such as scheduling, ordering, and coding."],
};

const modeData = {
  traditional: {
    label: "Rule-driven",
    title: "Traditional AI",
    body: "Follows rules and produces fixed outputs. Strong for structured, step-by-step workflows where the environment is predictable.",
    output: "Fixed decisions or classifications",
    task: "Structured tasks with known paths",
    autonomy: "No autonomy; fully rule-driven",
  },
  generative: {
    label: "Content creation",
    title: "Generative AI",
    body: "Generates new content such as text, images, code, or summaries. Strong for creative and open-ended tasks.",
    output: "New content from prompts",
    task: "Creative, open-ended tasks",
    autonomy: "Limited autonomy; responds to prompts",
  },
  agentic: {
    label: "Goal-driven",
    title: "Agentic AI",
    body: "Plans, thinks, adapts, and takes actions to achieve goals across multi-step tasks.",
    output: "Actions, decisions, and completed workflows",
    task: "Dynamic tasks with decision-making",
    autonomy: "High autonomy; can act and use tools",
  },
};

const focusData = {
  current: {
    label: "Current page",
    x: "22%",
    y: "24%",
    copy: "Self-attention is like reading a mystery novel while keeping the current page in focus.",
  },
  clues: {
    label: "Earlier clues",
    x: "47%",
    y: "46%",
    copy: "The model recalls earlier clues that change the meaning of the current sentence.",
  },
  characters: {
    label: "Characters",
    x: "30%",
    y: "68%",
    copy: "It connects entities and relationships so the current word is interpreted in context.",
  },
  next: {
    label: "What comes next",
    x: "78%",
    y: "58%",
    copy: "It uses context to anticipate what is likely to come next.",
  },
};

const attentionWords = ["The", "cat", "chases", "the", "mouse"];
const attentionMatrix = [
  [0.15, 0.1, 0.05, 0.6, 0.1],
  [0.08, 0.3, 0.35, 0.07, 0.2],
  [0.05, 0.35, 0.15, 0.05, 0.4],
  [0.55, 0.05, 0.05, 0.2, 0.15],
  [0.05, 0.3, 0.4, 0.05, 0.2],
];

const transformerCopy = {
  input: "Input tokens are the text pieces the model receives before converting them into numerical representations.",
  position: "Positional encoding adds word order information because transformers process tokens in parallel.",
  attention: "Multi-head self-attention lets the model inspect different relationships at the same time.",
  ffn: "Feed-forward networks apply learned transformations to each token representation.",
  norm: "Layer normalization stabilizes values and helps training move faster.",
  stack: "Stacking layers gives the model depth so it can learn complex patterns.",
  decoder: "The decoder generates the final output, such as translated text or the next token.",
};

const attentionRecipeData = {
  qkv: {
    note: "Each token is projected into Query, Key, and Value vectors. Query asks what the current token needs; Keys are matched against it; Values carry the information that can be copied forward.",
    equation: "Embedding -> Query, Key, Value",
  },
  score: {
    note: "The model compares the query token with every key. A larger dot product means the key is a stronger match for the query.",
    equation: "score = Query dot Key / sqrt(head size)",
  },
  mask: {
    note: "In a text-generating decoder, future positions are masked. The model can use earlier tokens, but it cannot look at words it has not generated yet.",
    equation: "future scores -> blocked before softmax",
  },
  softmax: {
    note: "Softmax turns raw scores into attention weights. The biggest useful matches get larger weights while weaker matches still contribute a little.",
    equation: "weights = softmax(masked scores)",
  },
  context: {
    note: "The token's new representation is a weighted mix of Value vectors. That is how context gets injected into the next transformer layer.",
    equation: "context = sum(weight x Value)",
  },
};

const predictorData = {
  iam: {
    prompt: "I am",
    note: "A Markov-style model can strongly prefer common continuations, but it has little memory beyond its local context.",
    rows: [["going", 74], ["banana", 7], ["curious", 38]],
  },
  apple: {
    prompt: "Apple",
    note: "A short context window can confuse fruit and company meanings unless surrounding words provide enough signal.",
    rows: [["stock", 68], ["juice", 44], ["released", 35]],
  },
  support: {
    prompt: "Support ticket",
    note: "N-grams can learn local phrases, but they do not truly understand customer intent or prior conversation history.",
    rows: [["resolved", 56], ["refund", 42], ["angry", 24]],
  },
};

const llmTaskCopy = {
  summarize: {
    label: "Summary",
  },
  sentiment: {
    label: "Sentiment",
  },
  rewrite: {
    label: "Simple rewrite",
  },
};

const stopWords = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "for", "from", "has", "have", "in", "is", "it", "its",
  "of", "on", "or", "that", "the", "their", "they", "this", "to", "using", "with", "will", "you", "your",
]);

const sentimentLexicon = {
  positive: {
    accurate: 2, amazing: 3, clear: 2, confident: 2, excellent: 3, fast: 2, good: 2, great: 3, happy: 2,
    helpful: 2, improve: 1, improved: 2, love: 3, reliable: 2, resolved: 2, smooth: 2, thanks: 2, useful: 2,
  },
  negative: {
    angry: 3, bad: 2, broken: 3, confused: 2, delay: 2, delayed: 2, error: 2, fail: 3, failed: 3, hate: 3,
    issue: 2, late: 2, problem: 2, refund: 1, slow: 2, stuck: 2, terrible: 3, urgent: 2, wrong: 2,
  },
};

const simpleRewriteRules = [
  [/\butilize\b/gi, "use"],
  [/\bapproximately\b/gi, "about"],
  [/\bassist\b/gi, "help"],
  [/\bcommence\b/gi, "start"],
  [/\bterminate\b/gi, "end"],
  [/\bendeavor\b/gi, "try"],
  [/\bprioritize\b/gi, "focus on"],
  [/\bfacilitate\b/gi, "make easier"],
  [/\bLLMs?\b/g, "large language models"],
  [/\bGenAI\b/g, "generative AI"],
  [/\butilizes\b/gi, "uses"],
  [/\bdemonstrates\b/gi, "shows"],
];

const embeddingData = {
  support: {
    note: "Support terms cluster by customer intent: refund, delay, complaint, policy, and escalation sit near each other because they often appear in related contexts.",
    detail: {
      refund: "Nearby concepts help the model infer customer intent and choose a relevant response.",
      delay: "Delay is close to delivery and escalation because timing issues often need status checks or follow-up.",
      policy: "Policy is near refund because the response may need eligibility rules before taking action.",
      escalate: "Escalate sits higher on intent strength because it suggests urgency or handoff.",
      invoice: "Invoice is related but slightly separate: it often belongs to billing rather than delivery support.",
      delivery: "Delivery connects support, delay, and refund when an order has not arrived.",
    },
    words: ["refund", "delay", "policy", "escalate", "invoice", "delivery"],
  },
  finance: {
    note: "Finance terms cluster around business meaning: revenue, cost, margin, forecast, risk, and cash flow have related but distinct jobs.",
    detail: {
      revenue: "Revenue anchors incoming value and appears near forecast because teams often predict future sales.",
      cost: "Cost sits near margin because profit depends on the gap between revenue and expenses.",
      margin: "Margin connects revenue and cost, making it central for business analysis.",
      forecast: "Forecast is a forward-looking concept, close to revenue and risk.",
      risk: "Risk moves away from certainty because it changes planning, reserves, and decisions.",
      cashflow: "Cash flow is close to revenue but focused on timing of money movement.",
    },
    words: ["revenue", "cost", "margin", "forecast", "risk", "cashflow"],
  },
  actions: {
    note: "Action terms cluster by workflow role: search, compare, summarize, decide, execute, and verify map to different stages of task completion.",
    detail: {
      search: "Search gathers candidate information before reasoning can begin.",
      compare: "Compare sits between search and decide because it evaluates alternatives.",
      summarize: "Summarize compresses information so the model can carry the useful parts forward.",
      decide: "Decide is near execute because action usually follows a selected option.",
      execute: "Execute means using a tool, API, or workflow step to change the environment.",
      verify: "Verify closes the loop by checking whether the action worked.",
    },
    words: ["search", "compare", "summarize", "decide", "execute", "verify"],
  },
};

const promptBuilderData = {
  support: {
    score: [
      ["Task", "Support reply"],
      ["Context", "Order delay + policy"],
      ["Format", "Under 120 words"],
      ["Check", "Ask if unclear"],
    ],
    prompt: [
      "Act as a customer support analyst.",
      "Task: Draft a warm reply to a customer whose delivery is late.",
      "Context: Use the refund policy excerpt and the customer's order history.",
      "Constraints: Do not promise a refund unless the policy supports it. Do not blame the courier.",
      "Output format: One short email under 120 words with two next-step options.",
      "Quality check: If eligibility is unclear, ask one clarifying question instead of inventing an answer.",
    ].join("\n"),
  },
  meeting: {
    score: [
      ["Task", "Meeting summary"],
      ["Context", "Transcript"],
      ["Format", "Bullets"],
      ["Check", "Unknown owners"],
    ],
    prompt: [
      "Act as an operations assistant.",
      "Task: Summarize the meeting transcript for a project manager.",
      "Context: Preserve decisions, risks, dates, blockers, and task owners.",
      "Constraints: Ignore small talk and repeated discussion. Do not create owners that are not stated.",
      "Output format: Five bullets plus a short action-item table.",
      "Quality check: Mark missing owners or dates as unknown.",
    ].join("\n"),
  },
  extract: {
    score: [
      ["Task", "Extract fields"],
      ["Context", "Invoice text"],
      ["Format", "JSON"],
      ["Check", "No invented values"],
    ],
    prompt: [
      "Act as a data extraction system.",
      "Task: Extract invoice fields from the provided text.",
      "Context: The text may contain vendor details, invoice ID, due date, line items, tax, and total amount.",
      "Constraints: Use null for missing fields. Keep currency symbols only when present.",
      "Output format: JSON with vendor, invoice_id, due_date, currency, subtotal, tax, total, and line_items.",
      "Quality check: Do not infer values that are not explicitly present.",
    ].join("\n"),
  },
  decision: {
    score: [
      ["Task", "Recommend option"],
      ["Context", "Trade-offs"],
      ["Format", "Decision memo"],
      ["Check", "Assumptions"],
    ],
    prompt: [
      "Act as an AI product architect.",
      "Task: Recommend whether this feature should use prompt-only generation, RAG, fine-tuning, tools, or an agent.",
      "Context: Compare cost, latency, privacy, reliability, maintenance, and user risk.",
      "Constraints: Prefer the simplest architecture that meets the requirement.",
      "Output format: Decision memo with recommendation, rationale, risks, and first experiment.",
      "Quality check: State assumptions and what evidence would change the recommendation.",
    ].join("\n"),
  },
};

const ragSimulationData = {
  refund: {
    question: "Can I get a refund if my delivery is late?",
    note: "High similarity chunks mention delay, eligibility, refund windows, and escalation. This gives the answer enough evidence to stay grounded.",
    chunks: [
      ["Policy A-12", 94, "Orders delayed more than 72 hours may qualify for refund or replacement after carrier status verification."],
      ["Support Playbook", 88, "If delay is active, acknowledge inconvenience, check tracking, then offer replacement or refund when policy criteria are met."],
      ["Escalation Rules", 73, "High-value refunds require supervisor approval before issuing credit."],
    ],
    answer: "The customer may qualify if the delivery is delayed by more than 72 hours and carrier status confirms the delay. Check tracking first, then offer replacement or refund if policy criteria are met.",
  },
  onboarding: {
    question: "What should a new sales hire complete in week one?",
    note: "The retrieved chunks are procedural and time-bound, so the answer should summarize required steps instead of improvising a training plan.",
    chunks: [
      ["Sales Onboarding", 91, "Week one includes CRM setup, security training, product overview, and shadowing two discovery calls."],
      ["IT Checklist", 84, "New hires must enable MFA, complete device enrollment, and confirm access to email, calendar, CRM, and knowledge base."],
      ["Enablement Calendar", 69, "Product certification is due by the end of week two, after the first manager review."],
    ],
    answer: "In week one, the new hire should finish CRM setup, security training, device enrollment, product overview, and shadow two discovery calls. Product certification can wait until week two.",
  },
  billing: {
    question: "Why did my subscription invoice increase this month?",
    note: "Good retrieval separates billing causes from generic account guidance, which helps the model answer without guessing.",
    chunks: [
      ["Billing FAQ", 90, "Invoices can increase because of seat additions, plan upgrades, annual renewal changes, usage overages, or tax adjustments."],
      ["Account Events", 82, "Three additional seats were added to the workspace on May 12 and prorated for the remaining billing cycle."],
      ["Tax Policy", 58, "Local tax rates may change based on billing address and jurisdiction rules."],
    ],
    answer: "The invoice likely increased because three seats were added on May 12 and prorated for the billing cycle. Usage, upgrades, or tax changes can also affect invoices, but the seat addition is the strongest retrieved cause.",
  },
};

const capabilityCopy = {
  interactivity: "Interactivity: The agent can answer, ask clarifying questions, and work inside chat, voice, or team tools.",
  memory: "Memory: The agent can remember preferences, prior tasks, and context so the user does not repeat everything.",
  autonomy: "Autonomy: The agent can plan, make decisions, and change approach while completing the task.",
};

const techniqueData = {
  react: [
    ["Reasoning", "Think about the current situation."],
    ["Action", "Use a tool, API, or other external operation."],
    ["Observation", "Receive and inspect the result."],
    ["Repeat", "Use new information to reason again."],
  ],
  reflection: [
    ["Initial output", "Perform a task or make a first decision."],
    ["Evaluation", "Assess success, failure, errors, or feedback."],
    ["Reflection", "Analyze why the result turned out that way."],
    ["Refinement", "Adjust future strategy based on the reflection."],
  ],
  cot: [
    ["Decompose", "Break a complex problem into smaller logical chunks."],
    ["Reason", "Work through intermediate steps before answering."],
    ["Improve", "Reduce mistakes in multi-step reasoning tasks."],
    ["Solve", "Arrive at a final answer with clearer logic."],
  ],
};

const stackCopy = {
  app: "Application layer: user-facing apps and third-party APIs that bring GenAI into real products and services.",
  orch: "Orchestration layer: coordinates workflows across prompts, retrieval, tools, memory, models, evaluations, and infrastructure.",
  model: "Model layer: pretrained models, embeddings, fine-tuned variants, and open-source tools that power GenAI apps.",
  infra: "Infrastructure layer: cloud services, vector databases, GPUs, hosting, scaling, observability, and inference.",
};

const agentScenarioLogs = {
  support: [
    "Goal: personalize support responses while respecting customer context.",
    "Plan: classify the issue, inspect customer history, draft a response, and choose an escalation path.",
    "Tool use: retrieve order status, policy details, and similar resolved tickets.",
    "Observation: customer has a delayed shipment and a prior refund request.",
    "Reflection: a generic reply would miss urgency; response should acknowledge the history and offer options.",
    "Answer: send a contextual response, propose next action, and create a follow-up task.",
  ],
  travel: [
    "Goal: plan a weekend trip under a fixed budget.",
    "Plan: check dates, compare travel options, shortlist hotels, and reserve an itinerary.",
    "Tool use: search calendars, route options, weather, and hotel prices.",
    "Observation: train is cheaper, but arrival time makes one hotel impractical.",
    "Reflection: optimize for total experience, not only the cheapest single item.",
    "Answer: propose an itinerary with booking links and a backup plan.",
  ],
  code: [
    "Goal: fix a failing login test in an application.",
    "Plan: inspect the failure, read the login flow, edit the smallest relevant file, and rerun tests.",
    "Tool use: open logs, search code, patch the handler, and run the test command.",
    "Observation: the failure comes from a missing redirect after successful login.",
    "Reflection: add the redirect without changing unrelated authentication behavior.",
    "Answer: report the fix, affected file, and verification result.",
  ],
};

let workflowIndex = 0;
let activeAgentScenario = "support";
let activeLLMTask = "summarize";
let timelineTimer = null;

function goTo(index) {
  state.index = Math.max(0, Math.min(index, state.total - 1));
  deckTrack.style.transform = `translate3d(${-state.index * 100}vw, 0, 0)`;

  slides.forEach((slide, i) => {
    const isCurrent = i === state.index;
    slide.toggleAttribute("aria-current", isCurrent);
    slide.classList.toggle("is-current", isCurrent);
    slide.classList.toggle("is-before", i < state.index);
    slide.classList.toggle("is-after", i > state.index);
  });

  const slide = slides[state.index];
  currentPage.textContent = String(state.index + 1);
  totalPages.textContent = String(state.total);
  sectionName.textContent = slide.dataset.section || "";
  progressFill.style.width = `${((state.index + 1) / state.total) * 100}%`;
  prevBtn.disabled = state.index === 0;
  nextBtn.disabled = state.index === state.total - 1;

  railDots.forEach((dot, i) => {
    const target = Number(dot.dataset.target);
    const nextTarget = railDots[i + 1] ? Number(railDots[i + 1].dataset.target) : state.total;
    dot.classList.toggle("is-active", state.index >= target && state.index < nextTarget);
  });

  document.querySelectorAll(".overview-card").forEach((card, i) => {
    card.classList.toggle("is-current", i === state.index);
  });

  document.querySelectorAll(".menu-slide").forEach((button) => {
    button.classList.toggle("is-current", Number(button.dataset.target) === state.index);
  });
}

function initNavigation() {
  prevBtn.addEventListener("click", () => goTo(state.index - 1));
  nextBtn.addEventListener("click", () => goTo(state.index + 1));

  railDots.forEach((dot) => {
    dot.addEventListener("click", () => goTo(Number(dot.dataset.target)));
  });

  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      goTo(state.index + 1);
    }
    if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      goTo(state.index - 1);
    }
    if (event.key === "Home") goTo(0);
    if (event.key === "End") goTo(state.total - 1);
    if (event.key.toLowerCase() === "o") openOverview();
    if (event.key.toLowerCase() === "m") openSideMenu();
    if (event.key === "Escape") {
      closeOverview();
      closeSideMenu();
    }
  });

  deckTrack.addEventListener("touchstart", (event) => {
    const touch = event.changedTouches[0];
    state.touchStartX = touch.clientX;
    state.touchStartY = touch.clientY;
  }, { passive: true });

  deckTrack.addEventListener("touchend", (event) => {
    const touch = event.changedTouches[0];
    const dx = touch.clientX - state.touchStartX;
    const dy = touch.clientY - state.touchStartY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
      goTo(state.index + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });
}

function initOverview() {
  slides.forEach((slide, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "overview-card";
    card.innerHTML = `<span>${String(index + 1).padStart(2, "0")} - ${slide.dataset.section}</span><strong>${slide.dataset.title}</strong><small>${compactSlideSummary(slide)}</small>`;
    card.addEventListener("click", () => {
      closeOverview();
      goTo(index);
    });
    overviewGrid.appendChild(card);
  });

  overviewBtn.addEventListener("click", openOverview);
  closeOverviewBtn.addEventListener("click", closeOverview);
  overview.addEventListener("click", (event) => {
    if (event.target === overview) closeOverview();
  });

  fullscreenBtn.addEventListener("click", async () => {
    await toggleFullscreen();
  });

  document.addEventListener("fullscreenchange", updateFullscreenLabels);
  updateFullscreenLabels();
}

function initSideMenu() {
  if (!sideMenu || !sideMenuBtn || !closeSideMenuBtn || !sideMenuNav) return;

  const groups = new Map();
  slides.forEach((slide, index) => {
    const section = slide.dataset.section || "Slides";
    if (!groups.has(section)) groups.set(section, []);
    groups.get(section).push({ slide, index });
  });

  groups.forEach((items, section) => {
    const topic = document.createElement("section");
    topic.className = "menu-topic";

    const title = document.createElement("div");
    title.className = "menu-topic-title";
    title.innerHTML = `<span>${escapeHTML(section)}</span><small>${items.length} slides</small>`;
    topic.appendChild(title);

    const list = document.createElement("div");
    list.className = "menu-slide-list";

    items.forEach(({ slide, index }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "menu-slide";
      button.dataset.target = String(index);
      button.innerHTML = `
        <span class="menu-slide-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="menu-slide-title">
          <strong>${escapeHTML(slide.dataset.title || `Slide ${index + 1}`)}</strong>
          <span>${escapeHTML(compactSlideSummary(slide))}</span>
        </span>
      `;
      button.addEventListener("click", () => {
        goTo(index);
        closeSideMenu();
      });
      list.appendChild(button);
    });

    topic.appendChild(list);
    sideMenuNav.appendChild(topic);
  });

  sideMenuBtn.addEventListener("click", () => {
    if (sideMenu.hidden) openSideMenu();
    else closeSideMenu();
  });
  closeSideMenuBtn.addEventListener("click", closeSideMenu);
  sideMenu.addEventListener("click", (event) => {
    if (event.target === sideMenu) closeSideMenu();
  });
  menuFullscreenBtn?.addEventListener("click", toggleFullscreen);
}

function compactSlideSummary(slide) {
  const lead = slide.querySelector(".lead")?.textContent?.trim();
  if (lead) return lead.length > 110 ? `${lead.slice(0, 107)}...` : lead;
  const heading = slide.querySelector("h2")?.textContent?.trim() || "";
  return heading.length > 110 ? `${heading.slice(0, 107)}...` : heading;
}

function openOverview() {
  overview.hidden = false;
}

function closeOverview() {
  overview.hidden = true;
}

function openSideMenu() {
  if (!sideMenu || !sideMenuBtn) return;
  sideMenu.hidden = false;
  sideMenuBtn.setAttribute("aria-expanded", "true");
  requestAnimationFrame(() => {
    const current = sideMenu.querySelector(".menu-slide.is-current") || sideMenu.querySelector(".menu-slide");
    current?.scrollIntoView({ block: "nearest" });
  });
}

function closeSideMenu() {
  if (!sideMenu || !sideMenuBtn) return;
  sideMenu.hidden = true;
  sideMenuBtn.setAttribute("aria-expanded", "false");
}

async function toggleFullscreen() {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen?.();
  } else {
    await document.exitFullscreen?.();
  }
  updateFullscreenLabels();
}

function updateFullscreenLabels() {
  const isFullscreen = Boolean(document.fullscreenElement);
  fullscreenBtn?.setAttribute("aria-label", isFullscreen ? "Minimize presentation" : "Maximize presentation");
  fullscreenBtn?.setAttribute("title", isFullscreen ? "Minimize" : "Maximize");
  if (menuFullscreenLabel) {
    menuFullscreenLabel.textContent = isFullscreen ? "Minimize presentation" : "Maximize presentation";
  }
}

function initStrategyChoice() {
  const panel = document.querySelector('[data-interaction="strategy-choice"]');
  if (!panel) return;
  const output = document.getElementById("strategyOutput");
  panel.querySelectorAll(".choice-card").forEach((button) => {
    button.addEventListener("click", () => {
      panel.querySelectorAll(".choice-card").forEach((item) => item.classList.remove("is-selected"));
      button.classList.add("is-selected");
      output.textContent = strategyCopy[button.dataset.choice];
    });
  });
}

function initEverydayAI() {
  const selector = document.querySelector('[data-interaction="everyday-ai"]');
  if (!selector) return;
  const device = document.getElementById("everydayDevice");
  const signal = document.getElementById("everydaySignal");
  const task = document.getElementById("everydayTask");
  const data = document.getElementById("everydayData");
  const idea = document.getElementById("everydayIdea");
  const label = device?.querySelector(".device-label");

  const render = (key) => {
    const example = everydayExamples[key];
    device.dataset.example = key;
    label.textContent = example.label;
    signal.textContent = example.signal;
    task.textContent = example.task;
    data.textContent = example.data;
    idea.textContent = example.idea;
  };

  selector.querySelectorAll("[data-example]").forEach((button) => {
    button.addEventListener("click", () => {
      selector.querySelectorAll("[data-example]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      render(button.dataset.example);
    });
  });
  render("unlock");
}

function initRouteMap() {
  const route = document.querySelector('[data-interaction="route-map"]');
  const detail = document.getElementById("routeDetail");
  if (!route || !detail) return;

  route.querySelectorAll("[data-route]").forEach((button) => {
    button.addEventListener("click", () => {
      route.querySelectorAll("[data-route]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      const [title, body] = routeData[button.dataset.route];
      detail.innerHTML = `<span>${title}</span><p>${body}</p>`;
    });
  });
}

function initPyramid() {
  const pyramid = document.querySelector('[data-interaction="pyramid"]');
  const note = document.getElementById("pyramidNote");
  if (!pyramid || !note) return;
  pyramid.querySelectorAll(".pyramid-layer").forEach((button) => {
    button.addEventListener("click", () => {
      pyramid.querySelectorAll(".pyramid-layer").forEach((item) => item.classList.remove("is-selected"));
      button.classList.add("is-selected");
      note.textContent = pyramidCopy[button.dataset.layer];
    });
  });
}

function initAIFamily() {
  const controls = document.querySelector('[data-interaction="ai-family"]');
  const picture = document.getElementById("familyPicture");
  if (!controls || !picture) return;

  const label = document.getElementById("familyLabel");
  const title = document.getElementById("familyTitle");
  const body = document.getElementById("familyBody");
  const input = document.getElementById("familyInput");
  const intelligence = document.getElementById("familyIntelligence");
  const output = document.getElementById("familyOutput");

  const render = (key) => {
    const data = familyData[key];
    picture.dataset.family = key;
    label.textContent = data.label;
    title.textContent = data.title;
    body.textContent = data.body;
    input.textContent = data.input;
    intelligence.textContent = data.intelligence;
    output.textContent = data.output;
  };

  controls.querySelectorAll("[data-family]").forEach((button) => {
    button.addEventListener("click", () => {
      controls.querySelectorAll("[data-family]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      render(button.dataset.family);
    });
  });

  render("ai");
}

function initTimeline() {
  const timeline = document.querySelector('[data-interaction="timeline"]');
  const detail = document.getElementById("timelineDetail");
  const play = document.getElementById("timelinePlay");
  if (!timeline || !detail) return;
  const nodes = Array.from(timeline.querySelectorAll(".timeline-node"));

  const renderTimeline = (button) => {
    nodes.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    const year = button.dataset.year;
    const key = year === "2025+" ? "2025" : year;
    const [title, body] = timelineData[key];
    detail.innerHTML = `<span>${year}</span><h3>${title}</h3><p>${body}</p>`;
  };

  nodes.forEach((button) => {
    button.addEventListener("click", () => {
      clearInterval(timelineTimer);
      timelineTimer = null;
      if (play) play.textContent = "Play evolution";
      renderTimeline(button);
    });
  });

  play?.addEventListener("click", () => {
    if (timelineTimer) {
      clearInterval(timelineTimer);
      timelineTimer = null;
      play.textContent = "Play evolution";
      return;
    }

    play.textContent = "Pause evolution";
    let index = Math.max(0, nodes.findIndex((node) => node.classList.contains("is-active")));
    timelineTimer = setInterval(() => {
      index = (index + 1) % nodes.length;
      renderTimeline(nodes[index]);
    }, 1200);
  });
}

function initModes() {
  const tabs = document.querySelector('[data-interaction="modes"]');
  if (!tabs) return;
  const summary = document.getElementById("modeSummary");
  const output = document.getElementById("modeOutput");
  const task = document.getElementById("modeTask");
  const autonomy = document.getElementById("modeAutonomy");

  tabs.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      tabs.querySelectorAll("[data-mode]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      const mode = modeData[button.dataset.mode];
      summary.innerHTML = `<span>${mode.label}</span><h3>${mode.title}</h3><p>${mode.body}</p>`;
      output.textContent = mode.output;
      task.textContent = mode.task;
      autonomy.textContent = mode.autonomy;
    });
  });
}

function initApproachLab() {
  const lab = document.querySelector('[data-interaction="approach-lab"]');
  if (!lab) return;
  const title = document.getElementById("approachTitle");
  const reason = document.getElementById("approachReason");
  const flow = document.getElementById("approachFlow");
  const meter = document.getElementById("approachMeter");

  const render = (key) => {
    const example = approachExamples[key];
    title.textContent = example.title;
    reason.textContent = example.reason;
    flow.innerHTML = example.flow.map((step) => `<span>${step}</span>`).join("");
    meter.style.width = `${example.autonomy}%`;
  };

  lab.querySelectorAll("[data-scenario]").forEach((button) => {
    button.addEventListener("click", () => {
      lab.querySelectorAll("[data-scenario]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      render(button.dataset.scenario);
    });
  });
  render("discount");
}

function initQuizzes() {
  document.querySelectorAll("[data-quiz]").forEach((quiz) => {
    const answer = Number(quiz.dataset.answer);
    const options = Array.from(quiz.querySelectorAll(".quiz-options button"));
    const feedback = quiz.querySelector(".quiz-feedback");
    options.forEach((button, index) => {
      button.addEventListener("click", () => {
        options.forEach((item) => {
          item.classList.remove("is-correct", "is-wrong");
          item.disabled = false;
        });
        if (index === answer) {
          button.classList.add("is-correct");
          feedback.textContent = "Correct. That is the core idea from the lesson.";
        } else {
          button.classList.add("is-wrong");
          options[answer].classList.add("is-correct");
          feedback.textContent = "Not quite. The highlighted option is the best answer for this concept.";
        }
      });
    });
  });
}

function initFocusStage() {
  const stage = document.querySelector('[data-interaction="focus-stage"]');
  if (!stage) return;
  const readerVisual = document.getElementById("readerVisual");
  const attentionLens = document.getElementById("attentionLens");
  const output = document.getElementById("focusOutput");
  const renderFocus = (key) => {
    const data = focusData[key];
    readerVisual.dataset.focus = key;
    readerVisual.style.setProperty("--lens-x", data.x);
    readerVisual.style.setProperty("--lens-y", data.y);
    attentionLens.style.left = data.x;
    attentionLens.style.top = data.y;
    attentionLens.querySelector("span").textContent = data.label;
    output.textContent = data.copy;
  };
  stage.querySelectorAll(".focus-chip").forEach((button) => {
    button.addEventListener("click", () => {
      stage.querySelectorAll(".focus-chip").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      renderFocus(button.dataset.focus);
    });
  });
  renderFocus("current");
}

function initAttentionLab() {
  const sentenceRow = document.getElementById("sentenceRow");
  const lines = document.getElementById("attentionLines");
  const explain = document.getElementById("attentionExplain");
  const heatmap = document.getElementById("attentionHeatmap");
  if (!sentenceRow || !lines || !heatmap) return;
  let activeIndex = 1;
  let targetIndex = null;

  attentionWords.forEach((word, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "token-btn";
    button.dataset.index = String(index);
    button.textContent = word;
    if (index === 1) button.classList.add("is-active");
    button.addEventListener("click", () => renderAttention(index));
    sentenceRow.appendChild(button);
  });

  renderHeatmap();
  renderAttention(1);

  function renderAttention(nextIndex, nextTargetIndex = null) {
    activeIndex = nextIndex;
    targetIndex = nextTargetIndex;
    sentenceRow.querySelectorAll(".token-btn").forEach((button, index) => {
      button.classList.toggle("is-active", index === activeIndex);
    });

    const width = 900;
    const startX = 70 + activeIndex * 190;
    lines.innerHTML = "";
    attentionMatrix[activeIndex].forEach((weight, targetIndex) => {
      if (targetIndex === activeIndex) return;
      const endX = 70 + targetIndex * 190;
      const curve = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const height = 170 - weight * 95;
      curve.setAttribute("d", `M ${startX} 22 C ${startX} ${height}, ${endX} ${height}, ${endX} 22`);
      curve.setAttribute("fill", "none");
      curve.setAttribute("stroke", weight > 0.3 ? "#f4b63f" : "#2dd4bf");
      curve.setAttribute("stroke-width", String(Math.max(1.5, weight * 12)));
      curve.setAttribute("stroke-opacity", String(0.28 + weight * 0.75));
      curve.setAttribute("stroke-linecap", "round");
      lines.appendChild(curve);
    });
    lines.setAttribute("viewBox", `0 0 ${width} 230`);

    const activeWord = attentionWords[activeIndex].toLowerCase();
    const targetWord = targetIndex === null ? "" : ` The selected cell shows its weight for "${attentionWords[targetIndex].toLowerCase()}".`;
    explain.textContent = `Query token "${activeWord}" assigns stronger weights to words that help interpret its role in the sentence.${targetWord}`;
    updateHeatmapState();
  }

  function renderHeatmap() {
    heatmap.innerHTML = "";
    const corner = document.createElement("div");
    corner.className = "heatmap-corner";
    corner.setAttribute("aria-hidden", "true");
    heatmap.appendChild(corner);

    attentionWords.forEach((word, index) => {
      const columnLabel = document.createElement("button");
      columnLabel.type = "button";
      columnLabel.className = "heatmap-label";
      columnLabel.dataset.columnIndex = String(index);
      columnLabel.textContent = word;
      columnLabel.addEventListener("click", () => renderAttention(activeIndex, index));
      heatmap.appendChild(columnLabel);
    });

    attentionWords.forEach((rowWord, rowIndex) => {
      const rowLabel = document.createElement("button");
      rowLabel.type = "button";
      rowLabel.className = "heatmap-label";
      rowLabel.dataset.rowIndex = String(rowIndex);
      rowLabel.textContent = rowWord;
      rowLabel.addEventListener("click", () => renderAttention(rowIndex));
      heatmap.appendChild(rowLabel);

      attentionMatrix[rowIndex].forEach((weight, columnIndex) => {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "heatmap-cell";
        cell.dataset.rowIndex = String(rowIndex);
        cell.dataset.columnIndex = String(columnIndex);
        cell.style.setProperty("--heat", String(0.12 + weight * 0.82));
        cell.textContent = weight.toFixed(2);
        cell.setAttribute("aria-label", `${rowWord} attention to ${attentionWords[columnIndex]}: ${weight.toFixed(2)}`);
        cell.addEventListener("click", () => renderAttention(rowIndex, columnIndex));
        heatmap.appendChild(cell);
      });
    });
    updateHeatmapState();
  }

  function updateHeatmapState() {
    heatmap.querySelectorAll("[data-row-index]").forEach((item) => {
      item.classList.toggle("is-active", Number(item.dataset.rowIndex) === activeIndex);
    });
    heatmap.querySelectorAll("[data-column-index]").forEach((item) => {
      item.classList.toggle("is-target", targetIndex !== null && Number(item.dataset.columnIndex) === targetIndex);
    });
  }
}

function initAttentionRecipe() {
  const recipe = document.querySelector('[data-interaction="attention-recipe"]');
  const visual = document.getElementById("attentionRecipeVisual");
  const note = document.getElementById("attentionRecipeNote");
  const equation = document.getElementById("attentionRecipeEquation");
  if (!recipe || !visual || !note || !equation) return;

  const render = (key) => {
    const data = attentionRecipeData[key];
    visual.dataset.step = key;
    note.textContent = data.note;
    equation.textContent = data.equation;
    recipe.querySelectorAll("[data-recipe-step]").forEach((item) => {
      item.classList.toggle("is-active", item.dataset.recipeStep === key);
    });
    visual.querySelectorAll("[data-recipe-part]").forEach((item) => {
      const active = item.dataset.recipePart === key;
      item.setAttribute("aria-pressed", String(active));
    });
  };

  recipe.querySelectorAll("[data-recipe-step]").forEach((button) => {
    button.addEventListener("click", () => {
      render(button.dataset.recipeStep);
    });
  });

  visual.querySelectorAll("[data-recipe-part]").forEach((card) => {
    const activateCard = () => render(card.dataset.recipePart);
    card.addEventListener("click", activateCard);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activateCard();
      }
    });
  });

  render("qkv");
}

function initTransformer() {
  const board = document.querySelector('[data-interaction="transformer"]');
  const note = document.getElementById("transformerNote");
  if (!board || !note) return;
  board.dataset.part = "input";
  board.querySelectorAll("[data-part]").forEach((button) => {
    button.addEventListener("click", () => {
      board.querySelectorAll("[data-part]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      board.dataset.part = button.dataset.part;
      note.textContent = transformerCopy[button.dataset.part];
    });
  });
}

function initPredictor() {
  const predictor = document.querySelector('[data-interaction="predictor"]');
  if (!predictor) return;
  const prompt = document.getElementById("predictorPrompt");
  const list = document.getElementById("probabilityList");
  const note = document.getElementById("predictorNote");

  const render = (key) => {
    const data = predictorData[key];
    prompt.textContent = data.prompt;
    note.textContent = data.note;
    list.innerHTML = data.rows.map(([word, value]) => `
      <div class="prob-row">
        <span>${word}</span>
        <div class="prob-bar"><b style="--w:${value}%"></b></div>
        <span>${value}%</span>
      </div>
    `).join("");
  };

  predictor.querySelectorAll("[data-context]").forEach((button) => {
    button.addEventListener("click", () => {
      predictor.querySelectorAll("[data-context]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      render(button.dataset.context);
    });
  });
  render("iam");
}

function tokenizeLLMText(text) {
  return text.match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)?|[.!?;:,]/g) || [];
}

function getWordTokens(text) {
  return tokenizeLLMText(text)
    .filter((token) => /[A-Za-z0-9]/.test(token))
    .map((token) => token.toLowerCase());
}

function splitSentences(text) {
  const sentences = text.match(/[^.!?]+[.!?]?/g) || [];
  return sentences.map((sentence) => sentence.trim()).filter(Boolean);
}

function analyzeLLMText(rawText) {
  const normalized = rawText.trim().replace(/\s+/g, " ");
  const tokens = tokenizeLLMText(normalized);
  const words = getWordTokens(normalized);
  const sentences = splitSentences(normalized);
  const frequencies = new Map();
  let sentimentScore = 0;
  let positiveHits = 0;
  let negativeHits = 0;

  words.forEach((word, index) => {
    const clean = word.replace(/'s$/, "");
    const previous = words[index - 1] || "";
    const multiplier = previous === "not" || previous === "never" || previous === "no" ? -1 : 1;

    if (!stopWords.has(clean) && clean.length > 2) {
      frequencies.set(clean, (frequencies.get(clean) || 0) + 1);
    }

    if (sentimentLexicon.positive[clean]) {
      sentimentScore += sentimentLexicon.positive[clean] * multiplier;
      positiveHits += 1;
    }
    if (sentimentLexicon.negative[clean]) {
      sentimentScore -= sentimentLexicon.negative[clean] * multiplier;
      negativeHits += 1;
    }
  });

  const keywords = Array.from(frequencies.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 5)
    .map(([word]) => word);

  return {
    normalized,
    tokens,
    words,
    sentences,
    keywords,
    frequencies,
    sentimentScore,
    positiveHits,
    negativeHits,
  };
}

function punctuateSentence(text) {
  if (!text) return "";
  const trimmed = text.trim().replace(/\s+([.!?,;:])/g, "$1");
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

function compressShortSummary(text) {
  return punctuateSentence(text
    .replace(/\bplan tasks and use tools and test\b/i, "plan tasks, use tools, and test outcomes")
    .replace(/\buse tools and test\b/i, "use tools and test outcomes")
    .replace(/\band\s+and\b/gi, "and")
    .replace(/\s+/g, " "));
}

function summarizeLLMText(analysis) {
  if (!analysis.words.length) {
    return {
      text: "Type a sentence or short paragraph to generate a summary.",
      reason: "Waiting for input.",
    };
  }

  if (analysis.sentences.length <= 1) {
    const text = analysis.words.length <= 16
      ? compressShortSummary(analysis.normalized)
      : `${analysis.words.slice(0, 14).join(" ")}...`;
    return {
      text,
      reason: "For a short input, the simulator cleans the sentence and preserves the main idea.",
    };
  }

  const scored = analysis.sentences.map((sentence, index) => {
    const words = getWordTokens(sentence);
    const keywordScore = words.reduce((sum, word) => sum + (analysis.frequencies.get(word) || 0), 0);
    const lengthScore = words.length > 6 && words.length < 28 ? 2 : 0;
    const leadScore = index === 0 ? 1 : 0;
    return { sentence, index, score: keywordScore + lengthScore + leadScore };
  });

  const selected = scored
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 2)
    .sort((a, b) => a.index - b.index)
    .map((item) => punctuateSentence(item.sentence))
    .join(" ");

  return {
    text: selected,
    reason: `Selected the sentence${scored.length > 1 ? "s" : ""} with the strongest keyword signal.`,
  };
}

function sentimentLLMText(analysis) {
  if (!analysis.words.length) {
    return {
      text: "Neutral. No text has been entered yet.",
      reason: "Waiting for sentiment-bearing words.",
      confidence: "Low",
    };
  }

  const score = analysis.sentimentScore;
  const totalHits = analysis.positiveHits + analysis.negativeHits;
  const confidence = totalHits === 0 ? "Low" : Math.abs(score) >= 3 ? "High" : "Medium";
  if (score > 1) {
    return {
      text: `Positive tone detected with score +${score}.`,
      reason: "Positive language outweighed negative or urgent language.",
      confidence,
    };
  }
  if (score < -1) {
    return {
      text: `Negative or urgent tone detected with score ${score}.`,
      reason: "Negative, delay, issue, or escalation words outweighed positive language.",
      confidence,
    };
  }
  if (analysis.positiveHits && analysis.negativeHits) {
    return {
      text: "Mixed tone detected.",
      reason: "The text contains both positive and negative signals.",
      confidence,
    };
  }
  return {
    text: "Neutral or informational tone detected.",
    reason: "The text describes facts or actions without strong emotional signals.",
    confidence,
  };
}

function rewriteLLMText(analysis) {
  if (!analysis.words.length) {
    return {
      text: "Type a sentence to rewrite it in simpler language.",
      reason: "Waiting for input.",
    };
  }

  let rewritten = analysis.normalized;
  simpleRewriteRules.forEach(([pattern, replacement]) => {
    rewritten = rewritten.replace(pattern, replacement);
  });
  rewritten = rewritten
    .replace(/\bplan tasks and use tools and test\b/i, "plan tasks, use tools, and test the result")
    .replace(/\buse tools and test\b/i, "use tools and test the result")
    .replace(/\band\s+and\b/gi, "and")
    .replace(/\s+/g, " ");

  return {
    text: punctuateSentence(rewritten),
    reason: "Simplified jargon, repaired small grammar issues, and kept the original meaning.",
  };
}

function renderLLMSimulation(input, tokenOutput, llmOutput, insightOutput) {
  const analysis = analyzeLLMText(input.value);
  tokenOutput.innerHTML = analysis.tokens.map((token, index) => (
    `<span class="token-pill">${index + 1}: ${escapeHTML(token)}</span>`
  )).join("");

  const result = activeLLMTask === "sentiment"
    ? sentimentLLMText(analysis)
    : activeLLMTask === "rewrite"
      ? rewriteLLMText(analysis)
      : summarizeLLMText(analysis);

  const task = llmTaskCopy[activeLLMTask];
  llmOutput.innerHTML = `
    <span>${task.label}</span>
    <p>${escapeHTML(result.text)}</p>
    <small>${escapeHTML(result.reason)}</small>
  `;

  if (insightOutput) {
    const keywords = analysis.keywords.length ? analysis.keywords.join(", ") : "none yet";
    const signal = activeLLMTask === "sentiment"
      ? `${result.confidence} confidence`
      : `${analysis.sentences.length || 1} sentence${analysis.sentences.length === 1 ? "" : "s"}`;
    insightOutput.innerHTML = `
      <article><span>Tokens</span><strong>${analysis.tokens.length}</strong></article>
      <article><span>Key concepts</span><strong>${escapeHTML(keywords)}</strong></article>
      <article><span>Signal</span><strong>${escapeHTML(signal)}</strong></article>
    `;
  }
}

function initTokenizer() {
  const input = document.getElementById("tokenInput");
  const output = document.getElementById("tokenOutput");
  const llmOutput = document.getElementById("llmOutput");
  const insights = document.getElementById("llmInsights");
  if (!input || !output) return;
  const render = () => {
    if (llmOutput) renderLLMSimulation(input, output, llmOutput, insights);
  };
  input.addEventListener("input", render);
  render();
}

function initLLMExamples() {
  const controls = document.querySelector('[data-interaction="llm-examples"]');
  const input = document.getElementById("tokenInput");
  const tokenOutput = document.getElementById("tokenOutput");
  const output = document.getElementById("llmOutput");
  const insights = document.getElementById("llmInsights");
  if (!controls || !input || !tokenOutput || !output) return;

  const render = () => {
    renderLLMSimulation(input, tokenOutput, output, insights);
  };

  controls.querySelectorAll("[data-task]").forEach((button) => {
    button.addEventListener("click", () => {
      controls.querySelectorAll("[data-task]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      activeLLMTask = button.dataset.task;
      render();
    });
  });
  render();
}

function initEmbeddingSpace() {
  const controls = document.querySelector('[data-interaction="embedding-space"]');
  const picture = document.getElementById("embeddingPicture");
  const note = document.getElementById("embeddingNote");
  const detail = document.getElementById("embeddingDetail");
  if (!controls || !picture || !note || !detail) return;

  const dots = Array.from(picture.querySelectorAll(".embedding-dot"));
  let activeScenario = "support";

  const renderDetail = (word) => {
    const data = embeddingData[activeScenario];
    dots.forEach((dot) => dot.classList.toggle("is-active", dot.dataset.word === word));
    detail.querySelector("span").textContent = word;
    detail.querySelector("p").textContent = data.detail[word];
  };

  const render = (key) => {
    activeScenario = key;
    const data = embeddingData[key];
    picture.dataset.embedding = key;
    note.textContent = data.note;
    dots.forEach((dot, index) => {
      const word = data.words[index];
      dot.dataset.word = word;
      dot.textContent = word;
    });
    renderDetail(data.words[0]);
  };

  controls.querySelectorAll("[data-embedding]").forEach((button) => {
    button.addEventListener("click", () => {
      controls.querySelectorAll("[data-embedding]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      render(button.dataset.embedding);
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => renderDetail(dot.dataset.word));
  });

  render("support");
}

function initPromptBuilder() {
  const controls = document.querySelector('[data-interaction="prompt-builder"]');
  const output = document.getElementById("promptBuilderOutput");
  const score = document.getElementById("promptBuilderScore");
  const copyButton = document.getElementById("copyPromptBtn");
  if (!controls || !output || !score) return;

  const render = (key) => {
    const data = promptBuilderData[key];
    output.textContent = data.prompt;
    score.innerHTML = data.score.map(([label, value]) => `
      <article><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></article>
    `).join("");
  };

  controls.querySelectorAll("[data-prompt-scenario]").forEach((button) => {
    button.addEventListener("click", () => {
      controls.querySelectorAll("[data-prompt-scenario]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      render(button.dataset.promptScenario);
    });
  });

  copyButton?.addEventListener("click", async () => {
    const prompt = output.textContent.trim();
    if (!prompt) return;
    const originalLabel = copyButton.textContent;
    try {
      await copyText(prompt);
      copyButton.textContent = "Copied";
      copyButton.classList.add("is-copied");
    } catch {
      copyButton.textContent = "Copy failed";
    }
    window.setTimeout(() => {
      copyButton.textContent = originalLabel;
      copyButton.classList.remove("is-copied");
    }, 1400);
  });

  render("support");
}

async function copyText(value) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textArea = document.createElement("textarea");
  textArea.value = value;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.top = "-9999px";
  document.body.appendChild(textArea);
  textArea.select();
  const copied = document.execCommand("copy");
  textArea.remove();
  if (!copied) throw new Error("Copy command failed");
}

function initRAGSimulation() {
  const controls = document.querySelector('[data-interaction="rag-sim"]');
  const question = document.getElementById("ragSimQuestion");
  const note = document.getElementById("ragSimNote");
  const results = document.getElementById("ragSimResults");
  const answer = document.getElementById("ragSimAnswer");
  if (!controls || !question || !note || !results || !answer) return;

  const render = (key) => {
    const data = ragSimulationData[key];
    question.textContent = data.question;
    note.textContent = data.note;
    results.innerHTML = data.chunks.map(([source, score, text]) => `
      <article>
        <div><span>${escapeHTML(source)}</span><strong>${score}% match</strong></div>
        <p>${escapeHTML(text)}</p>
      </article>
    `).join("");
    answer.innerHTML = `<span>Grounded answer</span><p>${escapeHTML(data.answer)}</p>`;
  };

  controls.querySelectorAll("[data-rag-query]").forEach((button) => {
    button.addEventListener("click", () => {
      controls.querySelectorAll("[data-rag-query]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      render(button.dataset.ragQuery);
    });
  });

  render("refund");
}

function initAgentWorkflow() {
  const button = document.getElementById("runAgentStep");
  const log = document.getElementById("agentLog");
  const stages = Array.from(document.querySelectorAll(".workflow-stage"));
  if (!button || !log || stages.length === 0) return;
  button.addEventListener("click", () => {
    const workflowLog = agentScenarioLogs[activeAgentScenario];
    workflowIndex = (workflowIndex + 1) % workflowLog.length;
    stages.forEach((stage, index) => stage.classList.toggle("is-active", index === workflowIndex));
    log.textContent = workflowLog[workflowIndex];
  });
}

function initAgentScenarios() {
  const controls = document.querySelector('[data-interaction="agent-scenarios"]');
  const log = document.getElementById("agentLog");
  const stages = Array.from(document.querySelectorAll(".workflow-stage"));
  if (!controls || !log || stages.length === 0) return;

  controls.querySelectorAll("[data-agent-scenario]").forEach((button) => {
    button.addEventListener("click", () => {
      controls.querySelectorAll("[data-agent-scenario]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      activeAgentScenario = button.dataset.agentScenario;
      workflowIndex = 0;
      stages.forEach((stage, index) => stage.classList.toggle("is-active", index === 0));
      log.textContent = agentScenarioLogs[activeAgentScenario][0];
    });
  });
}

function initCapabilities() {
  const grid = document.querySelector('[data-interaction="capabilities"]');
  const demo = document.getElementById("capabilityDemo");
  if (!grid || !demo) return;
  grid.querySelectorAll("[data-capability]").forEach((button) => {
    button.addEventListener("click", () => {
      grid.querySelectorAll("[data-capability]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      demo.textContent = capabilityCopy[button.dataset.capability];
    });
  });
}

function initTechniques() {
  const tabs = document.querySelector('[data-interaction="techniques"]');
  const board = document.getElementById("techniqueBoard");
  if (!tabs || !board) return;
  tabs.querySelectorAll("[data-technique]").forEach((button) => {
    button.addEventListener("click", () => {
      tabs.querySelectorAll("[data-technique]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      board.innerHTML = techniqueData[button.dataset.technique].map(([title, body]) => `
        <article><span>${title}</span><p>${body}</p></article>
      `).join("");
    });
  });
}

function initStack() {
  const stack = document.querySelector('[data-interaction="stack"]');
  const note = document.getElementById("stackNote");
  if (!stack || !note) return;
  stack.dataset.layer = "app";
  stack.querySelectorAll("[data-layer]").forEach((button) => {
    button.addEventListener("click", () => {
      stack.querySelectorAll("[data-layer]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      stack.dataset.layer = button.dataset.layer;
      note.textContent = stackCopy[button.dataset.layer];
    });
  });
}

function initSignalCanvas() {
  const canvas = document.getElementById("signalCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const particles = [];
  const count = window.matchMedia("(max-width: 760px)").matches ? 48 : 86;
  let width = 0;
  let height = 0;
  let raf = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (particles.length === 0) {
      for (let i = 0; i < count; i += 1) {
        particles.push(makeParticle());
      }
    }
  }

  function makeParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.26,
      vy: (Math.random() - 0.5) * 0.26,
      r: 1 + Math.random() * 1.7,
    };
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "rgba(45, 212, 191, 0.58)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.11)";
    particles.forEach((p, index) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = index + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 132) {
          ctx.globalAlpha = 1 - distance / 132;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    });
    raf = requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    raf = requestAnimationFrame(tick);
  }
  window.addEventListener("beforeunload", () => cancelAnimationFrame(raf));
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

initNavigation();
initOverview();
initSideMenu();
initStrategyChoice();
initEverydayAI();
initRouteMap();
initPyramid();
initAIFamily();
initTimeline();
initModes();
initApproachLab();
initQuizzes();
initFocusStage();
initAttentionLab();
initAttentionRecipe();
initTransformer();
initPredictor();
initTokenizer();
initLLMExamples();
initEmbeddingSpace();
initPromptBuilder();
initRAGSimulation();
initAgentWorkflow();
initAgentScenarios();
initCapabilities();
initTechniques();
initStack();
initSignalCanvas();
goTo(0);
