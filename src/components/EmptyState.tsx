interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300/90 bg-white/60 px-6 py-14 text-center">
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mb-4 text-teal-700"
        aria-hidden="true"
      >
        <rect x="10" y="12" width="44" height="42" rx="10" fill="#f2f0ea" stroke="#d6d3cd" strokeWidth="2" />
        <path d="M22 28H42" stroke="#a8a29e" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 36H34" stroke="#d6d3cd" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="46" cy="16" r="10" fill="#0f766e" />
        <path d="M42.2 16.2L44.8 18.8L50 13.6" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h3 className="text-base font-semibold text-stone-800">{title}</h3>
      <p className="mt-1 max-w-xs text-sm text-stone-500">{description}</p>
    </div>
  );
}
