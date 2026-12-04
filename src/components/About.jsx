import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-scroll";

const principles = [
  {
    title: "Make complexity feel quiet",
    description:
      "The best interface is the one that lets the work speak. I care about clear flows, fast feedback, and details that reward a second look.",
  },
  {
    title: "Stay close to the metal",
    description:
      "I like knowing what happens underneath the UI: the data model, the API, how it deploys, how it is monitored, and where the last few milliseconds go.",
  },
  {
    title: "Ship, then sharpen",
    description:
      "A working first version creates better questions. I build in small loops, measure what matters, and keep improving the parts users actually feel.",
  },
];

// Drop a portrait at src/assets/me.jpg (or .png / .webp) and it appears
// beside the intro. Without one nothing renders and nothing is requested.
const PHOTO = Object.values(
  import.meta.glob("../assets/me.{jpg,jpeg,png,webp}", { eager: true, query: "?url", import: "default" })
)[0];

const Portrait = () => {
  if (!PHOTO) return null;
  return (
    <figure className="w-24 shrink-0 sm:w-32">
      <img
        src={PHOTO}
        alt="Tanish Arora"
        width={256}
        height={320}
        decoding="async"
        className="aspect-[4/5] w-full -rotate-2 rounded-2xl object-cover shadow-[0_18px_40px_-18px_rgba(49,46,129,0.45)] ring-1 ring-slate-900/10 transition-[rotate,scale] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:rotate-0 hover:scale-[1.03] motion-reduce:transition-none"
      />
    </figure>
  );
};

const About = () => {
  return (
    <section
      name="about"
      className="relative flex min-h-svh w-full items-center overflow-hidden px-6 py-24 text-foreground lg:py-32"
    >
      <div className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-violet-400/10 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-screen-xl">
        {/* Editorial masthead */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          className="mb-16 flex items-end justify-between border-b border-slate-900/15 pb-4"
        >
          <span className="text-sm font-medium text-slate-900">About</span>
        </motion.div>

        <div className="grid gap-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:gap-24">
          {/* Main statement */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <h2 className="max-w-3xl text-[clamp(3.4rem,8vw,7.8rem)] font-semibold leading-[0.88] tracking-[-0.075em] text-slate-900">
              I build things
              <span className="block text-indigo-600">that hold up</span>
            </h2>

            <div className="mt-12 flex max-w-xl flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
              <Portrait />
              <p className="border-l-2 border-indigo-500 pl-5 text-lg leading-relaxed text-slate-600 sm:pl-7 sm:text-xl">
                I&apos;m Tanish, a Computer Science student at VIT Chennai. I like
                taking complicated systems and turning them into products that
                feel simple to use.
              </p>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                to="contact"
                smooth
                duration={700}
                className="group inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
              >
                Start a conversation
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>

          {/* Principles rail: intentionally open, not card-based */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="self-end"
          >
            <div className="mb-6 flex items-center justify-between border-b border-slate-900/15 pb-3">
              <span className="text-sm text-slate-500">
                How I work
              </span>
            </div>

            <div>
              {principles.map((principle, index) => (
                <motion.article
                  key={principle.title}
                  initial={{ opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.18 + index * 0.1 }}
                  className="group border-b border-slate-900/15 py-7 first:pt-2"
                >
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600 sm:text-2xl">
                      {principle.title}
                    </h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
                      {principle.description}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </motion.div>
        </div>

        {/* A loose status line gives the section an ending, not another panel. */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-20 border-t border-slate-900/15 pt-5 text-sm text-slate-500"
        >
          <p>
            Lately I&apos;ve been digging into{" "}
            <span className="font-medium text-slate-800">distributed systems</span>,{" "}
            <span className="font-medium text-slate-800">generative AI</span> and{" "}
            <span className="font-medium text-slate-800">interface design</span>.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
