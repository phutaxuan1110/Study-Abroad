import { Suspense } from "react";
import { ExploreView } from "@/components/explore-view";
import { Skeleton } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <ExploreView initialTab="universities" />
    </Suspense>
  );
}
