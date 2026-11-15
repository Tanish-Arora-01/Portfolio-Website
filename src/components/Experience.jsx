import React, { useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { cn } from "../lib/utils";

// Newest first.
const experiences = [
  {
    id: "02",
    company: "HCLTech",
    role: "Gen AI Engineer Intern",
    duration: "MAY — JUL 2026",
    location: "Engineering Internship",
    description:
      "Built AI-driven EEG signal analysis workflows, turning biomedical time-series data into reliable model pipelines under expert mentorship.",
    points: [
      "Worked with Transformer architectures and Kolmogorov-Arnold Networks (KANs) to engineer intelligent operations on EEG time-series data.",
      "Developed preprocessing pipelines and performed feature extraction to improve classification performance and system reliability.",
      "Evaluated deep-learning models for biomedical signal processing, focusing on accuracy, robustness, and practical engineering fit.",
    ],
    stack: ["Python", "Transformers", "KANs", "Time-Series", "Signal Processing"],
  },
  {
    id: "01",
    company: "Sahii.in",
    role: "Full Stack Developer Intern",
    duration: "APR — MAY 2026",
    location: "E-commerce Platform",
    description:
      "Engineered new full-stack features while modernizing architecture to improve scalability, SEO, and the overall shopping experience for a high-traffic e-commerce platform.",
    points: [
      "Migrated the primary database to the cloud and configured Cloudflare DNS with R2/E2 object storage for more reliable asset delivery.",
      "Built secure Razorpay payment controller integrations and patched critical vulnerabilities in the legacy codebase.",
      "Modernized the EJS, Node.js, and MongoDB frontend architecture with targeted UX changes and responsive components.",
      "Optimized the application for speed, SEO, and Core Web Vitals to improve reach and real-world performance.",
    ],
    stack: ["EJS", "Node.js", "MongoDB", "Cloudflare", "Razorpay"],
  },
];

const EASE = [0.22, 1, 0.36, 1];

const ExperienceRow = ({ experience, index, open, onToggle }) => {
  const panelId = `experience-panel-${experience.id}`;
  // Pointer-following glow (motion values, so moving the mouse never re-renders).
  const glowX = useMotionValue(-400);
  const glowY = useMotionValue(-400);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${glowX}px ${glowY}px, rgba(99,102,241,0.14), transparent 65%)`;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    glowX.set(e.clientX - rect.left);
    glowY.set(e.clientY - rect.top);
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: index * 0.12, ease: EASE }}
      className="relative pl-10 sm:pl-14"
    >
      {/* Timeline node */}
      <span
        className={cn(
          "absolute left-0 top-9 z-10 flex h-[19px] w-[19px] items-center justify-center rounded-full border-2 bg-white transition-all duration-500 sm:top-12",
          open
            ? "border-indigo-600 shadow-[0_0_0_7px_rgba(99,102,241,0.14)]"
            : "border-slate-400"
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full transition-colors duration-500",
            open ? "bg-indigo-600" : "bg-slate-300"
          )}
        />
        {open && (
          <span className="absolute inset-0 animate-ping rounded-full border border-indigo-500/60" />
        )}
      </span>

      <div
        onMouseMove={handleMove}
        className={cn(
          "group relative overflow-hidden rounded-3xl border transition-[background-color,border-color,box-shadow] duration-500",
          open
            ? "border-indigo-500/25 bg-white/70 shadow-[0_30px_80px_-40px_rgba(67,56,202,0.45)] backdrop-blur-xl"
            : "border-slate-900/10 bg-white/35 backdrop-blur-md hover:border-indigo-500/30 hover:bg-white/60"
        )}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: glow }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Header row — the whole thing is the toggle */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="relative flex w-full cursor-pointer items-start justify-between gap-4 p-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:p-9 md:items-center md:gap-10"
        >
          <span className="min-w-0">
            <span className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.18em] text-indigo-600 sm:text-xs sm:tracking-[0.22em]">
              <span>{experience.id}</span>
              <span className="h-px w-6 bg-indigo-500/60" />
              <span className="whitespace-nowrap">{experience.duration}</span>
            </span>

            {/* Wordmark with an indigo fill that sweeps in on hover / when open */}
            <span className="relative block text-[2.6rem] font-semibold leading-[0.95] tracking-[-0.055em] text-slate-900 sm:text-7xl lg:text-8xl">
              <span className={cn("transition-opacity duration-500", open && "opacity-0")}>
                {experience.company}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 bg-gradient-to-r from-[#2d1b69] via-[#4338ca] to-[#818cf8] bg-clip-text text-transparent transition-[clip-path] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  open
                    ? "[clip-path:inset(0_0_0_0)]"
                    : "[clip-path:inset(0_100%_0_0)] group-hover:[clip-path:inset(0_0_0_0)]"
                )}
              >
                {experience.company}
              </span>
            </span>

            <span className="mt-3 block text-base font-medium text-slate-600 sm:text-lg">
              {experience.role}
            </span>

            {/* Teaser so it's obvious there's more inside */}
            {!open && (
            <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span className="font-mono uppercase tracking-[0.18em]">
                {experience.points.length} highlights
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-300" />
              <span>{experience.stack.slice(0, 3).join(" · ")}</span>
            </span>
            )}
          </span>

          {/* Explicit affordance */}
          <span className="flex shrink-0 items-center gap-4 md:self-center">
            <span
              className={cn(
                "hidden font-mono text-[11px] font-semibold uppercase tracking-[0.22em] transition-colors duration-300 sm:inline",
                open ? "text-indigo-600" : "text-slate-500 group-hover:text-indigo-600"
              )}
            >
              {open ? "Close" : "View details"}
            </span>
            <span
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-500 sm:h-14 sm:w-14",
                open
                  ? "rotate-45 border-indigo-600 bg-indigo-600 text-white shadow-[0_12px_30px_-10px_rgba(79,70,229,0.8)]"
                  : "border-slate-900/15 bg-white text-slate-900 group-hover:scale-110 group-hover:border-indigo-500 group-hover:text-indigo-600"
              )}
            >
              <Plus className="h-6 w-6" strokeWidth={1.75} />
              {!open && (
                <span className="absolute inset-0 rounded-full border border-indigo-500/40 opacity-0 group-hover:animate-ping group-hover:opacity-100" />
              )}
            </span>
          </span>
        </button>

        {/* Details */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panelId}
              role="region"
              aria-label={`${experience.company} details`}
              key="panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="relative overflow-hidden"
            >
              <div className="grid gap-10 border-t border-slate-900/10 px-6 pb-8 pt-8 sm:px-9 sm:pb-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                    {experience.location}
                  </p>
                  <p className="mt-5 border-l-2 border-indigo-500 pl-5 text-lg font-medium leading-relaxed text-slate-700">
                    {experience.description}
                  </p>

                  <p className="mb-3 mt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                    Stack
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {experience.stack.map((tech, i) => (
                      <motion.span
                        key={tech}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 + i * 0.05, duration: 0.3 }}
                        className="rounded-full border border-indigo-500/20 bg-indigo-50/80 px-3 py-1 text-xs font-medium text-indigo-700"
                      >
                        {tech}
                      </motion.span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
                    What I worked on
                  </p>
                  <ol className="space-y-4">
                    {experience.points.map((point, i) => (
                      <motion.li
                        key={point}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + i * 0.08, duration: 0.45, ease: EASE }}
                        className="flex gap-4 rounded-2xl border border-transparent p-3 transition-colors hover:border-indigo-500/15 hover:bg-indigo-50/50"
                      >
                        <span className="mt-0.5 font-mono text-xs font-semibold text-indigo-500">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm leading-relaxed text-slate-600 sm:text-base">
                          {point}
                        </span>
                      </motion.li>
                    ))}
                  </ol>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
};

const Experience = () => {
  const [openId, setOpenId] = useState(experiences[0].id);
  const listRef = useRef(null);

  // Rail fills as the list scrolls through the viewport.
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 0.75", "end 0.55"],
  });
  const railScale = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <section
      name="experience"
      className="relative flex min-h-svh w-full items-center overflow-hidden px-6 py-24 text-foreground lg:py-32"
    >
      <div className="pointer-events-none absolute -right-36 top-1/4 h-[34rem] w-[34rem] rounded-full bg-indigo-400/10 blur-3xl" />
      <div className="relative z-10 mx-auto w-full max-w-screen-xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          className="mb-14 flex items-end justify-between border-b border-slate-900/15 pb-4"
        >
          <div className="flex items-center gap-4">
            <span className="whitespace-nowrap font-mono text-xs font-semibold tracking-[0.3em] text-indigo-600">
              02 / 04
            </span>
            <span className="hidden h-px w-10 bg-indigo-500 sm:block" />
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
              Experience
            </span>
          </div>
          <span className="flex items-center gap-2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500 sm:text-xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600" />
            </span>
            <span className="sm:hidden">Tap to open</span>
            <span className="hidden sm:inline">Click a role to open it</span>
          </span>
        </motion.div>

        <div ref={listRef} className="relative">
          {/* Rail */}
          <div className="absolute bottom-8 left-[9px] top-9 w-px bg-slate-900/10 sm:top-12" />
          <motion.div
            style={{ scaleY: railScale }}
            className="absolute bottom-8 left-[9px] top-9 w-px origin-top bg-gradient-to-b from-indigo-600 via-indigo-500 to-violet-400 sm:top-12"
          />

          <ol className="relative flex flex-col gap-6 sm:gap-8">
            {experiences.map((experience, index) => (
              <ExperienceRow
                key={experience.id}
                experience={experience}
                index={index}
                open={openId === experience.id}
                onToggle={() =>
                  setOpenId((current) => (current === experience.id ? null : experience.id))
                }
              />
            ))}
          </ol>
        </div>

        <div className="mt-16 flex items-center justify-between border-t border-slate-900/15 pt-5">
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-slate-400">
            Built through curiosity
          </span>
          <span className="hidden items-center gap-2 text-xs font-medium text-slate-500 sm:flex">
            More chapters loading <ArrowUpRight className="h-4 w-4 text-indigo-600" />
          </span>
        </div>
      </div>
    </section>
  );
};

export default Experience;
