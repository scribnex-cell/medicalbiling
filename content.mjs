// All website copy lives here. Edit this file, then run `node tools/build.mjs`
// to regenerate the pages in /site. The server also reads the service and
// specialty ids from here to validate inquiries.

export const site = {
  name: "Muhammad Ans",
  initials: "MA",
  title: "Freelance Medical Documentation & RCM Specialist",
  tagline: "Medical Documentation & RCM",
  location: "Pakistan-based · remote support for U.S. healthcare providers",
  email: "info@muhammadanss.com",
  altEmail: "Anxi5511@gmail.com",
  phone: "+1 (234) 216-5407",
  phoneHref: "+12342165407",
  whatsapp: "https://wa.me/12342165407",
  year: 2026,
  url: "https://www.muhammadanss.com",
};

export const hero = {
  kicker: ["Independent freelance support", "U.S. healthcare"],
  welcome: "Hi, Welcome to My Professional Portfolio.",
  headlineLead: "Virtual Medical Assistant & RCM Support",
  headlineAccent: "That Fits Your Practice.",
  intro:
    "I’m Muhammad Ans, a Pakistan-based freelance medical documentation specialist and healthcare virtual assistant supporting U.S. healthcare providers remotely. I offer flexible support with Chronic Care Management (CCM), Virtual Medical Assistance (VMA), and broader healthcare administrative services.",
  trust: ["HIPAA certified", "Remote support · U.S. practices"],
};

export const stats = [
  { value: 4, suffix: "+", label: "Years of U.S. healthcare experience" },
  { value: 25, suffix: "+", label: "Practices supported at one time", note: "As part of a supervised team" },
  { value: 20, suffix: "+", label: "Healthcare software platforms experienced" },
];

export const categories = [
  { id: "documentation", label: "Clinical documentation" },
  { id: "care", label: "Care management" },
  { id: "revenue", label: "Revenue cycle" },
  { id: "practice", label: "Practice support" },
];

