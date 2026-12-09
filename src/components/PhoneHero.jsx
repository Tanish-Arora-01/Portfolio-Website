import React, { useEffect, useLayoutEffect, useRef } from "react";
import { useMotionValueEvent } from "framer-motion";
import { Link } from "react-scroll";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { HiArrowNarrowRight } from "react-icons/hi";
import SpotlightButton from "./SpotlightButton";
import { createTerminal } from "./laptopTerminal";
import laptopStill from "../assets/laptop-still.webp";

/*
  Phones get the laptop as a still render of the same model, with the live
  terminal pinned onto its screen. Scrolling lifts it to the middle of the
  page and zooms into the display. Like the 3D version on desktop, the
  display is a window: the still has its screen cut out, the terminal fades
  away mid-zoom, and the page behind it ("Step inside") is already there,
  growing with the screen until it is the page. No WebGL.
*/

// The display in the still, as fractions of the image: measured edge to edge
// from the render and grown 1px into the bezel, so the screen layer always
// covers the cut-out (and the model's ragged pixels along the screen edge).
// The bottom edge is a touch narrower: slight perspective.
const SCREEN = { left: 0.124271, top: 0.04561, width: 0.750729, height: 0.483298 };
const TUCK_LEFT = 0.01041; // bottom-left corner sits this far in (fraction of width)
const TUCK_RIGHT = 0.01096;
const SCREEN_CLIP = `polygon(0 0, 100% 0, ${(1 - TUCK_RIGHT) * 100}% 100%, ${TUCK_LEFT * 100}% 100%)`;

