import React, { useRef, useEffect, useCallback } from "react";

/**
 * LogoLoop — an infinite horizontal marquee of logo images.
 *
 * Props:
 *  logos       – array of { src, alt }
 *  speed       – pixels-per-second scroll speed (default 40)
 *  gap         – gap between logos in px (default 48)
 *  logoHeight  – height of each logo in px (default 40)
 *  pauseOnHover – pause the animation on hover (default false)
 *  scaleOnHover – scale logos on hover (default false)
 */
const LogoLoop = ({
  logos = [],
  speed = 40,
  gap = 48,
  logoHeight = 40,
  pauseOnHover = false,
  scaleOnHover = false,
}) => {
  const scrollerRef = useRef(null);
  const innerRef = useRef(null);
  const cloned = useRef(false);

  // Clone the logo set so we can loop seamlessly
  const setupClones = useCallback(() => {
    if (!innerRef.current || cloned.current) return;
    const inner = innerRef.current;
    const items = Array.from(inner.children);
    items.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      inner.appendChild(clone);
    });
    cloned.current = true;
  }, []);

  useEffect(() => {
    setupClones();
  }, [setupClones]);

  // Calculate duration based on speed and content width
  const itemCount = logos.length;
  const totalWidth = itemCount * (logoHeight * 1.5 + gap); // rough estimate
  const duration = totalWidth / speed;

  return (
    <div
      ref={scrollerRef}
      className="group relative flex overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 5%, black 95%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 5%, black 95%, transparent)",
      }}
    >
      <div
        ref={innerRef}
        className="flex shrink-0 items-center"
        style={{
          gap: `${gap}px`,
          animation: `logo-loop-scroll ${duration}s linear infinite`,
          ...(pauseOnHover ? {} : {}),
        }}
        onMouseEnter={(e) => {
          if (pauseOnHover) e.currentTarget.style.animationPlayState = "paused";
        }}
        onMouseLeave={(e) => {
          if (pauseOnHover) e.currentTarget.style.animationPlayState = "running";
        }}
      >
        {logos.map((logo, i) => (
          <img
            key={`${logo.alt}-${i}`}
            src={logo.src}
            alt={logo.alt}
            loading="lazy"
            style={{ height: `${logoHeight}px` }}
            className={`shrink-0 select-none object-contain transition-transform duration-300 ${
              scaleOnHover ? "hover:scale-125" : ""
            }`}
          />
        ))}
      </div>

      {/* Keyframes injected inline to avoid needing a global CSS file */}
      <style>{`
        @keyframes logo-loop-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(calc(-50% - ${gap / 2}px)); }
        }
      `}</style>
    </div>
  );
};

export default LogoLoop;
