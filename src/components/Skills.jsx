import React, { useId, useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { scroller } from "react-scroll";
import LogoLoop from "./ui/LogoLoop";
import { projectsUsing, SELECT_PROJECT_EVENT } from "../data/projects";

const majorSkills = [
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg", alt: "C++" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg", alt: "JavaScript" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg", alt: "TypeScript" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg", alt: "Python" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg", alt: "React" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original-wordmark.svg", alt: "Node.js" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg", alt: "FastAPI" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg", alt: "PostgreSQL" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg", alt: "MongoDB" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redis/redis-original.svg", alt: "Redis" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-original-wordmark.svg", alt: "AWS" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg", alt: "Docker" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg", alt: "Linux" },
  { src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg", alt: "GitHub" },
  { src: "https://cdn.simpleicons.org/leetcode/FFA116", alt: "LeetCode" },
];

const skillGroups = [
  { title: "Languages", skills: ["C++", "JavaScript", "TypeScript", "Python", "SQL", "Bash"] },
  { title: "Frameworks", skills: ["React", "Node.js", "Express", "FastAPI", "Tailwind CSS", "REST APIs"] },
  { title: "Data and ML", skills: ["FAISS", "Scikit-learn", "XGBoost", "ARIMA", "Pandas", "NumPy", "Transformers"] },
  { title: "Data Stores", skills: ["PostgreSQL", "Redis", "MongoDB", "SQLite"] },
  { title: "Cloud and DevOps", skills: ["AWS (EC2, ECS, ECR, ALB)", "Docker", "Celery", "GitHub Actions", "Linux"] },
  { title: "Engineering", skills: ["End-to-End SDLC", "CI/CD Automation", "System Architecture"] },
];

const joinNames = (names) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

const openProject = (id) => {
  scroller.scrollTo("projects", { smooth: "easeInOutQuart", duration: 800 });
  window.dispatchEvent(new CustomEvent(SELECT_PROJECT_EVENT, { detail: { id } }));
};

/* One tool. If a project uses it, it links there and says where on hover/focus. */
const Skill = ({ name }) => {
  const tipId = useId();
  const used = projectsUsing(name);
  if (!used.length) return <span>{name}</span>;
  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => openProject(used[0].id)}
        aria-describedby={tipId}
        className="peer cursor-pointer rounded-sm text-slate-800 underline decoration-slate-400/70 decoration-dotted decoration-1 underline-offset-4 transition-colors duration-150 hover:text-indigo-600 hover:decoration-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      >
        {name}
      </button>
      <span
        role="tooltip"
        id={tipId}
        className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 w-max max-w-[16rem] origin-bottom-left scale-[0.97] rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium leading-snug text-white opacity-0 shadow-lg transition-[opacity,scale] duration-150 ease-out peer-hover:scale-100 peer-hover:opacity-100 peer-focus-visible:scale-100 peer-focus-visible:opacity-100"
      >
        Used in {joinNames(used.map((p) => p.name))}
      </span>
    </span>
  );
};

const SkillList = ({ skills, className }) => (
  <p className={className}>
    {skills.map((name, i) => (
      <React.Fragment key={name}>
        <Skill name={name} />
        {i < skills.length - 1 && ", "}
      </React.Fragment>
    ))}
  </p>
);

