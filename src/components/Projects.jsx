import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { cn } from "../lib/utils";

const projects = [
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

const EASE = [0.22, 1, 0.36, 1];

/* Cover image with title, date and headline metrics. */
const ProjectMedia = ({ project, className, status }) => (
  <div className={cn("relative overflow-hidden bg-slate-900", className)}>
    <AnimatePresence initial={false}>
      <motion.img
        key={project.image}
        src={project.image}
        alt=""
        loading="lazy"
        initial={{ opacity: 0, scale: 1.12 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </AnimatePresence>
    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />

    <div className="absolute right-4 top-4 flex items-center gap-2">
      {status && (
        <span
          className={cn(
            "flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md transition-colors",
            status === "selected" ? "bg-indigo-600 text-white" : "bg-slate-950/45 text-white/90"
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", status === "selected" ? "bg-white" : "bg-white/60")} />
          {status === "selected" ? "Selected" : "Preview · click to select"}
        </span>
      )}
      <span className="rounded-full bg-white/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-700 backdrop-blur-md">
        {project.date}
      </span>
    </div>

    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
      {/* Keyed remount replays the entrance; robust to fast hover changes. */}
      <div key={project.id}>
          <span className="block overflow-hidden">
            <motion.span
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="block text-4xl font-semibold tracking-[-0.05em] text-white drop-shadow-sm sm:text-5xl"
            >
              {project.name}
            </motion.span>
          </span>
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.45 }}
            className="mt-1 block text-sm font-medium text-white/85 sm:text-base"
          >
            {project.tagline}
          </motion.span>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.metrics.map((metric, i) => (
              <motion.span
                key={metric}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.07, duration: 0.4 }}
                className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md"
              >
                {metric}
              </motion.span>
            ))}
          </div>
      </div>
    </div>
  </div>
);

/* Highlights and stack. */
const ProjectPoints = ({ project }) => (
  <div>
    <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
      What I built
    </p>
    <ol className="space-y-3">
      {project.points.map((point, i) => (
        <motion.li
          key={point}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 + i * 0.07, duration: 0.4, ease: EASE }}
          className="flex gap-3 text-sm leading-relaxed text-slate-600"
        >
          <span className="mt-0.5 font-mono text-[11px] font-semibold text-indigo-500">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span>{point}</span>
        </motion.li>
      ))}
    </ol>

    <div className="mt-5 flex flex-wrap gap-1.5">
      {project.tech.map((tech, i) => (
        <motion.span
          key={tech}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25 + i * 0.03, duration: 0.25 }}
          className="rounded-md border border-indigo-500/15 bg-indigo-50/80 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
        >
          {tech}
        </motion.span>
      ))}
    </div>
  </div>
);

/* Code / demo links. */
const ProjectActions = ({ project }) => (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={project.github}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 hover:bg-slate-800"
      >
        <FaGithub size={15} />
        View code
      </a>
      {project.demo ? (
        <a
          href={project.demo}
          target="_blank"
          rel="noreferrer"
          className="group/demo inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-[0_10px_25px_-12px_rgba(79,70,229,0.9)] transition-transform hover:-translate-y-0.5"
        >
          Live demo
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover/demo:-translate-y-0.5 group-hover/demo:translate-x-0.5" />
        </a>
      ) : (
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
          Demo on request
        </span>
      )}
    </div>
);

const ProjectDetail = ({ project }) => (
  <div>
    <ProjectPoints project={project} />
    <div className="mt-6 border-t border-slate-900/10 pt-5">
      <ProjectActions project={project} />
    </div>
  </div>
);

