export default function LoadingBlock({ label = 'Chargement' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-5" role="status" aria-live="polite">
      <span className="relative block h-10 w-10">
        <span className="absolute inset-0 animate-spin rounded-full border border-brass/20 border-t-brass" />
        <span className="absolute inset-2 animate-spin rounded-full border border-ivory/10 border-b-ivory/50 [animation-direction:reverse] [animation-duration:1.4s]" />
      </span>
      <p className="text-[0.625rem] uppercase tracking-[0.3em] text-ivory/45">{label}</p>
    </div>
  );
}
