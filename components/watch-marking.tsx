"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MarkingProgress } from "@/components/marking-progress";

/** For a report opened while another tab or an earlier visit is still being marked. */
export function WatchMarking() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [router]);
  return <MarkingProgress />;
}
