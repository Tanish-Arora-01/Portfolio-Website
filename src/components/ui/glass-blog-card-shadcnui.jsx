import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaGithub, FaExternalLinkAlt } from "react-icons/fa";

export const GlassBlogCard = ({
  title,
  excerpt,
  tags = [],
  image,
  date,
  github,
  demo,
  disableGithub = false,
  demoDisabled = false,
  index = 0,
}) => {
  const cardRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white/50 backdrop-blur-xl shadow-lg shadow-black/5 transition-shadow duration-300 hover:shadow-xl hover:shadow-indigo-500/10"
    >
      {/* Spotlight gradient */}
      <div
        className="pointer-events-none absolute -inset-px z-10 opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(500px circle at ${mousePos.x}px ${mousePos.y}px, rgba(99,102,241,0.08), transparent 40%)`,
        }}
      />

      {/* Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={image}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Date badge */}
        <span className="absolute right-3 top-3 rounded-full bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600 backdrop-blur-md">
          {date}
        </span>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-1 flex-col p-5">
        <h3 className="mb-2 text-base font-semibold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600 line-clamp-2">
          {title}
        </h3>

        <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-500 line-clamp-4">
          {excerpt}
        </p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600"
              >
                {tag}
              </span>
            ))}
            {tags.length > 4 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                +{tags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Action links */}
        <div className="flex items-center gap-3 border-t border-slate-900/10 pt-3">
          {!disableGithub && github && (
            <a
              href={github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
            >
              <FaGithub size={14} />
              Code
            </a>
          )}
          {!demoDisabled && demo && demo !== "#" && (
            <a
              href={demo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-800"
            >
              <FaExternalLinkAlt size={11} />
              Live Demo
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default GlassBlogCard;
