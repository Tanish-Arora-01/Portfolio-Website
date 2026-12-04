import React, { Suspense, lazy, useMemo, useRef, useState } from "react";
import { FaPaperPlane } from "react-icons/fa";
import { ArrowUp, ArrowUpRight, Check, Copy, MapPin, X } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useAnimationControls,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { animateScroll } from "react-scroll";

// The 3D scene is code-split and only loaded when the section is close.
const ContactScene = lazy(() => import("./ContactScene"));

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;
const EMAIL = "tanisharora1105@gmail.com";
const EASE_OUT = [0.23, 1, 0.32, 1];
const EASE_DRAWER = [0.32, 0.72, 0, 1];
// The back sheet's resting pose (matches its translate/rotate classes below).
const BACK_SHEET = { x: 6, y: 8, rotate: 1.25 };

const links = [
  { label: "GitHub", handle: "Tanish-Arora-01", href: "https://github.com/Tanish-Arora-01" },
  { label: "LinkedIn", handle: "tanish-arora-1105ta", href: "https://www.linkedin.com/in/tanish-arora-1105ta/" },
  { label: "LeetCode", handle: "Tanish_1011", href: "https://leetcode.com/u/Tanish_1011/" },
];

// Ruled lines for the message, aligned to its line height (scroll with the text).
const RULE = "2.25rem";
const ruledPaper = {
  lineHeight: RULE,
  backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent calc(${RULE} - 1px), rgba(15, 23, 42, 0.12) calc(${RULE} - 1px), rgba(15, 23, 42, 0.12) ${RULE})`,
  backgroundAttachment: "local",
};

const Contact = () => {
  const sectionRef = useRef(null);
  const flightZoneRef = useRef(null);
  const nearView = useInView(sectionRef, { once: true, margin: "600px" });
  const reduced = useReducedMotion();

  const [loading, setLoading] = useState(false);
  const [flash, setFlash] = useState(null);
  const [copied, setCopied] = useState(false);
  const [signature, setSignature] = useState("");
  const [sent, setSent] = useState(false);
  const frontSheet = useAnimationControls();
  const backSheet = useAnimationControls();

  const today = useMemo(
    () => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date()),
    []
  );

  const showFlash = (type, message) => {
    setFlash({ type, message });
    setTimeout(() => setFlash(null), 4500);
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
      showFlash("error", "The form isn't working right now. Please email me instead.");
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
        showFlash("success", "Message sent. I'll get back to you soon.");
        setSent(true);
        setTimeout(() => setSent(false), 2000);
        await swapSheet(() => {
          form.reset();
          setSignature("");
        });
      } else {
        showFlash("error", "That didn't go through. Please check your details and try again.");
      }
    } catch (err) {
      setLoading(false);
      console.error("Form submit error:", err);
      showFlash("error", "Couldn't reach the server. Please try again.");
    }
  };

  // The written page lifts away and the sheet underneath becomes the new blank page.
  const swapSheet = async (clear) => {
    if (reduced) {
      await frontSheet.start({ opacity: 0, transition: { duration: 0.15 } });
      clear();
      await frontSheet.start({ opacity: 1, transition: { duration: 0.15 } });
      return;
    }
    await frontSheet.start({ y: -12, rotate: -1, opacity: 0, transition: { duration: 0.22, ease: EASE_OUT } });
    clear();
    backSheet.set({ opacity: 0 });
    frontSheet.set({ ...BACK_SHEET, opacity: 1 });
    backSheet.start({ opacity: 1, transition: { duration: 0.3, delay: 0.2, ease: EASE_OUT } });
    await frontSheet.start({ x: 0, y: 0, rotate: 0, transition: { duration: 0.4, ease: EASE_DRAWER } });
  };

  const reveal = (delay = 0) => ({
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.6, delay, ease: EASE_OUT },
  });

  return (
    <>
      <section
        ref={sectionRef}
        name="contact"
        className="relative z-10 flex min-h-svh w-full flex-col justify-center overflow-hidden px-6 pb-10 pt-24 text-foreground lg:pt-28"
      >
        {nearView && (
          <Suspense fallback={null}>
            <ContactScene sectionRef={sectionRef} anchorRef={flightZoneRef} reduced={reduced} />
          </Suspense>
        )}

        <div className="relative z-10 mx-auto w-full max-w-screen-xl">
          <motion.div
            {...reveal()}
            className="mb-12 flex items-end justify-between border-b border-slate-900/15 pb-4 lg:mb-16"
          >
            <span className="text-sm font-medium text-slate-900">Contact</span>
            <span className="flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4 text-indigo-600" />
              Chennai, India
            </span>
          </motion.div>

          <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            {/* Left: intro, the plane's resting spot, direct links */}
            <div className="flex flex-col">
              <motion.h2
                {...reveal()}
                className="text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-slate-900"
              >
                Send me
                <span className="block text-indigo-600">a note</span>
              </motion.h2>
              <motion.p {...reveal(0.06)} className="mt-6 max-w-md text-lg leading-relaxed text-slate-600">
                Working on something, hiring, or curious about a project I&apos;ve
                built? I&apos;d like to hear about it.
              </motion.p>

              {/* The paper plane rests here when the pointer is elsewhere. */}
              <div ref={flightZoneRef} className="h-36 w-full sm:h-44 lg:h-auto lg:min-h-40 lg:flex-1" aria-hidden="true" />

              <motion.ul {...reveal(0.1)} className="border-t border-slate-900/15">
                <li className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-900/15 py-4">
                  <span className="text-sm text-slate-500">Email</span>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="truncate text-[15px] font-medium text-slate-900 transition-colors duration-150 hover:text-indigo-600 sm:text-lg lg:text-base xl:text-lg"
                  >
                    {EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label={copied ? "Email copied" : "Copy email address"}
                    className="flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm text-slate-500 transition-[color,background-color,transform] duration-150 ease-out hover:bg-slate-900/5 hover:text-slate-900 active:scale-[0.97]"
                  >
                    <span className="relative h-4 w-4">
                      <Copy
                        className={`absolute inset-0 h-4 w-4 transition-[opacity,scale,filter] duration-150 ease-out ${
                          copied ? "scale-75 opacity-0 blur-[2px]" : "scale-100 opacity-100 blur-0"
                        }`}
                      />
                      <Check
                        className={`absolute inset-0 h-4 w-4 text-emerald-600 transition-[opacity,scale,filter] duration-150 ease-out ${
                          copied ? "scale-100 opacity-100 blur-0" : "scale-75 opacity-0 blur-[2px]"
                        }`}
                      />
                    </span>
                    <span className="hidden sm:inline" aria-live="polite">
                      {copied ? "Copied" : "Copy"}
                    </span>
                  </button>
                </li>
                {links.map(({ label, handle, href }) => (
                  <li key={label} className="border-b border-slate-900/15">
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="group grid grid-cols-[4.5rem_minmax(0,1fr)_auto] sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 py-4"
                    >
                      <span className="text-sm text-slate-500">{label}</span>
                      <span className="truncate text-[15px] font-medium text-slate-900 transition-colors duration-150 group-hover:text-indigo-600 sm:text-lg lg:text-base xl:text-lg">
                        {handle}
                      </span>
                      <ArrowUpRight className="mr-3 h-4 w-4 text-slate-400 transition-[color,transform] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                    </a>
                  </li>
                ))}
              </motion.ul>
            </div>

            {/* Right: the letter */}
            <motion.div {...reveal(0.08)} className="relative lg:self-start">
              {/* A second sheet underneath, slightly askew */}
              <motion.div
                aria-hidden="true"
                animate={backSheet}
                className="absolute inset-0 translate-x-1.5 translate-y-2 rotate-[1.25deg] rounded-md border border-slate-900/10 bg-white/70"
              />

              <motion.form
                animate={frontSheet}
                onSubmit={handleSubmit}
                className="relative rounded-md border border-slate-900/10 bg-white px-6 py-8 shadow-[0_1px_2px_rgba(15,23,42,0.06),0_24px_48px_-24px_rgba(15,23,42,0.25)] sm:px-10 sm:py-10"
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-slate-900/10 pb-4 text-sm text-slate-500">
                  <span>
                    To <span className="font-medium text-slate-800">Tanish Arora</span>
                  </span>
                  <span>{today}</span>
                </div>

                <div className="mt-8 text-lg leading-[2.4rem] text-slate-700">
                  <p>Hi Tanish,</p>
                  <p className="mt-3">
                    My name is{" "}
                    <InlineInput
                      name="name"
                      label="Your name"
                      placeholder="your name"
                      autoComplete="name"
                      className="w-[11rem]"
                      onChange={(e) => setSignature(e.target.value)}
                    />{" "}
                    and you can reply to me at{" "}
                    <InlineInput
                      name="email"
                      type="email"
                      label="Your email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="w-[14rem] max-w-full"
                    />
                  </p>
                </div>

                <label htmlFor="contact-message" className="sr-only">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  placeholder="What would you like to talk about?"
                  style={ruledPaper}
                  className="mt-4 block w-full resize-none bg-transparent text-lg text-slate-800 placeholder:text-slate-400 outline-none"
                />

                <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
                  <div className="text-lg text-slate-700">
                    <p>Thanks,</p>
                    <p
                      className="mt-1 min-h-[2rem] min-w-[8rem] font-serif text-2xl italic text-indigo-700"
                      aria-hidden="true"
                    >
                      {signature.trim() || <span className="text-slate-300">your name</span>}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || sent}
                    aria-busy={loading}
                    className={`group inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-sm font-medium text-white transition-[background-color,transform,opacity] duration-150 ease-out active:scale-[0.97] ${
                      sent ? "bg-emerald-600" : "bg-slate-900 hover:bg-indigo-600"
                    } ${loading ? "cursor-wait opacity-70" : ""}`}
                  >
                    <motion.span
                      key={sent ? "sent" : loading ? "sending" : "idle"}
                      initial={{ opacity: 0, filter: "blur(2px)" }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="flex items-center gap-2.5"
                    >
                      {sent ? "Sent" : loading ? "Sending…" : "Send note"}
                      {sent ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <FaPaperPlane
                          size={13}
                          className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      )}
                    </motion.span>
                  </button>
                </div>
              </motion.form>
            </motion.div>
          </div>

          {/* Footer */}
          <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-slate-900/15 pt-5 sm:flex-row sm:items-center">
            <span className="text-sm text-slate-500">
              © {new Date().getFullYear()} Tanish Arora. Built with React and Three.js.
            </span>
            <button
              type="button"
              onClick={() => animateScroll.scrollToTop({ duration: 900, smooth: "easeInOutQuart" })}
              className="group inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600"
            >
              Back to top
              <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Toast */}
      <AnimatePresence>
        {flash && (
          <motion.div
            key="toast"
            role="status"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="fixed inset-x-0 bottom-8 z-50 flex justify-center px-4"
          >
            <div className="flex items-center gap-3 rounded-full bg-slate-900 py-3 pl-3 pr-5 text-sm text-white shadow-[0_16px_40px_-16px_rgba(15,23,42,0.6)]">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  flash.type === "success" ? "bg-emerald-500" : "bg-red-500"
                }`}
              >
                {flash.type === "success" ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
              </span>
              {flash.message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// An input that sits inside a sentence, written on a line.
const InlineInput = ({ name, type = "text", label, placeholder, autoComplete, className = "", onChange }) => (
  <input
    id={`contact-${name}`}
    name={name}
    type={type}
    required
    aria-label={label}
    placeholder={placeholder}
    autoComplete={autoComplete}
    onChange={onChange}
    className={`inline-block border-b border-slate-300 bg-transparent px-1 align-baseline font-medium text-indigo-700 outline-none transition-colors duration-150 placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-500 [&:user-invalid]:border-red-400 ${className}`}
  />
);

export default Contact;
