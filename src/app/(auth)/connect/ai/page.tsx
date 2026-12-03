"use client";

import { Suspense } from "react";
import { ConnectAiView } from "@/features/connector";

// Suspense, because the view reads the `request` search param.
export default function ConnectAiPage() {
  return (
    <Suspense fallback={null}>
      <ConnectAiView />
    </Suspense>
  );
}
