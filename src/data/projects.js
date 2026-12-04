// Project data shared by the Projects and Skills sections.
export const projects = [
  {
    id: "01",
    name: "Commons",
    tagline: "Real-Time AI Moderation Gateway",
    date: "Feb 2026",
    image: "/projects/1.jpg",
    metrics: ["~70% blocked in <10ms", "<20ms semantic search", "4-stage pipeline"],
    points: [
      "Architected a 4-stage, sub-second moderation pipeline with FastAPI and Node.js for real-time processing of concurrent, multilingual text and voice streams.",
      "Engineered a deterministic Redis pre-filter with sliding-window rate limits and hard/soft keyword sets, intercepting ~70% of invalid traffic in under 10ms to cut LLM inference costs.",
      "Integrated FAISS for sub-20ms semantic search against banned embeddings, cascading hard edge cases to a Groq LLM with strict confidence gating to prevent hallucinated blocks.",
    ],
    tech: ["React", "FastAPI", "Node.js", "Redis", "FAISS", "Celery", "PostgreSQL", "Sentence-Transformers"],
    github: "https://github.com/Tanish-Arora-01/Common-Implementation",
    demo: "https://common-i72m.vercel.app/",
  },
  {
    id: "02",
    name: "NeuroSense",
    tagline: "AI-Powered Dementia Screening",
    date: "Mar 2026",
    image: "/projects/3.jpg",
    metrics: ["89.5% ROC-AUC", "3-tier microservices", "OAuth + RBAC"],
    points: [
      "Architected a 3-tier microservice platform that merges cognitive metadata with acoustic speech features.",
      "Extracted speech biomarkers with Vosk and Librosa and trained a scikit-learn model reaching 89.5% ROC-AUC.",
      "Engineered a secure API gateway with OAuth and role-based access control.",
      "Automated deployments with GitHub Actions and multi-stage Docker builds, securing the VPS behind a Cloudflare proxy tunnel.",
    ],
    tech: ["React", "Node.js", "FastAPI", "MongoDB", "Docker", "Scikit-learn", "Librosa", "Jest", "Pytest"],
    github: "https://github.com/Tanish-Arora-01/NeuroSense",
    demo: "https://neurosense.tanisharora.me/",
  },
  {
    id: "03",
    name: "Secure Plus",
    tagline: "Privacy-Focused Document Redaction",
    date: "Dec 2025",
    image: "/projects/4.jpg",
    metrics: ["PII detection", "Irreversible masking", "AWS ECS workers"],
    points: [
      "Developed a document processing engine with Python and OpenCV that detects and redacts sensitive PII such as PAN numbers, emails, and dates of birth.",
      "Implemented irreversible Gaussian-blur masking on user-selected regions while preserving the original document layout.",
      "Designed a scalable architecture where heavy image processing runs in containerized Python workers on AWS ECS.",
    ],
    tech: ["Python", "OpenCV", "Node.js", "AWS ECS", "Docker", "MERN Stack"],
    github: "https://github.com/Tanish-Arora-01/SecurePlus",
    demo: null,
  },
  {
    id: "04",
    name: "PulseGrid",
    tagline: "AI-Powered Cognitive Load Tracking",
    date: "Jan 2026",
    image: "/projects/2.jpg",
    metrics: ["Offline, privacy-first ML", "XGBoost + ARIMA", "Desktop app"],
    points: [
      "Built a cross-process telemetry system with Electron and Node.js that captures high-frequency keystroke and mouse activity, stored securely in SQLite.",
      "Created a privacy-first, offline ML pipeline in Python and XGBoost that estimates cognitive fatigue from behavioural patterns.",
      "Applied temporal feature engineering (rolling averages, lag features), isotonic regression for probability calibration, and ARIMA for forecasting.",
      "Packaged the whole ML system into a standalone PyInstaller executable for offline deployment.",
    ],
    tech: ["Electron", "React", "Node.js", "Python", "XGBoost", "ARIMA", "SQLite", "PyInstaller"],
    github: "https://github.com/Tanish-Arora-01/Pulse-Grid",
    demo: null,
  },
];

// Tools named differently in the skills list and in project stacks.
const ALIASES = {
  Python: ["Python", "FastAPI", "Scikit-learn", "OpenCV", "XGBoost"],
  React: ["React", "MERN Stack"],
  "Node.js": ["Node.js", "MERN Stack"],
  MongoDB: ["MongoDB", "MERN Stack"],
  Transformers: ["Sentence-Transformers"],
  "AWS (EC2, ECS, ECR, ALB)": ["AWS ECS"],
};

/** Projects whose stack includes the given skill. */
export const projectsUsing = (skill) => {
  const names = (ALIASES[skill] || [skill]).map((n) => n.toLowerCase());
  return projects.filter((p) => p.tech.some((t) => names.includes(t.toLowerCase())));
};

// Other sections ask the Projects section to open a project.
export const SELECT_PROJECT_EVENT = "portfolio:select-project";
