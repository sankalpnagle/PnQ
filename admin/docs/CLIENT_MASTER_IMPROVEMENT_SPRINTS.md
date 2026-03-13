# Client Master — Detailed Sprints & Diagrams

**Purpose:** Simplify Client Basket creation and edition; full UI redesign for IT- and user-friendly experience.  
**Scope:** Creation flow improvements, Edition flow simplification, agenda items from discussion.  
**No code** — planning and design only.

---

## 1. Current State Overview

### 1.1 Current Creation Flow (High Level)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ CLIENT MASTER SCREEN                                                         │
│  ┌─ SearchFilters ───────────────────────────────────────────────────────┐  │
│  │  [Add Client] → opens AddClientModal                                    │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│  ┌─ ClientMasterGrid ────────────────────────────────────────────────────┐  │
│  │  [Edit] on row → opens EditAddModal (slide) with row data               │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘

ADD CLIENT MODAL (current):
  Excel upload (companies + emails) → Display Name → Start/End Date →
  Company IDs (manual/from Excel) → Email IDs → Mailer Logic → Mailer Format →
  Online/Print Cluster → [Save]
  → On success: modal closes, grid refetches. User must search and open Edit.
```

### 1.2 Current Edition Flow (Complex — Too Many Tabs)

```
EditAddModal (slide, 7 STEPS)
│
├─ Step 0: Client Detail
│   └─ 4 TABS: ClientDetails | SectionOrder | ConfigParameter | MailerConfigure
│       └─ Tab "ClientDetails" has 2 SUB-TABS: "Client + Delivery" | "Permission"
│           └─ Client: stepper (Client / Delivery), subscription dates, mailer format, etc.
│           └─ Permission: Info.jsx (Active, Bulk Mailer, Summary, Allow Tagging, …)
│
├─ Step 1: User Permissions
├─ Step 2: Dossier Settings
├─ Step 3: Email Details
├─ Step 4: Company Basket
├─ Step 5: Online Publications
└─ Step 6: Print Publications
```

**Pain points:** Deep nesting (steps → tabs → sub-tabs), Section Order visible even when not applicable, Mailer Config without preview, Dossier/Email/Company dates not working, users miss important sections.

---

## 2. Diagrams

### 2.1 Diagram A — Proposed Creation Flow (With Redirect)

```
                    CURRENT                              PROPOSED
  ┌─────────────────────────────┐           ┌─────────────────────────────┐
  │ Add Client Modal            │           │ Add Client Modal            │
  │ • Display Name (label fix)  │           │ • Display Name              │
  │ • Excel / manual entry      │           │ • Excel → multi company      │
  │ • Companies, Emails         │           │   Manual → single company   │
  │ • Mailer Logic (fix dropdown)           │ • Mailer Logic (default:    │
  │ • Mailer Format (defaults) │           │   Headline wise)            │
  │ • [Save]                    │           │ • Mailer Format (default:   │
  └──────────────┬──────────────┘           │   Print online headline     │
                 │                           │   custom 2022)              │
                 │ success                   │ • Mailer preview visible   │
                 ▼                           │ • Default subject in BE:    │
  ┌─────────────────────────────┐           │   "PandQ Alerts for - {name}"│
  │ Modal closes                │           │ • [Save]                    │
  │ User searches client        │           └──────────────┬──────────────┘
  │ User clicks Edit            │                          │ success
  │ → EditAddModal opens        │                          ▼
  └─────────────────────────────┘           ┌─────────────────────────────┐
                                            │ Redirect to Edit page        │
                                            │ (same client, EditAddModal   │
                                            │ open with clientId/row)      │
                                            └─────────────────────────────┘
```

### 2.2 Diagram B — Proposed Edition Structure (Simplified)

```
CURRENT: 7 steps × (steps 0 has 4 tabs × sub-tabs) = high cognitive load

PROPOSED: Flatter, context-aware structure

