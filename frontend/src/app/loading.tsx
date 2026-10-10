import { TabelaSkeleton } from "@/components/PageHeader";
import { StatCardsSkeleton } from "@/components/StatCards";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Carregando">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-border/50" />
      <StatCardsSkeleton />
      <TabelaSkeleton />
    </div>
  );
}