// Scroll phases (0 = top of the hero, 1 = where it unpins).
const LIFT_END = 0.32; // text fades and the laptop moves to the middle
const ZOOM_START = 0.28;
const ZOOM_END = 0.92; // display fills the viewport
const WALLPAPER_FADE = [0.42, 0.56]; // terminal fades, opening the window
const CONTENT_IN = [0.56, 0.7]; // then what is behind the screen comes up
const SCREEN_COVER = 0.9; // < 1: the content reaches full size just before the bezel leaves
const FADE_OUT = [0.94, 1]; // last traces of the bezel go before the hero unpins

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const range = (p, [a, b]) => clamp01((p - a) / (b - a));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const PhoneHero = ({ progress, reduceMotion }) => {
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const laptopRef = useRef(null);
  const screenRef = useRef(null);
  const termRef = useRef(null);
  const textRef = useRef(null);
  const insideRef = useRef(null);
  const insideClipRef = useRef(null);
  const geo = useRef(null);

  // Live terminal on the screen.
  useEffect(() => {
    const host = termRef.current;
    if (!host) return;
    const terminal = createTerminal({ reduceMotion });
    terminal.canvas.className = "block h-full w-full";
    terminal.canvas.setAttribute("aria-hidden", "true");
    host.appendChild(terminal.canvas);
    terminal.start(900);
    return () => {
      terminal.dispose();
      terminal.canvas.remove();
    };
  }, [reduceMotion]);

  // Untransformed layout, measured with offset* so transforms don't skew it.
  const measure = () => {
    const stage = stageRef.current;
    const el = laptopRef.current;
    if (!stage || !el) return;
    let x = 0;
    let y = 0;
    for (let n = el; n && n !== stage; n = n.offsetParent) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const sw = w * SCREEN.width;
    const sh = h * SCREEN.height;
    const cx = x + w * (SCREEN.left + SCREEN.width / 2);
    const cy = y + h * (SCREEN.top + SCREEN.height / 2);
    const vw = stage.clientWidth;
    // Centre on the area that is visible with the browser bars showing (svh),
    // but cover the full height they can collapse to (the lvh stage), so no
    // strip of the laptop is cut off when iOS Safari hides its toolbar.
    const visibleH = frameRef.current.clientHeight;
    const fullH = stage.clientHeight;
    const targetY = visibleH / 2;
    const reachY = Math.max(targetY, fullH - targetY) * 2;
    geo.current = {
      cx,
      cy,
      sw,
      sh,
      vw,
      visibleH,
      dx: vw / 2 - cx,
      dy: targetY - cy,
      // Just past covering the screen, so the bezel leaves it.
      zoom: Math.max(vw / sw, reachY / sh) * 1.08,
    };
  };

  const apply = (p) => {
    const g = geo.current;
    if (!g) return;
    const lift = ease(clamp01(p / LIFT_END));
    const zoomT = easeInOut(clamp01((p - ZOOM_START) / (ZOOM_END - ZOOM_START)));
    const s = 1 + (g.zoom - 1) * zoomT;
    laptopRef.current.style.transform = `translate3d(${g.dx * lift}px, ${g.dy * lift}px, 0) scale(${s})`;
    laptopRef.current.style.opacity = String(1 - range(p, FADE_OUT));
    screenRef.current.style.opacity = String(1 - range(p, WALLPAPER_FADE));

    // The page behind the display: kept centred on it and scaled with it, and
    // clipped to its shape so it only ever shows through the screen.
    const x = g.cx + g.dx * lift;
    const y = g.cy + g.dy * lift;
    const w = g.sw * s;
    const h = g.sh * s;
    const fill = Math.min(1, Math.min(w / g.vw, h / g.visibleH) / SCREEN_COVER);
    const inside = insideRef.current;
    inside.style.transform = `translate3d(${x - g.vw / 2}px, ${y - g.visibleH / 2}px, 0) scale(${fill})`;
    inside.style.opacity = String(range(p, CONTENT_IN));
    const l = x - w / 2;
    const t = y - h / 2;
    const r = x + w / 2;
    const b = y + h / 2;
    insideClipRef.current.style.clipPath = `polygon(${l}px ${t}px, ${r}px ${t}px, ${r - w * TUCK_RIGHT}px ${b}px, ${l + w * TUCK_LEFT}px ${b}px)`;
    const text = textRef.current;
    const tf = clamp01(p / (LIFT_END * 0.7));
    text.style.opacity = String(1 - tf);
    text.style.transform = `translate3d(0, ${-48 * tf}px, 0)`;
    text.style.pointerEvents = tf > 0.3 ? "none" : "auto";
  };

  useLayoutEffect(() => {
    const update = () => {
      measure();
      apply(progress.get());
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [progress]);

  useMotionValueEvent(progress, "change", apply);

  return (
    <div className="relative z-10 h-full md:hidden">
      {/* lvh: the stage reaches the bottom of the screen even after Safari's
          toolbar collapses; the layout inside stays on the svh height. */}
      <div ref={stageRef} className="sticky top-0 h-lvh w-full overflow-hidden">
        {/* Behind the laptop: the page "inside" the display, seen through its
            cut-out screen once the terminal fades. */}
        <div ref={insideClipRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <div
            ref={insideRef}
            className="absolute inset-x-0 top-0 flex h-svh origin-center flex-col items-center justify-center px-8 text-center opacity-0 will-change-transform"
          >
            <p className="text-[clamp(3rem,15vw,4.5rem)] font-semibold leading-none tracking-tighter text-slate-900">
              Step <span className="text-indigo-600">inside</span>
            </p>
            <p className="mt-5 max-w-[16rem] text-base font-light text-slate-500">
              Everything I&apos;ve built is in here. Keep scrolling.
            </p>
          </div>
        </div>
        <div ref={frameRef} className="mx-auto flex h-svh w-full max-w-screen-xl flex-col px-6 pt-24">
          <div ref={textRef} className="relative will-change-transform">
            <p
              style={{ animation: "fadeSlideUp 0.6s ease forwards" }}
              className="mb-4 text-sm font-medium text-indigo-600 opacity-0"
            >
              Computer Science at VIT Chennai
            </p>
            <h1
              style={{ animation: "fadeSlideUp 0.7s ease forwards", animationDelay: "0.12s" }}
              className="text-[clamp(3.6rem,17vw,5.6rem)] font-semibold leading-[0.84] tracking-[-0.08em] text-slate-900 opacity-0"
            >
              Tanish
              <span className="block text-indigo-600">Arora</span>
            </h1>
            <p
              style={{ animation: "fadeSlideUp 0.7s ease forwards", animationDelay: "0.24s" }}
              className="mt-6 max-w-[19rem] border-l-2 border-indigo-500 pl-4 text-base leading-relaxed text-slate-600 opacity-0"
            >
              Full Stack Developer building interfaces, APIs, data pipelines and
              the cloud systems behind them.
            </p>
            <div
              style={{ animation: "fadeSlideUp 0.7s ease forwards", animationDelay: "0.4s" }}
              className="mt-7 flex items-center gap-5 opacity-0"
            >
              <Link to="projects" smooth duration={700}>
                <SpotlightButton className="px-6 py-3.5 text-sm font-medium">
                  View my work
                  <HiArrowNarrowRight className="ml-2" />
                </SpotlightButton>
              </Link>
              <a href="https://github.com/Tanish-Arora-01" target="_blank" rel="noreferrer" aria-label="GitHub" className="text-slate-500 transition-colors hover:text-slate-900">
                <FaGithub size={20} />
              </a>
              <a href="https://www.linkedin.com/in/tanish-arora-1105ta" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="text-slate-500 transition-colors hover:text-slate-900">
                <FaLinkedin size={20} />
              </a>
            </div>
          </div>

          {/* The laptop peeks in from below the intro; scrolling brings it up. */}
          <div className="relative mt-10 flex justify-center">
            <div
              ref={laptopRef}
              style={{
                transformOrigin: `${(SCREEN.left + SCREEN.width / 2) * 100}% ${(SCREEN.top + SCREEN.height / 2) * 100}%`,
              }}
              className="relative w-[min(86vw,23rem)] will-change-transform"
            >
              <div
                style={{ animation: "fadeSlideUp 0.8s ease forwards", animationDelay: "0.5s" }}
                className="relative opacity-0"
              >
              <img
                src={laptopStill}
                alt=""
                width={960}
                height={934}
                fetchPriority="high"
                decoding="async"
                className="block h-auto w-full select-none drop-shadow-[0_30px_40px_rgba(49,46,129,0.22)]"
                draggable={false}
              />
              {/* The display: lavender wallpaper with the live terminal on top. */}
              <div
                ref={screenRef}
                className="absolute overflow-hidden bg-[linear-gradient(to_bottom,#ffffff_0%,#f1f0fe_45%,#9c9ef3_100%)]"
                style={{
                  left: `${SCREEN.left * 100}%`,
                  top: `${SCREEN.top * 100}%`,
                  width: `${SCREEN.width * 100}%`,
                  height: `${SCREEN.height * 100}%`,
                  clipPath: SCREEN_CLIP,
                }}
              >
                <div ref={termRef} className="absolute inset-0" />
                {/* Faint glass reflection */}
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0)_40%)]" />
              </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneHero;
