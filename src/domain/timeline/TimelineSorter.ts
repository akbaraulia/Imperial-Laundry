export type SortableTimelineEntry = {
  id: string;
  occurredAt: Date;
  metadata?: Record<string, string | number | boolean | null>;
};

export function sortTimelineEntries<T extends SortableTimelineEntry>(entries: T[]) {
  return entries.sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime());
}