export const services = [
  {
    id: "medical-scribing",
    short: "Medical Scribing",
    title: "Medical Scribing & Clinical Documentation",
    category: "documentation",
    icon: "file-pen",
    image: "primary-care",
    summary:
      "Prepare accurate clinical notes, document patient encounters, update EHR records, and organize medical information according to provider instructions.",
    includes: [
      "Clinical notes prepared from patient encounters",
      "Encounter documentation in your EHR",
      "EHR record updates that follow provider instructions",
      "Medical information organized for provider review",
    ],
    needs: [
      "EHR access set up through your practice’s approved process",
      "Provider templates, preferences and documentation instructions",
      "An agreed turnaround and review workflow",
    ],
    receives: [
      "Documentation completed in your EHR, ready for provider review and sign-off",
      "Consistent notes that follow your templates",
      "A clear handoff on anything that needs provider input",
    ],
  },
  {
    id: "chronic-care-management",
    short: "CCM Coordination",
    title: "Chronic Care Management (CCM) Coordination",
    category: "care",
    icon: "heart-pulse",
    image: "primary-care",
    summary:
      "Manage CCM outreach, monthly patient follow-ups, care-plan documentation, patient communication, and coordination with caregivers and healthcare providers.",
    includes: [
      "CCM patient outreach",
      "Monthly patient follow-ups",
      "Care-plan documentation",
      "Patient and caregiver communication",
      "Coordination with caregivers and healthcare providers",
    ],
    needs: [
      "Your enrolled patient list and CCM program workflow",
      "Care-plan templates and escalation rules",
      "Access to the EHR or CCM platform you use",
    ],
    receives: [
      "Monthly follow-ups completed and documented",
      "Care plans kept up to date",
      "Concerns routed to clinical staff according to your protocol",
    ],
  },
  {
    id: "remote-patient-monitoring",
    short: "RPM Coordination",
    title: "Remote Patient Monitoring (RPM) Coordination",
    category: "care",
    icon: "activity",
    image: "desk",
    summary:
      "Support RPM programs through patient follow-ups, reading tracking, documentation, adherence reminders, and escalation of concerns to clinical staff.",
    includes: [
      "Patient follow-ups for your RPM program",
      "Tracking of device readings",
      "RPM documentation",
      "Adherence reminders",
      "Escalation of concerns to clinical staff",
    ],
    needs: [
      "Access to your RPM platform and patient roster",
      "Reading thresholds and an escalation protocol set by your clinicians",
      "Preferred patient communication channels",
    ],
    receives: [
      "Readings reviewed and documented on schedule",
      "Patients reminded to stay on track",
      "Out-of-range concerns escalated to your clinical team",
    ],
  },
  {
    id: "behavioral-health-integration",
    short: "BHI Coordination",
    title: "Behavioral Health Integration (BHI) Coordination",
    category: "care",
    icon: "brain",
    image: "behavioral-health",
    summary:
      "Assist with behavioral health follow-ups, symptom tracking, care-management documentation, and coordination with the supervising clinical team.",
    includes: [
      "Behavioral health follow-ups",
      "Symptom tracking",
      "Care-management documentation",
      "Coordination with the supervising clinical team",
    ],
    needs: [
      "Your BHI program workflow and supervising clinician contacts",
      "The screening tools and documentation templates you use",
      "Clear escalation instructions",
    ],
    receives: [
      "Follow-ups documented consistently",
      "Symptom updates organized for the clinical team",
      "Timely handoffs to the supervising clinician",
    ],
  },
  {
    id: "virtual-medical-assistance",
    short: "Virtual Medical Assistance",
    title: "Virtual Medical Assistance (VMA)",
    category: "practice",
    icon: "headset",
    image: "reception",
    summary:
      "Provide remote administrative support, including appointment scheduling, patient calls, inbox management, data entry, referrals, and medical records management.",
    includes: [
      "Appointment scheduling",
      "Patient calls",
      "Inbox management",
      "Data entry",
      "Referrals",
      "Medical records management",
    ],
    needs: [
      "Access to your scheduling, phone and EHR systems",
      "Call scripts, scheduling rules and office hours",
      "Who to route clinical questions to",
    ],
    receives: [
      "A front office that keeps moving, remotely",
      "Calls, messages and referrals handled to your standards",
      "End-of-day updates on what was completed",
    ],
  },
  {
    id: "medical-billing",
    short: "Medical Billing",
    title: "Medical Billing Services",
    category: "revenue",
    icon: "receipt",
    image: "desk",
    summary:
      "Assist with insurance eligibility verification, claims preparation and submission, payment posting, accounts receivable follow-up, denial management, and billing-related documentation.",
    includes: [
      "Insurance eligibility verification",
      "Claims preparation and submission",
      "Payment posting",
      "Accounts receivable (AR) follow-up",
      "Denial management",
      "Billing-related documentation",
    ],
    needs: [
      "Access to your practice management system, clearinghouse and payer portals",
      "Fee schedules, payer rules and billing policies",
      "Agreed priorities for AR and denials",
    ],
    receives: [
      "Claims and payments worked on schedule",
      "Follow-up actions documented on open accounts",
      "Clear notes on denials and next steps",
    ],
  },
  {
    id: "ehr-management",
    short: "EHR & Records",
    title: "EHR Management & Medical Records Support",
    category: "documentation",
    icon: "folders",
    image: "urgent-care",
    summary:
      "Maintain organized patient charts, update medical histories, enter clinical information, manage documents, and support daily EHR workflows.",
    includes: [
      "Organized patient charts",
      "Medical history updates",
      "Clinical information entry",
      "Document management and filing",
      "Daily EHR workflow support",
    ],
    needs: [
      "EHR access with the right permission level",
      "Your chart organization standards",
      "Document naming and filing rules",
    ],
    receives: [
      "Charts that are complete and easy to navigate",
      "Documents filed where your team expects them",
      "Less clerical work for providers and staff",
    ],
  },
  {
    id: "prior-authorization",
    short: "Prior Authorization",
    title: "Prior Authorization (PA) Support",
    category: "revenue",
    icon: "clipboard-check",
    image: "reception",
    summary:
      "Assist with prior authorization requests by preparing and submitting documentation, checking authorization status, tracking pending requests, coordinating with insurance companies, and following up on approvals or denials.",
    includes: [
      "Preparing and submitting PA documentation",
      "Checking authorization status",
      "Tracking pending requests",
      "Coordinating with insurance companies",
      "Following up on approvals or denials",
    ],
    needs: [
      "Payer portal access or your preferred submission method",
      "Clinical documentation from the ordering provider",
      "Your PA tracking sheet or preferred format",
    ],
    receives: [
      "A tracked queue of every pending request",
      "Timely status updates",
      "Approvals and denials communicated to your team",
    ],
  },
  {
    id: "healthcare-administration",
    short: "Administrative Support",
    title: "Healthcare Administrative Support",
    category: "practice",
    icon: "layout",
    image: "desk",
    summary:
      "Assist with daily practice operations, patient list management, end-of-day reports, task tracking, records organization, and general administrative workflows.",
    includes: [
      "Daily practice operations support",
      "Patient list management",
      "End-of-day reports",
      "Task tracking",
      "Records organization",
      "General administrative workflows",
    ],
    needs: [
      "Your daily routines, checklists and reporting format",
      "Access to shared tools such as email, task lists and spreadsheets",
      "A point of contact for priorities",
    ],
    receives: [
      "End-of-day reports in your preferred format",
      "Tasks tracked to completion",
      "Organized records and workflows",
    ],
  },
];

