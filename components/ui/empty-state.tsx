import Link from "next/link";
import { buttonClass } from "./button";

type EmptyStateProps = { title: string; href: string; action: string; children: React.ReactNode };

export function EmptyState({ title, href, action, children }: EmptyStateProps) {
  return (
    <div className="card mx-auto flex max-w-md flex-col items-center gap-3 p-10 text-center">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mb-2 text-muted">{children}</p>
      <Link href={href} className={buttonClass("primary")}>
        {action}
      </Link>
    </div>
  );
}