const Skills = () => {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.45,
  });
  const gridY = useTransform(smoothProgress, [0, 1], [-42, 42]);
  const glowX = useTransform(smoothProgress, [0, 1], [-36, 36]);
  const titleY = useTransform(smoothProgress, [0, 1], [26, -26]);
  const indexX = useTransform(smoothProgress, [0, 1], [14, -14]);

  return (
    <section ref={sectionRef} name="skills" className="relative w-full overflow-hidden px-4 py-20 text-foreground sm:px-6 lg:py-28">
      {/* Desktop composition */}
      <div className="relative mx-auto hidden max-w-screen-xl overflow-hidden rounded-[2rem] border border-slate-900/10 bg-gradient-to-br from-white/75 via-indigo-50/35 to-violet-50/45 px-6 py-8 shadow-xl shadow-indigo-900/5 backdrop-blur-2xl sm:block sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <motion.div style={{ x: glowX, y: gridY }} className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-indigo-400/10 blur-3xl" />
        <motion.div style={{ x: glowX, y: gridY }} className="pointer-events-none absolute -bottom-56 left-1/3 h-[30rem] w-[30rem] rounded-full bg-violet-400/10 blur-3xl" />
        <motion.div style={{ y: gridY }} className="pointer-events-none absolute inset-0 opacity-[0.045] [background-image:linear-gradient(rgba(15,23,42,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.7)_1px,transparent_1px)] [background-size:48px_48px]" />

        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
            className="flex items-end justify-between border-b border-slate-900/15 pb-5"
          >
            <span className="text-sm font-medium text-slate-900">Skills</span>
          </motion.div>

          <div className="grid gap-10 py-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-20 lg:py-20">
            <motion.div style={{ y: titleY }} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.65 }}>
              <h2 className="max-w-2xl text-[clamp(3.4rem,8vw,7.8rem)] font-semibold leading-[0.84] tracking-[-0.08em] text-slate-900">
                Built for
                <span className="block text-indigo-600">the whole</span>
                system
              </h2>
            </motion.div>
            <motion.p initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }} className="max-w-lg border-l-2 border-indigo-500 pl-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              I work across product interfaces, backend services, data pipelines and the infrastructure that runs them. These are the tools I reach for most.
            </motion.p>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.55, delay: 0.12 }} className="relative mb-14 overflow-hidden border-y border-slate-900/10 py-7">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-white/90 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-violet-50/70 to-transparent" />
            <LogoLoop logos={majorSkills} speed={40} gap={52} logoHeight={44} pauseOnHover={true} scaleOnHover={true} />
          </motion.div>

          <div className="mb-6 flex items-baseline justify-between gap-6 text-sm">
            <p className="text-slate-500">By area</p>
            <p className="text-slate-400">Underlined tools open the project that uses them</p>
          </div>

          <motion.div style={{ x: indexX }} className="grid gap-x-12 border-t border-slate-900/20 lg:grid-cols-2">
            {skillGroups.map((group, index) => (
              <motion.div key={group.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.4, delay: index * 0.06 }} className="group border-b border-slate-900/15 py-6">
                <h3 className="text-2xl font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600 sm:text-3xl">{group.title}</h3>
                <SkillList skills={group.skills} className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Mobile composition: a vertical index designed for a narrow viewport. */}
      <div className="relative mx-auto w-full max-w-screen-xl sm:hidden">
        <motion.div style={{ x: glowX, y: gridY }} className="pointer-events-none absolute -right-32 top-20 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />

        <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5 }} className="relative flex items-end justify-between border-b border-slate-900/15 pb-4">
          <span className="text-sm font-medium text-slate-900">Skills</span>
        </motion.div>

        <motion.div style={{ y: titleY }} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: 0.08 }} className="relative pt-12">
          <h2 className="max-w-[19rem] text-[4.4rem] font-semibold leading-[0.82] tracking-[-0.09em] text-slate-900">
            Built for
            <span className="block text-indigo-600">the whole</span>
            system
          </h2>
          <p className="mt-8 max-w-[19rem] border-l-2 border-indigo-500 pl-4 text-[15px] leading-relaxed text-slate-600">Interfaces, APIs, data pipelines and the infrastructure under them.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.15 }} className="relative -mx-4 my-14 overflow-hidden border-y border-slate-900/10 bg-white/30 py-5">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white/85 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-indigo-50/75 to-transparent" />
          <LogoLoop logos={majorSkills} speed={28} gap={34} logoHeight={30} pauseOnHover={false} scaleOnHover={false} />
        </motion.div>

        <div className="relative">
          <p className="mb-1 text-sm text-slate-500">By area</p>
          <p className="mb-5 text-sm text-slate-400">Tap an underlined tool to see where I used it</p>

          <motion.div style={{ x: indexX }} className="border-t-2 border-slate-900">
            {skillGroups.map((group, index) => (
              <motion.div key={group.title} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ duration: 0.35, delay: index * 0.05 }} className="border-b border-slate-900/15 py-5">
                <h3 className="mb-2 text-xl font-semibold tracking-tight text-slate-900">{group.title}</h3>
                <SkillList skills={group.skills} className="text-[13px] leading-relaxed text-slate-600" />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
