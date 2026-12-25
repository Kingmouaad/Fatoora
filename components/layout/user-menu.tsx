"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { initials } from "@/lib/initials";

type UserMenuProps = { name: string; email: string };

/** Uses the browser's popover: Escape, outside click and focus return come for free. */
export function UserMenu({ name, email }: UserMenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    const { error } = await authClient.signOut();
    if (error) return setFailed(true);
    // A full page load also drops every page the browser kept in memory for this user.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load on purpose
    window.location.assign("/sign-in");
  }

  const item = "block w-full rounded-lg px-3 py-2 text-left max-sm:py-3.5 text-[13px] text-soft hover:bg-white/5";
  return (
    <>
      <button
        type="button"
        popoverTarget="user-menu"
        aria-label="Account menu"
        className="flex size-[34px] max-sm:size-11 flex-none items-center justify-center rounded-full border border-white/8 bg-linear-135 from-brand to-side text-[12.5px] font-semibold text-soft"
      >
        {initials(name)}
      </button>
      <div
        ref={menu}
        id="user-menu"
        popover="auto"
        className="fixed inset-auto top-[62px] right-4 m-0 w-60 rounded-xl border border-white/8 bg-card p-1.5 text-ink shadow-[0_20px_60px_rgba(0,0,0,.6)] sm:right-[30px]"
      >
        <div className="mb-1 border-b border-line px-3 py-2">
          <div className="truncate text-[13px] font-medium">{name}</div>
          <div className="truncate text-xs text-faint">{email}</div>
        </div>
        <Link href="/settings" onClick={() => menu.current?.hidePopover()} className={item}>
          Business details
        </Link>
        <button type="button" onClick={signOut} className={item}>
          Sign out
        </button>
        {failed && (
          <p role="alert" className="px-3 py-2 text-xs text-danger">
            Could not sign out. Try again.
          </p>
        )}
      </div>
    </>
  );
}