/* Desktop: showcase card, capped to the viewport height, that tilts toward the pointer. */
const Showcase = ({ project, selected }) => {
  const rotateX = useSpring(useMotionValue(0), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 150, damping: 20 });
  const bodyRef = useRef(null);
  const [canScroll, setCanScroll] = useState(false);

  // Show the "more below" fade only when the highlights overflow the card.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const check = () => setCanScroll(el.scrollHeight - el.clientHeight > 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [project.id]);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * 4);
    rotateX.set(-py * 4);
  };
  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 1400 }}
      className={cn(
        "flex max-h-[calc(100svh-14rem)] min-h-[26rem] flex-col overflow-hidden rounded-3xl border bg-white/70 shadow-[0_40px_100px_-45px_rgba(67,56,202,0.55)] backdrop-blur-xl transition-colors duration-300",
        selected ? "border-indigo-500/40" : "border-white/60"
      )}
    >
      <ProjectMedia
        project={project}
        status={selected ? "selected" : "preview"}
        className="h-[clamp(150px,24svh,250px)] shrink-0"
      />

      {/* Highlights scroll inside the card if the screen is short. */}
      <div
        ref={bodyRef}
        className="relative min-h-0 flex-1 overflow-y-auto px-7 pt-6 [scrollbar-color:rgba(99,102,241,0.35)_transparent] [scrollbar-width:thin]"
      >
        <motion.div
          key={project.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="pb-6"
        >
          <ProjectPoints project={project} />
        </motion.div>
        {canScroll && (
          <div className="pointer-events-none sticky bottom-0 -mt-10 h-10 bg-gradient-to-t from-white/95 to-transparent" />
        )}
      </div>

      {/* Links always visible */}
      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-900/10 bg-white/60 px-7 py-4">
        <ProjectActions project={project} />
        {canScroll && (
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 xl:inline">
            Scroll for more
          </span>
        )}
      </div>
    </motion.div>
  );
};

