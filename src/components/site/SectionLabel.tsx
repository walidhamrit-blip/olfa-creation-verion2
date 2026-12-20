export default function SectionLabel({
  index,
  children,
  className = '',
  light = false,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
  light?: boolean;
}) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {index && <span className="font-display text-sm text-brass/70">{index}</span>}
      <span className={`h-px w-10 ${light ? 'bg-ebony/40' : 'bg-brass/40'}`} aria-hidden />
      <span className={`eyebrow ${light ? '!text-ebony/70' : ''}`}>{children}</span>
    </div>
  );
}