// Settings Muhammad has experience across (worksheet section 4)
export const experience = [
  { label: "Home Health Providers", icon: "home" },
  { label: "Gastroenterology", icon: "pill" },
  { label: "Urgent Care", icon: "zap" },
  { label: "Family Medicine / Primary Care", icon: "stethoscope" },
  { label: "Psychiatry", icon: "brain" },
  { label: "Pain Management", icon: "target" },
];

// Planner options (worksheet section 8)
export const specialties = [
  { id: "behavioral-health", label: "Mental / Behavioral Health", icon: "brain" },
  { id: "neurology", label: "Neurology", icon: "activity" },
  { id: "urgent-care", label: "Urgent Care", icon: "zap" },
  { id: "primary-care", label: "Family Medicine / Primary Care", icon: "stethoscope" },
  { id: "home-health", label: "Home Health", icon: "home" },
  { id: "gastroenterology", label: "Gastroenterology (GI)", icon: "pill" },
  { id: "orthopedics", label: "Orthopedics", icon: "bone" },
  { id: "chiropractic", label: "Chiropractic", icon: "person" },
  { id: "other", label: "Other Specialty", icon: "more" },
];

export const collections = ["Under $25K", "$25K – $50K", "$50K – $100K", "$100K – $250K", "$250K+", "Prefer not to say"];
export const providers = ["Solo provider", "2 – 5 providers", "6 – 10 providers", "11 – 25 providers", "25+ providers"];
export const situations = [
  "In-house staff handles it",
  "Outsourced to a billing company",
  "A mix of in-house and outsourced",
  "New practice, still setting up",
  "Behind on work or backlogged",
  "Not sure yet",
];

export const paymentModels = [
  {
    id: "hourly",
    title: "Hourly Rate",
    icon: "clock",
    text: "Suitable for specific tasks, part-time assistance, temporary support, or practices that need help for an agreed number of hours.",
  },
  {
    id: "monthly",
    title: "Fixed Monthly Fee",
    icon: "repeat",
    text: "Suitable for ongoing support with a clearly defined scope of work and a predictable monthly cost.",
  },
  {
    id: "percentage",
    title: "Percentage-Based Arrangement",
    icon: "percent",
    text: "Suitable for certain billing arrangements where the percentage, calculation basis, included services, and payment terms are agreed upon in advance.",
  },
];

export const approach = [
  {
    id: "review",
    tab: "Complimentary review",
    icon: "search",
    kicker: "01 / Start with clarity",
    title: "Get a Complimentary Workflow Review",
    text: "Start with a complimentary, limited-scope review of your billing, documentation or administrative workflow. We discuss potential gaps and practical next steps before you make any commitment.",
    fine: "Scope agreed in advance. Sensitive information is shared only through a secure process. No payment outcomes are guaranteed.",
    cta: "Request my complimentary review",
    points: ["Limited scope, agreed in advance", "Observations and practical next steps", "A quote based on what you actually need"],
  },
  {
    id: "payments",
    tab: "Flexible payments",
    icon: "wallet",
    kicker: "02 / Choose what fits",
    title: "Flexible Payment Options",
    text: "Hourly, fixed monthly, or percentage-based — we discuss an arrangement that fits your selected services, workload, and budget.",
    fine: "Rates, included services, and any percentage calculation basis are agreed in writing before work begins. No hidden charges outside agreed terms.",
    cta: "Explore payment options",
    points: ["Hourly for specific tasks", "Fixed monthly for ongoing scope", "Percentage-based where it fits"],
  },
  {
    id: "monthly",
    tab: "Month-to-month",
    icon: "calendar-check",
    kicker: "03 / Keep your options open",
    title: "Month-to-Month Contracts",
    text: "Ongoing support without a long-term commitment by default. You work directly with me, with clear responsibilities and room to adapt as your practice changes.",
    fine: "A written agreement documents scope, payment, confidentiality, and one month’s notice before termination by either party.",
    cta: "Discuss a monthly arrangement",
    points: ["No long-term lock-in", "One month’s notice, either party", "Scope that grows with your practice"],
  },
];

