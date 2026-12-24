"use client";

import { Button } from "@/components/ui/button";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="card mx-auto flex max-w-md flex-col items-center gap-4 p-10 text-center">
      <h2 className="text-base font-semibold">This page could not load</h2>
      <p className="text-muted">Your data is safe. Try again in a moment.</p>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
