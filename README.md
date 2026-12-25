# Fatoora

Invoicing for Algerian auto-entrepreneurs (ANAE). You add clients, write an invoice while a real French
**FACTURE** updates next to it, follow what is paid, and get one figure to declare each month.

This README is also a lesson. It explains how the project is built and **why**, using the real code.

- [1. What it does](#1-what-it-does)
- [2. Run it on your computer](#2-run-it-on-your-computer)
- [3. The stack, and why](#3-the-stack-and-why)
- [4. Folder structure](#4-folder-structure)
- [5. Data model](#5-data-model)
- [6. How the components work together](#6-how-the-components-work-together)
- [7. One click, traced end to end](#7-one-click-traced-end-to-end)
- [8. SOLID in this project](#8-solid-in-this-project)
- [9. DRY, KISS, Law of Demeter, YAGNI](#9-dry-kiss-law-of-demeter-yagni)
- [10. How auth works](#10-how-auth-works)
- [11. How GSAP is used](#11-how-gsap-is-used)
- [12. How the project was built](#12-how-the-project-was-built)
- [13. Exercises](#13-exercises)

## 1. What it does

| Screen | What you can do |
| --- | --- |
| Dashboard | See six months of turnover as piles of paper (one sheet = one invoice), what is unpaid, the days before the ANAE deadline, free usage |
| Invoices | List, filter by status, open one, mark one as paid without opening it |
| Invoice editor | Edit lines with a live FACTURE preview, save a draft, issue it (small screens switch between Edit and Preview) |
| Invoice page | See the rubber stamp (ÉMISE, PAYÉE, ANNULÉE), mark as paid / unpaid, cancel, use as template, export as PDF (Pro) |
| Clients | Add, edit and delete in a side panel |
| Declaration (Pro) | The month's total to declare, with a copy button |
| Billing | Free: 5 invoices a month and 3 clients. Pro: no limits |
| Business details | The seller's name, NIF, NIS, ANAE card and address (menu at the top right) |

### What is only a demo

- **Payment.** "Upgrade to Pro" only changes a value in the database. No money moves and no card is asked for.
- **Email.** Fatoora never emails an invoice. "Issue" locks it; you send the PDF yourself.
- **Email verification and password reset** are not included: both need an email service.
- **Priority support** is on the design's Pro card but does not exist.

### Check the tax rules with an accountant

These rules come from the **design prototype**, not from a legal source. Nobody has verified them:

- a 1% *droit de timbre*, added to every invoice and rounded to the nearest whole dinar;
- the text "TVA non applicable — art. 282 du CIDTA";
- the deadline on the 20th of the month;
- turnover = the total of Sent and Paid invoices, *droit de timbre* included, by issue date.

**Ask an accountant before you use any of this for real.**

## 2. Run it on your computer

You need [Node.js 22](https://nodejs.org) and [Docker Desktop](https://www.docker.com/products/docker-desktop/) (running).

```bash
npm install                 # 1. download the libraries
cp .env.example .env        # 2. create your local settings
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
                            # 3. paste the result in .env as BETTER_AUTH_SECRET
npm run db:up               # 4. start Postgres in Docker
npx prisma generate         # 5. create the typed database client
npm run db:migrate          # 6. create the tables
npm run db:seed             # 7. add the demo data
npm run dev                 # 8. open http://localhost:3002
```

Demo login: **`demo@fatoora.example`** / **`demo-fatoora`**. Every name and number in the demo data is invented.
The sign-in page has a button that uses this account. It only works after step 7.

### What Docker does here

Postgres is a separate program: a server that stores the data. Instead of installing it on Windows, Docker runs
it in an isolated box called a **container**, described in `docker-compose.yml`.

```yaml
ports:
  - "127.0.0.1:5442:5432"   # your computer's port 5442 -> port 5432 inside the container
volumes:
  - pgdata:/var/lib/postgresql/data
```

- The app connects to `127.0.0.1:5442` (see `DATABASE_URL` in `.env`). `127.0.0.1` means only your computer can.
- The **volume** `pgdata` keeps the data on your disk. You can stop or even remove the container and keep the data.
- `docker compose stop` stops it, `npm run db:up` starts it again.
- `docker compose down -v` deletes the data too. Use it only when you want to start from zero.

### Other commands

| Command | What it does |
| --- | --- |
| `npm test` | Fast tests of the pure rules (money, dates, limits, validation) |
| `npm run test:db` | Tests that need the database: concurrency, snapshots, ownership |
| `npm run lint` / `npm run typecheck` | Find mistakes without running the app |
| `npm run build` then `npm start` | The production version, on the same port |

`npm audit` reports issues inside the Prisma 7 **command-line tool** (`mysql2`, `effect`). It is a development
tool, and this app uses neither MySQL nor that code. Prisma 8 fixes them, but Better Auth 1.7 only supports up to Prisma 7.

## 3. The stack, and why

| Tool | Job | Why |
| --- | --- | --- |
| Next.js 16 (App Router) | Pages and server code | A page can read the database directly, so there is no separate API to write |
| TypeScript (strict) | Types | A wrong field name is an error in the editor, not in production |
| PostgreSQL | Storage | Transactions, row locks and unique constraints, which invoice numbers need |
| Prisma 7 | Talks to Postgres | Typed queries, and migrations that record every change of the tables |
| Better Auth | Accounts and sessions | Password hashing and session cookies are easy to get wrong alone |
| Zod | Validates input | One schema gives both the runtime check and the TypeScript type |
| Tailwind CSS 4 | Styles | The style sits next to the markup; colours are defined once in `app/globals.css` |
| GSAP | Animation | Precise sequences, and `useGSAP` cleans up by itself |

There is no state library, no component library, no chart library and no PDF library. The browser and React were enough.

## 4. Folder structure

```text
app/                       URLs. Each page.tsx loads data and composes components
  (auth)/                  sign-in, sign-up          (a folder in brackets is not part of the URL)
  (app)/                   screens with the sidebar; layout.tsx, loading.tsx, error.tsx
  (print)/                 the invoice alone, for printing
  api/auth/[...all]/       the endpoints of Better Auth
  globals.css              colours, shared styles, print rules
actions/                   Server Actions: the only doors the browser can use to change data
  run-action.ts            the steps every action shares
server/                    everything that touches the database or the session
  db.ts, auth.ts, session.ts
  account.ts               plan, usage, and the per-user lock
  invoices.ts, clients.ts, profile.ts
lib/                       pure rules: no database, no React
  money.ts, invoice-math.ts, dates.ts, plan.ts, invoice-status.ts, turnover.ts
  schemas.ts, types.ts
components/
  ui/                      small generic pieces: Button, Field, StatusPill…
  layout/                  Sidebar, Topbar, UserMenu
  motion/                  Reveal, AnimatedMoney
  dashboard/ invoice/ clients/ declaration/ billing/ settings/ auth/
prisma/                    schema.prisma, migrations/, seed.ts
tests/unit/, tests/db/
```

**Why this split?** By *what is allowed to know what*:

```text
components → actions → server → database
     ↘          ↓         ↙
              lib   (knows nobody)
```

- `lib/` is easy to test because it only takes values and returns values.
- Every file in `server/` that reads data starts with `import "server-only"`. If a browser component imports it by
  mistake, the build fails. The database code cannot leak to the browser.
- Components never import Prisma. If you change a table, you fix `server/`, not 30 components.

## 5. Data model

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Account : "signs in with"
    User ||--o| BusinessProfile : "sells as"
    User ||--o{ Client : owns
    User ||--o{ Invoice : owns
    Client ||--o{ Invoice : "is billed by"
    Invoice ||--|{ InvoiceLine : contains

    User {
        string id PK
        string email UK
        enum plan "FREE or PRO"
    }
    BusinessProfile {
        string userId PK
        string name
        string nif
        string nis
        string anae
    }
    Client {
        string id PK
        string userId FK
        string name
        string nif
    }
    Invoice {
        string id PK
        string userId FK
        string clientId FK
        int year
        int sequence
        enum status
        date issueDate
        bigint total "centimes"
        json sellerSnapshot
        json clientSnapshot
    }
    InvoiceLine {
        string id PK
        string invoiceId FK
        int position
        int quantity "hundredths"
        bigint unitPrice "centimes"
    }
```

The full schema is in `prisma/schema.prisma`.

- **User, Session, Account, Verification** belong to Better Auth. We add one column, `plan`. It is *not* declared to
  Better Auth, so nobody can sign up with `plan: "PRO"`.
- **BusinessProfile** is one-to-one with User, so its primary key *is* `userId`. The row exists only when the form is
  complete, so "can this user issue?" is just "does the row exist?".
- **Client** belongs to one user. Index on `userId`, because every query filters by it.
- **Invoice** is the centre. Its design choices are below.
- **InvoiceLine** has a `position`, because a database does not promise to return rows in the order you added them.

### Choices worth learning from

**Money is an integer.** In JavaScript `0.1 + 0.2` is `0.30000000000000004`. So amounts are whole **centimes**:
85 000,00 DA is `8500000`. The columns are `BigInt`, because a normal database integer stops near 21 million dinars.

**The number is two columns, not one text.** `year` and `sequence` are stored; `FAC-2026-014` is built by
`invoiceNumber()` in `lib/invoice-status.ts`. The database guarantees there is no duplicate:

```prisma
@@unique([userId, year, sequence])
```

**Snapshots.** When an invoice leaves Draft, we copy the seller and client details into `sellerSnapshot` and
`clientSnapshot`. If the client moves next year, the old invoice still shows the old address. Drafts have no
snapshot, so they always show the current details.

**Totals are stored too**, although we could recalculate them. An issued invoice must not change if the rule in the
code changes one day.

**Invoices are never deleted, only cancelled**, so the numbers have no hole. A client who has invoices cannot be
deleted either (`onDelete: NoAction`, plus a clear message from `deleteClient`).

**Indexes follow the questions we ask.** `[userId, issueDate]` for "this month's turnover", `[userId, createdAt]` for
"how many invoices were created this month?".

## 6. How the components work together

```mermaid
flowchart TD
    subgraph Server["Server components"]
        Layout["app/(app)/layout.tsx"]
        Page["app/(app)/invoices/new/page.tsx"]
    end
    subgraph Client["Client components (browser)"]
        Topbar
        Sidebar
        Reveal
        Editor["InvoiceEditor<br/>owns the form state"]
        Lines["LineItemsEditor"]
        Totals["TotalsSummary"]
        Doc["InvoiceDocument"]
    end
    Layout -->|"plan, usage"| Sidebar
    Layout -->|"plan, name"| Topbar
    Layout --> Page
    Page --> Reveal --> Editor
    Page -->|"clients, seller, number"| Editor
    Editor -->|"lines"| Lines
    Lines -->|"onChange(newLines)"| Editor
    Editor -->|"totals"| Totals
    Editor -->|"lines, totals, client"| Doc
    Editor -->|"save"| Action["saveInvoiceAction"]
```

**Server or client component?** Server is the default: it can read the database and sends no JavaScript. A component
becomes a client component (`"use client"`) only when it needs state, a click, or animation. `InvoiceTable` is server
code. `InvoiceEditor` must be client code, because it reacts to every key you press.

`InvoiceDocument` has no `"use client"` and no state, so it works on **both** sides: in the live preview, on the
invoice page, on the print page and next to the sign-in form. One document, four places, always identical.
Only the stamp inside it is a small client component, because it moves.

**Data goes down, events go up.** `LineItemsEditor` never changes the lines. It calls `onChange(newLines)` and its
parent decides. There is one owner of the state, so two parts of the screen can never disagree.

**Derive, do not store.** `InvoiceEditor` keeps only what the user typed. Totals are calculated on each render:

```tsx
// components/invoice/invoice-editor.tsx
const totals = calculateTotals(lines);
```

If totals were a second `useState`, one day somebody would update the lines and forget the totals.

**The URL is state too.** The chosen month (`/declaration?month=2026-11`) and the status filter live in the URL. They
survive a refresh, and the server can read them.

## 7. One click, traced end to end

You press **Issue invoice**.

1. **Component.** After you confirm, `save(true)` in `components/invoice/invoice-editor.tsx` sends the client, the date and the lines.
   It does **not** send the totals.
2. **Hook.** `useAction` (`components/ui/use-action.ts`) runs the action and remembers "pending" and errors.
3. **Server Action.** `saveInvoiceAction` in `actions/invoices.ts`. The browser makes a POST request; anyone can
   imitate that request, so from here nothing is trusted.
4. **Auth.** `runAction` (`actions/run-action.ts`) calls `requireUser()`. No session: redirect to `/sign-in`.
5. **Validation.** The same function runs the Zod schema. `"85000.50"` becomes the integer `8500050`. An unknown field,
   such as a fake `total`, is dropped.
6. **Business rules, in one transaction.** `saveInvoice` in `server/invoices.ts`:

   ```ts
   return withUserLock(userId, async (tx, plan) => {
     await requireOwnClient(tx, userId, input.clientId);              // is it YOUR client?
     // … checks the Free limit, picks the next number, recalculates totals, inserts
     if (issue) await moveTo(tx, userId, invoiceId, "SENT");          // copies the snapshots
     return invoiceId;
   });
   ```

7. **Prisma** writes to Postgres. If any step throws, **nothing** is saved.
8. **Refresh.** `revalidatePath("/", "layout")` tells Next.js that its pages are out of date, so the sidebar counter
   and the dashboard are correct too. A new invoice then opens at `/invoices/<id>`.

### Why the lock?

Imagine a Free user with 4 invoices who sends two requests at the same instant:

```text
without a lock                         with withUserLock()
A: count → 4, ok                       A: lock, count → 4, insert, unlock
B: count → 4, ok                       B:       …waits…            count → 5, refused
A: insert   B: insert  → 6 invoices!
```

`withUserLock` in `server/account.ts` locks the user's row with `SELECT … FOR NO KEY UPDATE`. One user's changes run
one after the other; other users never wait. The same lock makes numbers sequential and protects the client limit. The
unique constraint is the second safety net. `tests/db/isolation.test.ts` proves it by sending 12 requests at once.

## 8. SOLID in this project

SOLID was written for object-oriented classes. React uses functions, so some letters fit loosely. The ideas still help.

### S — Single responsibility: one reason to change

```ts
// lib/invoice-math.ts — changes only if the rule changes
export function droitDeTimbre(subtotal: number): number {
  return Math.round(subtotal / 10_000) * 100;
}
```

`InvoiceDocument` changes if the *look* changes; `server/invoices.ts` if the *storage* changes.

- **Prevents:** breaking the tax calculation while moving a table column.
- **Without it:** `subtotal * 0.01` is written inside the JSX. To test it, you must render a page.

### O — Open for extension, closed for modification

```ts
// lib/invoice-status.ts
const NEXT: Record<InvoiceStatus, readonly InvoiceStatus[]> = {
  DRAFT: ["SENT", "CANCELLED"],
  SENT: ["PAID", "CANCELLED"],
  PAID: ["SENT"],
  CANCELLED: [],
};
```

A new allowed move is one entry in this table. `canMoveTo` and the server code do not change.

- **Prevents:** forgetting one of five `if (status === …)` spread over the code.
- **Without it:** `if (from === "DRAFT" && to === "SENT" || from === "SENT" && …)`, longer every month.
- **Honestly:** a brand-new *status* also needs a label, a colour and a migration. TypeScript lists the missing places
  for you, because `Record<InvoiceStatus, …>` must be complete.

### L — Liskov substitution: a replacement must keep the promise

```tsx
// components/ui/button.tsx
type ButtonProps = React.ComponentProps<"button"> & { variant?: Variant };
```

`Button` accepts everything a real `<button>` accepts (`onClick`, `disabled`, `aria-label`…), so it can replace one
anywhere without a surprise.

- **Prevents:** a "button" that silently ignores `disabled`.
- **Without it:** `function Button({ text, onClick })`, and you rewrite it the first time you need `type="submit"`.
- **Honestly:** Liskov is about class inheritance, and there is none here. This is the same spirit, not the exact rule.

### I — Interface segregation: ask only for what you use

```tsx
// components/invoice/status-actions.tsx
type StatusActionsProps = { invoiceId: string; status: InvoiceStatus };
```

It could receive the whole invoice, but it needs two values.

- **Prevents:** sending unneeded data to the browser, and changes elsewhere breaking this component.
- **Without it:** `{ invoice: InvoiceDetails }`: to test two buttons you must invent lines, totals, a seller and a client.

### D — Dependency inversion: depend on a role, not on a detail

```ts
// actions/run-action.ts
export async function runAction<S extends z.ZodType, T>(
  schema: S,
  input: unknown,
  work: (userId: string, data: z.output<S>) => Promise<T>,
): Promise<ActionResult<T>>
```

`runAction` does not know clients or invoices. It receives `work` and only knows its shape.

- **Prevents:** one general function that imports every feature.
- **Without it:** seven actions that each copy the session check, the validation and the error handling.
- **Honestly:** this is *not* applied everywhere. `server/invoices.ts` imports Prisma directly. An interface
  `InvoiceRepository` with a single implementation would add a file and solve no problem we have.

## 9. DRY, KISS, Law of Demeter, YAGNI

### DRY — Don't Repeat Yourself

One **rule** lives in one place. The live preview and the server use the same function:

```ts
// components/invoice/invoice-editor.tsx (browser)     // server/invoices.ts (server)
const totals = calculateTotals(lines);                 ...calculateTotals(input.lines),
```

**Without it:** two versions of the 1% rule. One day only one is changed, and the client sees 145 440 while the
database says 145 441.

DRY is about *knowledge*, not about code that looks alike. See the conflict at the end of this section.

### KISS — Keep It Simple

The side panel is the browser's own `<dialog>`:

```tsx
// components/clients/client-panel.tsx
dialog.current?.showModal();
```

The browser keeps the keyboard focus inside, handles Escape and dims the page. In the same way, "Export PDF" is a page
with print styles plus the browser's "Save as PDF".

**Without it:** a modal library and a PDF library to install, learn and update. The cost of our choice: the user must
click "Save as PDF" in the print window, and a Free user can always print a web page with Ctrl+P. We hide the export
*page*, not the browser's own feature.

### Law of Demeter — talk to your neighbours, not to strangers

Give a component the values it needs. Do not make it walk through nested objects.

```tsx
// app/(app)/layout.tsx
<Sidebar plan={plan} invoicesThisMonth={usage.invoicesThisMonth} />
```

**Without it:** `<Sidebar account={account} />`, and inside it `account.usage.invoicesThisMonth`. The sidebar now
depends on the shape of `account`, and `usage` cannot be renamed without opening the sidebar.

It is a guide, not a police rule: `InvoiceDocument` receives a `seller` object and reads `seller.name`, because a
seller is one real thing it must print. Seven separate `sellerX` props would be worse.

### YAGNI — You Aren't Gonna Need It

Do not build for an imagined future. Pro is one column and one update:

```ts
// server/account.ts
export async function setPlan(userId: string, plan: Plan): Promise<void> {
  await db.user.update({ where: { id: userId }, data: { plan } });
}
```

**Without it:** a `PaymentProvider` interface, a `Subscription` table and webhooks, all guessed before choosing a
provider, and probably guessed wrong.

### When two principles disagree

The dashboard and the declaration both show a list of invoices. **DRY** says: use `InvoiceTable` for both. **KISS**
says: look closer. The table has links, a date, column titles and a mobile version. The declaration list is a simple
summary with a total at the bottom. One shared component would need `showDate`, `showLinks`, `showHeader`, `footer`…

We chose KISS. `components/declaration/declaration-report.tsx` has its own short list. What we *did* share is the
knowledge: `StatusPill` for the colours, `formatMoney` for the amounts, `findRows` for the query. The price is that a
design change to list rows may have to be made twice.

## 10. How auth works

1. **Sign up.** `components/auth/auth-form.tsx` calls `authClient.signUp.email(...)`, which posts to
   `/api/auth/...`. Better Auth stores a **hash** of the password, never the password.
2. **Session.** It creates a row in `session` and sends a cookie. The cookie is `httpOnly`: JavaScript cannot read it.
3. **Every page and every action** calls `requireUser()` from `server/session.ts`. It checks the cookie against the
   database, and React's `cache()` makes sure this happens once per request.
4. **Being signed in is not enough.** Every query also filters by owner:

   ```ts
   db.invoice.findFirst({ where: { id, userId } })
   ```

   If you guess another person's invoice id, you see "Page not found": you do not even learn that it exists.

The check is in each page and action, not only in the layout, because Next.js does not run the layout again on every
navigation. In production Better Auth also limits repeated sign-in attempts (they get status 429).

A detail: because pages stream behind `loading.tsx`, "Page not found" is displayed with HTTP status 200. The content
is still protected.

## 11. How GSAP is used

- `components/motion/reveal.tsx` wraps a page. Elements with `data-reveal` fade up one after the other, and usage bars
  (`data-bar`) grow.
- `components/motion/animated-money.tsx` counts up to an amount, or from the old amount to the new one.
- `components/dashboard/turnover-chart.tsx` drops the sheets onto their piles.
- `components/invoice/stamp.tsx` lands the stamp on the FACTURE, on opening and at each change of status.
- `components/clients/client-panel.tsx` slides the panel in and out.

Three rules keep it safe:

1. **Nothing is hidden in CSS.** The HTML is visible, and `gsap.from(...)` animates *from* hidden. If the scripts do
   not load, you still see the content.
2. **Respect the user.** Animations live inside `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`. If
   the system asks for less motion, they do not run.
3. **Clean up.** `useGSAP` cancels every animation it created when the component disappears. With a plain `useEffect`,
   you must remember to do it yourself.

## 12. How the project was built

1. **Read the whole design first.** It was a single HTML prototype. It had five screens, but no invoice list, no save
   button, no sign-in and no page for the seller's details. Those had to be designed to match.
2. **Pure rules, with tests** (`lib/`, `tests/unit/`). Money, dates and limits before any screen, because every screen
   depends on them.
3. **The database schema**, then the first migration.
4. **The server layer** (`server/`, `actions/`), with database tests for concurrency and ownership.
5. **The seed.** Its dates are relative to today, so the dashboard is never empty.
6. **The screens**, from small pieces (`components/ui/`) to pages.
7. **Checks in a real browser**: every flow, at desktop, tablet and mobile widths, compared with the design. This found
   real bugs. For example, closing the client panel did not give the keyboard focus back.

### Where we left the design, and why

| Design | Here | Why |
| --- | --- | --- |
| The invoice number can be typed | Read only, chosen by the server | Typed numbers can repeat or skip |
| "Invoices issued" counts drafts | Drafts are not counted | A draft is not issued |
| "Unpaid total" is this month only | All unpaid invoices | An unpaid invoice from last month still matters |
| After the 20th it shows "27 days left" with this month's date | It shows next month's date | The two must agree |
| Free/Pro switch in the header | Kept, marked "Demo" | Useful to try both plans, but it must be honest |
| Purple gradients on black | Green desk, white paper, red stamp ink | An identity that comes from invoices and banknotes |
| A coloured status label only | Also a rubber stamp on the document | You see the state of an invoice without reading |
| Real company names and numbers | Invented ones | Demo data should not use real companies |

### Trade-offs to know

- The Free limit counts invoices by **creation** date, so choosing an old issue date does not avoid it. A cancelled
  invoice still counts.
- One lock per user makes that user's saves run one by one. That is right for one freelancer, not for a company with
  100 people on one account.
- "Today" and the month limits always use Algiers time (`lib/dates.ts`), even if the server is in another country.
- Sizes are limited (50 lines, 10 000 units, 10 million DA per unit) so all calculations stay exact integers.

### The logo

`app/icon.svg` is the letter **ف**, the first letter of فاتورة (invoice). It is drawn as a receipt that unrolls: the
roll is the loop of the letter, the torn end is its tail, and its dot is the red stamp. The same torn edge is the
`torn` utility in `app/globals.css`. `components/ui/logo.tsx` uses this one file, so there is one logo to change.

## 13. Exercises

1. **Easy: change a rule.** Make the Free plan allow 10 invoices. *Start:* `lib/plan.ts`. How many files did you
   change? Which test fails, and why is that good?
2. **Easy: a new field.** Add an optional "Notes" text at the bottom of the FACTURE. *Start:* `prisma/schema.prisma`,
   then `npm run db:migrate`, then follow the TypeScript errors.
3. **Medium: search.** Add a search box to the invoices page that filters by client name. *Hint:* put the text in the
   URL like `status`, and add it to the `where` in `listInvoices`. Issued invoices show the snapshot name: which name
   should the search use?
4. **Medium: more months.** Let the turnover chart show 6 or 12 months. *Start:* `months` in
   `app/(app)/dashboard/page.tsx`. *Hint:* put the choice in the URL. What happens to the columns on a phone?
5. **Hard: "Overdue".** Add a due date and show unpaid late invoices as Overdue. *Think first:* is it a new status in
   the database, or can it be **derived** from the date? Read section 6 again.
6. **Hard: break it.** Remove `FOR NO KEY UPDATE` from `withUserLock` in `server/account.ts` and run
   `npm run test:db`. Explain each failure, then put it back.
