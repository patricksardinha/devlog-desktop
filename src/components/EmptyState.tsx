interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="text-center py-12 border border-dashed border-zinc-300 dark:border-zinc-700 rounded">
      <p className="font-medium text-zinc-700 dark:text-zinc-300">{title}</p>
      {description ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{description}</p>
      ) : null}
    </div>
  );
}