┌─────────────────────────────────────────────────────────────────────────────┐
│ EDIT CLIENT (single view or fewer steps)                                     │
│                                                                              │
│  GROUP 1: Core identity & subscription (always visible / first)              │
│  ├─ Display name, Client ID, Subscription start/end                         │
│  ├─ Subscription expiry handling (client-side + mailer-side; 3-month alert)  │
│  └─ Client Group (after clarifying usage in old system)                      │
│                                                                              │
│  GROUP 2: Mailer (consolidated)                                              │
│  ├─ Mailer logic & format (with preview)                                     │
│  ├─ Mailer configuration: add/remove columns (format-aware), confirm if     │
│  │  added columns < format columns: "Add remaining columns for this format?" │
│  └─ Section Order page ONLY when mailer logic = "section company wise"      │
│                                                                              │
│  GROUP 3: Contacts & delivery                                                │
│  ├─ Client contact (address, person, email, phone)                           │
│  └─ Delivery contact (optional)                                              │
│                                                                              │
│  GROUP 4: Permissions & config                                               │
│  ├─ User permissions (simplified list)                                       │
│  ├─ Config parameters (logo, etc.)                                           │
│  └─ Dossier settings (fix not working)                                       │
│                                                                              │
│  GROUP 5: Data & publications                                                │
│  ├─ Email details (fix start/end date)                                       │
│  ├─ Company basket (fix start/end date)                                       │
│  ├─ Online publications                                                      │
│  └─ Print publications                                                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.3 Diagram C — Subscription Expiry & Alerts (Edition)

```
                    Subscription dates (client + mailer side)
                                      │
         ┌────────────────────────────┼────────────────────────────┐
         │                            │                            │
         ▼                            ▼                            ▼
  ┌─────────────┐            ┌─────────────┐            ┌─────────────┐
  │ Client      │            │ Mailer      │            │ 3 months    │
  │ subscription│            │ subscription│            │ before end  │
  │ start/end   │            │ start/end   │            │             │
  └──────┬──────┘            └──────┬──────┘            └──────┬──────┘
         │                          │                         │
         │ Managed in UI            │ Same dates or           │ Trigger:
         │ (single source or        │ separate if needed      │ Email to:
         │  sync’d)                 │                         │ • Client
         │                          │                         │ • Finance
         │                          │                         │ • Owner (Research)
         │                          │                         │ • CS team
         │                          │                         │ • Primary/Secondary owner
         └──────────────────────────┴─────────────────────────┘
```

### 2.4 Diagram D — Section Order Visibility (Edition)

```
  Mailer Logic selected?
         │
         ├─ "Section company wise"  ──►  SHOW Section Order page (redesigned)
         │
         └─ Other logic             ──►  HIDE Section Order (or show disabled + tooltip)
```

### 2.5 Diagram E — Mailer Configuration (Edition)

```
  Mailer Configure screen
  ├─ Show mailer preview (new)
  ├─ Columns: show only columns useful for selected format
  ├─ Add column  ──►  if added columns < format columns
  │                    └─ Confirm: "Add remaining columns for this format?"
  └─ Remove column (allowed for optional columns by format)
```

---

## 3. Sprint Breakdown

### Sprint 1 — Client Basket Creation (UX + Backend Defaults)

| ID  | Item                             | Description                                                                                                                                                             | Acceptance                                                             |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| C1  | Redirect after create            | On successful basket creation, redirect to edit page for that client (open EditAddModal with new clientId/row). No “close → search → edit”.                             | User lands on edit view for the created client immediately after Save. |
| C2  | Label change                     | In Add Client modal, change label from "Client Name" to "Display Name".                                                                                                 | UI shows "Display Name" only.                                          |
| C3  | Company selection by input mode  | If user types display name manually and does **not** fill/upload Excel: show company selection as **single selection**. If Excel is used: keep multi-company behaviour. | Single-select company when manual name only; multi when Excel used.    |
| C4  | Mailer logic dropdown            | Fix mailer logic dropdown not working (investigate binding/options/onChange).                                                                                           | User can select a value and it persists on save.                       |
| C5  | Default mailer logic & format    | Default mailer logic = "Headline wise"; default mailer format = "Print online headline custom 2022".                                                                    | Pre-filled on open; user can change.                                   |
| C6  | Mailer preview in creation       | Show mailer preview in the basket creation modal (same or similar to edition preview).                                                                                  | Preview visible in Add Client modal.                                   |
| C7  | Default mailer subject (backend) | Backend: when creating client, set default mailer subject to "PandQ Alerts for the - {client Display Name}".                                                            | New clients get this subject by default.                               |

**Sprint 1 deliverables:**

- Updated creation flow (redirect, label, company single/multi, dropdown fix, defaults, preview).
- Backend default subject.
- Diagram A implemented in behaviour.

---

### Sprint 2 — Client Basket Edition: Discovery & Fixes

