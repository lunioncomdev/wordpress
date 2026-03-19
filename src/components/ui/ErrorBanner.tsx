interface ErrorBannerProps { message: string; onDismiss?: () => void; }

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  // Split on double newlines to separate main message from solution hints
  const [first, ...rest] = message.split('\n\n');
  const hasDetails = rest.length > 0;

  return (
    <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
      <div className="flex items-start gap-2">
        <span className="text-base leading-none mt-0.5 flex-shrink-0">⚠</span>
        <p className="flex-1 font-medium">{first}</p>
        {onDismiss && (
          <button onClick={onDismiss} className="text-red-400 hover:text-red-600 text-lg leading-none flex-shrink-0">×</button>
        )}
      </div>

      {hasDetails && (
        <div className="mt-2 ml-5 text-xs text-red-600 space-y-1">
          {rest.map((line, i) => (
            <p key={i} className="whitespace-pre-wrap leading-relaxed">{line}</p>
          ))}
        </div>
      )}
    </div>
  );
}
