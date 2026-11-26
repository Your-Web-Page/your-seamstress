import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <Empty className="min-h-56 rounded-[1.75rem] border border-dashed border-border bg-card p-8">
      <EmptyHeader>
        <EmptyTitle className="text-base">{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