const Projects = () => {
  // Desktop: clicking selects (locks) a project; hover only previews while nothing is selected.
  const [selectedId, setSelectedId] = useState(null);
  const [previewId, setPreviewId] = useState(projects[0].id);
  const activeId = selectedId ?? previewId;
  const active = projects.find((p) => p.id === activeId);
  const preview = (id) => {
    if (!selectedId) setPreviewId(id);
  };
  const toggleSelect = (id) => {
    setPreviewId(id);
    setSelectedId((current) => (current === id ? null : id));
  };
  const [openId, setOpenId] = useState(projects[0].id); // mobile accordion

  return (
    <section
      name="projects"
      className="relative z-10 flex min-h-svh w-full items-center px-6 py-24 text-foreground lg:py-16"
    >
      <div className="pointer-events-none absolute -left-40 top-1/3 h-[30rem] w-[30rem] rounded-full bg-violet-400/10 blur-3xl" />
      <div className="relative mx-auto w-full max-w-screen-xl">
        {/* Masthead */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          className="mb-12 flex items-end justify-between border-b border-slate-900/15 pb-4"
        >
          <div className="flex items-center gap-4">
            <span className="whitespace-nowrap font-mono text-xs font-semibold tracking-[0.3em] text-indigo-600">
              04 / 04
            </span>
            <span className="hidden h-px w-10 bg-indigo-500 sm:block" />
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
              Projects
            </span>
          </div>
          <span className="flex items-center gap-2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500 sm:text-xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600" />
            </span>
            <span className="lg:hidden">Tap to open</span>
            <span className="hidden lg:inline">
              {selectedId ? "Click it again to deselect" : "Hover to preview · click to select"}
            </span>
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mb-12 max-w-2xl text-2xl font-light leading-snug tracking-tight text-slate-600 sm:text-3xl lg:hidden"
        >
          Scalable systems built with{" "}
          <span className="font-semibold text-slate-900">polyglot persistence</span>,{" "}
          <span className="font-semibold text-slate-900">AI/ML</span> and{" "}
          <span className="font-semibold text-indigo-600">cloud DevOps</span>.
        </motion.p>

        {/* Desktop: index + showcase */}
        <div className="hidden gap-14 lg:grid lg:grid-cols-[0.85fr_1.15fr] xl:gap-20">
          <div>
            <p className="mb-6 px-5 text-xl font-light leading-snug tracking-tight text-slate-600 xl:text-2xl">
              Scalable systems built with{" "}
              <span className="font-semibold text-slate-900">polyglot persistence</span>,{" "}
              <span className="font-semibold text-slate-900">AI/ML</span> and{" "}
              <span className="font-semibold text-indigo-600">cloud DevOps</span>.
            </p>
            <ul className="relative">
              {projects.map((project, index) => {
                const isActive = project.id === activeId;
                const isSelected = project.id === selectedId;
                return (
                  <motion.li
                    key={project.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.08, ease: EASE }}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => preview(project.id)}
                      onFocus={() => preview(project.id)}
                      onClick={() => toggleSelect(project.id)}
                      aria-pressed={isSelected}
                      title={isSelected ? "Click to deselect" : "Click to select"}
                      className="group relative flex w-full cursor-pointer items-center gap-6 rounded-2xl px-5 py-5 text-left xl:py-6 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="project-active-bg"
                          transition={{ type: "spring", stiffness: 380, damping: 34 }}
                          className={cn(
                            "absolute inset-0 rounded-2xl border bg-white/70 shadow-[0_20px_50px_-30px_rgba(67,56,202,0.5)] backdrop-blur-md transition-colors",
                            isSelected ? "border-indigo-500/60 ring-1 ring-indigo-500/30" : "border-indigo-500/20"
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "relative font-mono text-xs font-semibold transition-colors",
                          isActive ? "text-indigo-600" : "text-slate-400"
                        )}
                      >
                        {project.id}
                      </span>
                      <span className="relative min-w-0 flex-1">
                        <span
                          className={cn(
                            "block text-3xl font-semibold tracking-[-0.045em] transition-colors duration-300 xl:text-4xl",
                            isActive ? "text-slate-900" : "text-slate-400 group-hover:text-slate-700"
                          )}
                        >
                          {project.name}
                        </span>
                        <span
                          className={cn(
                            "mt-1 block truncate text-sm transition-colors",
                            isActive ? "text-indigo-600" : "text-slate-400"
                          )}
                        >
                          {project.tagline}
                        </span>
                      </span>
                      <span className="relative hidden font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400 xl:block">
                        {project.date}
                      </span>
                      <span
                        className={cn(
                          "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                          isSelected
                            ? "border-indigo-600 bg-indigo-600 text-white shadow-[0_10px_24px_-10px_rgba(79,70,229,0.9)]"
                            : isActive
                              ? "border-indigo-500 bg-white text-indigo-600"
                              : "border-slate-900/10 text-slate-400 group-hover:border-indigo-500 group-hover:text-indigo-600"
                        )}
                      >
                        <ArrowUpRight
                          className={cn(
                            "h-4 w-4 transition-transform duration-300",
                            isSelected ? "rotate-45" : "group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          )}
                        />
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>

            <a
              href="https://github.com/Tanish-Arora-01"
              target="_blank"
              rel="noreferrer"
              className="group mt-8 inline-flex items-center gap-3 px-5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
            >
              <FaGithub size={18} />
              More experiments on GitHub
              <ArrowUpRight className="h-4 w-4 text-indigo-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="self-start lg:sticky lg:top-24"
          >
            <Showcase project={active} selected={Boolean(selectedId)} />
          </motion.div>
        </div>

        {/* Mobile / tablet: expandable cards */}
        <ul className="flex flex-col gap-4 lg:hidden">
          {projects.map((project, index) => {
            const open = openId === project.id;
            return (
              <motion.li
                key={project.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: EASE }}
                className={cn(
                  "overflow-hidden rounded-3xl border transition-[background-color,border-color] duration-500",
                  open
                    ? "border-indigo-500/25 bg-white/75 shadow-[0_30px_70px_-40px_rgba(67,56,202,0.5)] backdrop-blur-xl"
                    : "border-slate-900/10 bg-white/40 backdrop-blur-md"
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : project.id)}
                  aria-expanded={open}
                  aria-controls={`project-panel-${project.id}`}
                  className="flex w-full items-center gap-4 p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:p-6"
                >
                  <span className="font-mono text-xs font-semibold text-indigo-600">{project.id}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-2xl font-semibold tracking-[-0.04em] text-slate-900 sm:text-3xl">
                      {project.name}
                    </span>
                    <span className="mt-0.5 block text-sm text-slate-500">{project.tagline}</span>
                  </span>
                  <span
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                      open
                        ? "rotate-45 border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-900/15 bg-white text-slate-900"
                    )}
                  >
                    <Plus className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={`project-panel-${project.id}`}
                      role="region"
                      aria-label={`${project.name} details`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-5 sm:px-4">
                        <ProjectMedia project={project} className="aspect-[16/10] rounded-2xl" />
                        <div className="px-2 pt-6">
                          <ProjectDetail project={project} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>

        <a
          href="https://github.com/Tanish-Arora-01"
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex items-center gap-3 text-sm font-medium text-slate-500 lg:hidden"
        >
          <FaGithub size={18} />
          More experiments on GitHub
          <ArrowUpRight className="h-4 w-4 text-indigo-600" />
        </a>
      </div>
    </section>
  );
};

export default Projects;
