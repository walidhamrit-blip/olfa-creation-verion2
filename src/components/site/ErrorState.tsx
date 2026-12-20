export default function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow mb-3">Une erreur est survenue</p>
      <p className="font-display text-2xl text-ivory">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 border border-brass/50 px-5 py-2.5 text-[0.625rem] uppercase tracking-[0.22em] text-brass transition-colors hover:bg-brass hover:text-ebony"
        >
          Réessayer
        </button>
      )}
    </div>
  );
}