| ID  | Item                                 | Description                                                                                                                                 | Acceptance                                                                  |
| --- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| E1  | Client Group ID                      | Check how Client Group ID is used in the old system (reports, filters, permissions). Document and align in new UI.                          | Documented; any display/validation rules applied.                           |
| E2  | Subscription dates (client + mailer) | Manage subscription start/end on client side and mailer side; ensure consistent handling and visibility.                                    | Dates editable and reflected where needed.                                  |
| E3  | Subscription expiry alerts           | When subscription is within 3 months of expiry: send email to Client, Finance, Owner (Research), CS team; consider Primary/Secondary owner. | Rules and recipients defined; implementation (backend job + config) scoped. |
| E4  | Dossier settings                     | Dossier settings are not working — investigate (API, payload, validation) and fix.                                                          | Save/load works; UI reflects saved state.                                   |
| E5  | Email details start/end date         | Email details start date and end date not working — fix.                                                                                    | Dates save and load correctly.                                              |
| E6  | Company basket start/end date        | Company basket start and end date not working — fix.                                                                                        | Dates save and load correctly.                                              |

**Sprint 2 deliverables:**

- Working Dossier, Email details dates, Company basket dates.
- Subscription and alert design (and implementation scope).
- Client Group usage doc.

---

### Sprint 3 — Edition: Section Order & Mailer Config

| ID  | Item                                | Description                                                                                                                                                                             | Acceptance                                                          |
| --- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| E7  | Section Order redesign & visibility | Redesign Section Order page. **Show this page only when mailer logic is "section company wise".** Otherwise hide or show disabled with tooltip.                                         | Section Order visible only for section-company-wise; UI redesigned. |
| E8  | Mailer config: preview              | In Mailer Configuration, show mailer preview.                                                                                                                                           | Preview visible on Mailer Configure tab/section.                    |
| E9  | Mailer config: add/remove columns   | Show only columns useful for the selected format. Allow add/remove columns. If user adds fewer columns than the format supports, show confirm: "Add remaining columns for this format?" | Format-aware column list; add/remove; confirmation when incomplete. |

**Sprint 3 deliverables:**

- Section Order conditional visibility (Diagram D).
- Mailer Configure with preview and column rules (Diagram E).

---

### Sprint 4 — Edition: UI Simplification & Redesign

| ID  | Item                     | Description                                                                                                                                                              | Acceptance                                       |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| E10 | Reduce steps/tabs        | Simplify from 7 steps + 4 tabs + 2 sub-tabs to a flatter structure (e.g. groups/sections or fewer steps).                                                                | Fewer navigation levels; no unnecessary nesting. |
| E11 | Grouping & order         | Reorder and group: Core identity & subscription → Mailer (with preview) → Contacts → Permissions & config → Data & publications.                                         | Structure matches Diagram B.                     |
| E12 | IT- and user-friendly UI | Redesign for clarity: consistent labels, visible dates, clear actions, less clutter. Ensure IT operators and business users can complete tasks without missing sections. | UX review passed; key actions and dates obvious. |

**Sprint 4 deliverables:**

- New edition layout (structure + wireframes or high-fidelity).
- Implementation plan for front-end refactor (no code in this doc).

---

## 4. Dependency & Ordering

```
Sprint 1 (Creation)     →  can run in parallel with Sprint 2 (Edition discovery/fixes)
         │
         └── Sprint 2 (fixes) should complete before Sprint 3 (Section Order + Mailer Config)
                           │
                           └── Sprint 3 should be done before Sprint 4 (full UI simplification)
```

- **Sprint 1** and **Sprint 2** can be parallelised.
- **Sprint 3** depends on **Sprint 2** (working dates and logic).
- **Sprint 4** (full UI simplification) should follow **Sprint 3** so Section Order and Mailer Config behaviour are stable before restructuring.

---

## 5. Summary Table (Agenda → Sprints)

| Agenda item                                                                      | Sprint | ID            |
| -------------------------------------------------------------------------------- | ------ | ------------- |
| Redirect to edit after create                                                    | 1      | C1            |
| Client name → Display Name                                                       | 1      | C2            |
| Manual name → single company selection                                           | 1      | C3            |
| Mailer logic dropdown fix                                                        | 1      | C4            |
| Default mailer logic "headline wise", format "Print online headline custom 2022" | 1      | C5            |
| Mailer preview in creation                                                       | 1      | C6            |
| Default mailer subject in backend                                                | 1      | C7            |
| Client Group ID usage (old system)                                               | 2      | E1            |
| Subscription start/end (client + mailer); 3-month alert emails                   | 2      | E2, E3        |
| Section Order only when section company wise; redesign                           | 3      | E7            |
| Mailer config: preview, add/remove columns, confirm for remaining                | 3      | E8, E9        |
| Dossier settings not working                                                     | 2      | E4            |
| Email details start/end date not working                                         | 2      | E5            |
| Company basket start/end date not working                                        | 2      | E6            |
| Edition UI simplification (fewer tabs, IT/user friendly)                         | 4      | E10, E11, E12 |

---

_Document version: 1.0 — Sprints and diagrams for Client Master creation and edition improvements._