export const process = [
  { icon: "message", title: "Initial conversation", text: "We discuss your current workflow and where extra support would help most." },
  { icon: "layers", title: "Define the scope", text: "Pick individual services, a few selected tasks, or complete RCM support." },
  { icon: "file-text", title: "Written agreement", text: "Month-to-month by default, with scope, pricing and one month’s notice in writing." },
  { icon: "users", title: "Direct communication", text: "You work with me directly, with clear responsibilities and check-ins." },
  { icon: "bar-chart", title: "Review & reporting", text: "Regular updates, observations and practical next steps as we go." },
];

export const promises = [
  { icon: "award", title: "Every Practice Matters", text: "Whether you are a new solo provider, a small practice, or an established organization, you deserve respect, clear communication, and dependable support." },
  { icon: "wallet", title: "Flexible & Negotiable Pricing", text: "Discuss an arrangement that suits your service requirements, workload, and budget. There is no requirement to buy an unnecessarily large package." },
  { icon: "eye", title: "No Hidden Charges", text: "Responsibilities, pricing, included services, and payment terms are discussed and agreed before any work begins." },
  { icon: "calendar-check", title: "Month-to-Month Arrangement", text: "No long-term commitment by default. Ongoing work runs month to month, with one month’s notice before termination by either party." },
  { icon: "message", title: "Direct Communication", text: "You work directly with me. Responsibilities and communication expectations are defined clearly so you always know what’s included." },
];

export const credentials = [
  { icon: "graduation", title: "Pharm-D Degree", text: "Academic foundation in pharmacy and clinical sciences" },
  { icon: "shield", title: "HIPAA Certified", text: "Confidentiality-aware handling of practice information" },
  { icon: "file-pen", title: "Documentation & RCM Experience", text: "Onsite and remote U.S. healthcare workflows" },
  { icon: "headset", title: "Healthcare Virtual Assistance", text: "Non-clinical administrative support for busy teams" },
];

export const systems = {
  software: ["eClinicalWorks (ECW)", "Tebra (Kareo)", "PointClickCare", "Cerner", "Glace EMR", "CureMD", "Practice Fusion", "athenahealth", "Office Ally", "SigmaCare"],
  portals: ["Availity", "UnitedHealthcare Provider Portal", "Optum", "Noridian Medicare Portal", "PECOS", "EDISS"],
  payers: [
    "UnitedHealthcare", "Optum", "Medicare", "TRICARE West", "UMR", "Aetna / Aetna Better Health",
    "Blue Cross Blue Shield of Oklahoma", "HealthChoice Oklahoma", "SoonerCare / Oklahoma Medicaid",
    "Oklahoma Complete Health", "Humana Healthy Horizons", "Ambetter", "Medica",
  ],
};

export const faqs = [
  {
    q: "What services do you offer?",
    a: "I provide medical scribing and clinical documentation, medical coding support, medical billing, prior authorization assistance, CCM/RPM/BHI coordination, home health documentation support, and Virtual Medical Assistance.",
  },
  {
    q: "Do I have to outsource all my billing?",
    a: "No. You can choose individual services, a few selected tasks, or complete RCM support. If your team already covers part of the workflow, I can focus on the tasks where you need extra help.",
  },
  {
    q: "Do you require a long-term contract?",
    a: "No. I prefer month-to-month arrangements, with one month’s notice before termination by either party, as specified in our written agreement.",
  },
  {
    q: "How do you determine your rates?",
    a: "Rates depend on the services you select, claim volume, provider count, workload and payment model. I share a personalized quote after reviewing your requirements.",
  },
  {
    q: "Do you work with small or new practices?",
    a: "Yes. Practices of different sizes are welcome, from new solo providers to established organizations, and we can discuss a scope that fits.",
  },
  {
    q: "Can you support an existing billing team?",
    a: "Yes. I can provide additional remote support to existing teams with medical documentation, CCM/RPM/BHI coordination, medical billing, prior authorizations, patient outreach, EHR management, and other agreed administrative tasks.",
  },
  {
    q: "Can you provide remote support to U.S. practices?",
    a: "Yes. I’m based in Pakistan and provide remote support to U.S. healthcare providers.",
  },
  {
    q: "What is included in the complimentary review?",
    a: "We agree on the scope beforehand, and I share observations and practical next steps afterwards. Any access to records or sensitive information must be arranged through an appropriately secured process. No payment outcomes are guaranteed.",
  },
];

export const privacyNotice =
  "Please do not send patient names, dates of birth, insurance IDs, clinical information or other protected health information in your first message. Any sensitive information must be arranged through an appropriately secured process.";

export const serviceIds = services.map(s => s.id);
export const specialtyIds = specialties.map(s => s.id);
