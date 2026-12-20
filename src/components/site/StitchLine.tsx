import { motion, useReducedMotion } from 'framer-motion';

type StitchLineProps = {
  className?: string;
  delay?: number;
};

export default function StitchLine({ className = '', delay = 0 }: StitchLineProps) {
  const reduce = useReducedMotion();
  return (
    <svg
      className={`h-3 w-full ${className}`}
      viewBox="0 0 600 12"
      preserveAspectRatio="none"
      aria-hidden
    >
      <motion.line
        x1="0"
        y1="6"
        x2="600"
        y2="6"
        stroke="var(--color-brass)"
        strokeWidth="1"
        strokeDasharray="7 7"
        strokeLinecap="round"
        opacity="0.55"
        className="stitch-path"
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 0.55 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay }}
      />
    </svg>
  );
}
