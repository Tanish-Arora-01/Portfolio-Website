import React, { Suspense, lazy, useRef, useState } from "react";
import {
  FaGithub,
  FaLinkedin,
  FaPaperPlane,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";
import { ArrowUp, ArrowUpRight, Check, Copy, MapPin } from "lucide-react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { animateScroll } from "react-scroll";
import SpotlightButton from "./SpotlightButton";

// The 3D scene is code-split and only loaded when the section is close.
const ContactScene = lazy(() => import("./ContactScene"));

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const EMAIL = "tanisharora1105@gmail.com";
const EASE = [0.22, 1, 0.36, 1];

const socials = [
  { label: "GitHub", href: "https://github.com/Tanish-Arora-01", icon: FaGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/tanish-arora-1105ta/", icon: FaLinkedin },
  { label: "LeetCode", href: "https://leetcode.com/u/Tanish_1011/", icon: SiLeetcode },
];

const Contact = () => {
  const sectionRef = useRef(null);
  const flightZoneRef = useRef(null);
  const nearView = useInView(sectionRef, { once: true, margin: "600px" });
  const reduced = useReducedMotion();

  const [loading, setLoading] = useState(false);
  const [flash, setFlash] = useState(null);
  const [signal, setSignal] = useState(null); // tells the plane how the send went
  const [copied, setCopied] = useState(false);

  const showFlash = (type, message) => {
    setFlash({ type, message });
    setSignal({ type, id: Date.now() });
    setTimeout(() => setFlash(null), 5000);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!WEB3FORMS_KEY) {
      showFlash("error", "Form service unavailable — please try again later.");
      return;
    }

    const form = e.target;
    const formData = new FormData(form);
    formData.append("access_key", WEB3FORMS_KEY);

    try {
      setLoading(true);
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setLoading(false);

      if (data.success) {
        showFlash("success", "Message sent successfully — I'll get in touch soon.");
        form.reset();
      } else {
        showFlash("error", "Submission failed — please check your details.");
      }
    } catch (err) {
      setLoading(false);
      console.error("Form submit error:", err);
      showFlash("error", "Connection issue — please try once more.");
    }
  };

  return (
    <>
      <section
        ref={sectionRef}
        name="contact"
        className="relative z-10 flex min-h-svh w-full flex-col justify-center overflow-hidden px-6 pb-10 pt-24 text-foreground lg:pt-28"
      >
        <div className="pointer-events-none absolute -right-32 top-10 h-[28rem] w-[28rem] rounded-full bg-indigo-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-[26rem] w-[26rem] rounded-full bg-violet-400/10 blur-3xl" />

        {nearView && (
          <Suspense fallback={null}>
            <ContactScene
              sectionRef={sectionRef}
              anchorRef={flightZoneRef}
              signal={signal}
              loading={loading}
              reduced={reduced}
            />
          </Suspense>
        )}

        <div className="relative z-10 mx-auto w-full max-w-screen-xl">
          {/* Masthead */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
            className="mb-12 flex items-end justify-between border-b border-slate-900/15 pb-4 lg:mb-16"
          >
            <div className="flex items-center gap-4">
              <span className="font-mono text-xs font-semibold tracking-[0.3em] text-indigo-600">
                ✦
              </span>
              <span className="hidden h-px w-10 bg-indigo-500 sm:block" />
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                Contact
              </span>
            </div>
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 sm:text-xs">
              <MapPin className="h-3.5 w-3.5 text-indigo-600" />
              Chennai, India · IST
            </span>
          </motion.div>

          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
            {/* Left: pitch, flight zone, direct links */}
            <div className="flex flex-col">
              <motion.h2
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: EASE }}
                className="text-[clamp(3.2rem,8vw,6.5rem)] font-semibold leading-[0.88] tracking-[-0.065em] text-slate-900"
              >
                Let&apos;s build
                <br />
                something<span className="text-indigo-600">.</span>
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mt-6 max-w-md text-lg leading-relaxed text-slate-600"
              >
                Have a project in mind or just want to say hi? I&apos;m always open to
                discussing new ideas — send a note and watch it fly.
              </motion.p>

              {/* The paper plane loops around this empty zone. */}
              <div ref={flightZoneRef} className="h-40 w-full sm:h-48 lg:h-auto lg:min-h-48 lg:flex-1" aria-hidden="true" />

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
              >
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500">
                  Or reach me directly
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${EMAIL}`}
                    className="group inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900 underline decoration-indigo-500/30 decoration-2 underline-offset-[6px] transition-colors hover:text-indigo-600 hover:decoration-indigo-500 sm:text-xl"
                  >
                    {EMAIL}
                    <ArrowUpRight className="h-4 w-4 text-indigo-600 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/60 px-3 py-1.5 text-xs font-medium text-slate-600 backdrop-blur-md transition-colors hover:border-indigo-500/40 hover:text-indigo-600"
                    aria-live="polite"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {socials.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/50 px-4 py-2 text-sm font-medium text-slate-700 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-indigo-500/40 hover:bg-white/80 hover:text-indigo-600"
                    >
                      <Icon size={15} />
                      {label}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-opacity group-hover:opacity-100" />
                    </a>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right: form */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: EASE }}
              className="relative rounded-[2rem] border border-white/70 bg-white/60 p-6 shadow-[0_40px_100px_-45px_rgba(67,56,202,0.55)] backdrop-blur-xl sm:p-10"
            >
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-indigo-600">
                    New message
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                    Say hello
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-[0_12px_30px_-10px_rgba(79,70,229,0.8)]">
                  <FaPaperPlane size={16} />
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Your name" name="name" placeholder="Jane Doe" autoComplete="name" />
                  <Field label="Your email" name="email" type="email" placeholder="jane@company.com" autoComplete="email" />
                </div>
                <Field
                  label="Message"
                  name="message"
                  textarea
                  placeholder="Tell me about your project, role, or idea…"
                />

                <SpotlightButton
                  type="submit"
                  disabled={loading}
                  className="group w-full py-4 text-base font-semibold disabled:cursor-wait disabled:opacity-80"
                >
                  <span className="flex items-center justify-center gap-2">
                    {loading ? "Sending…" : "Send message"}
                    {!loading && (
                      <FaPaperPlane
                        className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                        size={14}
                      />
                    )}
                  </span>
                </SpotlightButton>
                <p className="text-center text-xs text-slate-400">
                  Goes straight to my inbox — no spam, no mailing lists.
                </p>
              </form>
            </motion.div>
          </div>

          {/* Footer */}
          <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-slate-900/15 pt-5 sm:flex-row sm:items-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400 sm:text-xs">
              © {new Date().getFullYear()} Tanish Arora · Built with React &amp; Three.js
            </span>
            <button
              type="button"
              onClick={() => animateScroll.scrollToTop({ duration: 900, smooth: "easeInOutQuart" })}
              className="group inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-600"
            >
              Back to top
              <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Toast notification */}
      <AnimatePresence>
        {flash && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={{ type: "spring", damping: 22, stiffness: 300 }}
            className="fixed bottom-8 left-1/2 z-50 w-[90%] max-w-md -translate-x-1/2"
          >
            <div
              className={`relative overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl ${
                flash.type === "success" ? "border-sky-400/30 bg-slate-900/90" : "border-red-400/30 bg-slate-900/90"
              }`}
            >
              <div className="flex items-center gap-3 px-5 py-4">
                <div
                  className={`flex-shrink-0 rounded-full p-2 ${
                    flash.type === "success" ? "bg-sky-400/15 text-sky-400" : "bg-red-400/15 text-red-400"
                  }`}
                >
                  {flash.type === "success" ? <FaCheckCircle size={18} /> : <FaTimesCircle size={18} />}
                </div>
                <p className="text-sm font-medium text-slate-100">{flash.message}</p>
              </div>
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 5, ease: "linear" }}
                className={`absolute bottom-0 left-0 h-[2px] w-full origin-left ${
                  flash.type === "success" ? "bg-sky-400/70" : "bg-red-400/70"
                }`}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const Field = ({ label, name, type = "text", placeholder, textarea = false, autoComplete }) => {
  const id = `contact-${name}`;
  const className =
    "w-full rounded-xl border border-slate-900/10 bg-white/70 px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500/50 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";
  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </label>
      {textarea ? (
        <textarea id={id} name={name} rows={5} required placeholder={placeholder} className={`${className} resize-none`} />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          required
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={className}
        />
      )}
    </div>
  );
};

export default Contact;
