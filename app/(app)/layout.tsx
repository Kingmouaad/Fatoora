import { Sidebar, TabBar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { getAccount } from "@/server/account";
import { requireUser } from "@/server/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { plan, usage } = await getAccount(user.id);
  return (
    <div className="flex min-h-dvh">
      <Sidebar plan={plan} invoicesThisMonth={usage.invoicesThisMonth} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar plan={plan} userName={user.name} userEmail={user.email} />
        <main className="flex-1 px-4 pt-5 pb-28 sm:p-[30px] max-lg:pb-28">{children}</main>
      </div>
      <TabBar />
    </div>
  );
}
