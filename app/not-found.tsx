import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-lg font-semibold">Page not found</h1>
      <p className="text-muted">It does not exist, or it belongs to another account.</p>
      <Link href="/dashboard" className={buttonClass("primary")}>
        Back to dashboard
      </Link>
    </main>
  );
}
