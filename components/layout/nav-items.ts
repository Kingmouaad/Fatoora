import { BillingIcon, CalendarIcon, ClientsIcon, DashboardIcon, InvoiceIcon } from "@/components/ui/icons";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", Icon: DashboardIcon },
  { href: "/invoices", label: "Invoices", Icon: InvoiceIcon },
  { href: "/clients", label: "Clients", Icon: ClientsIcon },
  { href: "/declaration", label: "Declaration", Icon: CalendarIcon },
  { href: "/billing", label: "Billing", Icon: BillingIcon },
];

/** Most specific path first: the first match wins. */
const HEADINGS = [
  ["/dashboard", "Dashboard", "This month's overview at a glance"],
  ["/invoices/new", "New invoice", "Build it on the left — preview updates live on the right"],
  ["/invoices/", "Invoice", "Exactly what your client receives"],
  ["/invoices", "Invoices", "Every invoice, newest first"],
  ["/clients", "Clients", "Your billing directory"],
  ["/declaration", "Monthly declaration", "One figure to declare on anae.dz"],
  ["/billing", "Billing & plan", "Manage your subscription and usage"],
  ["/settings", "Business details", "Printed on every invoice you issue"],
] as const;

export function headingFor(pathname: string) {
  const [, title, subtitle] = HEADINGS.find(([path]) => pathname.startsWith(path)) ?? HEADINGS[0];
  return { title, subtitle };
}
