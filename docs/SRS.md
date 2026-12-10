# KudiLens: Software Requirements Specification (SRS)

| | |
|---|---|
| **Product** | KudiLens (formerly PocketTrack) |
| **Document version** | 1.0 (draft) |
| **Date** | 9 December 2026 |
| **Author** | Abdulfatai Ayofe Ojewande |
| **Status** | Draft for MVP build |

---

## 1. Introduction

### 1.1 Purpose
This document specifies the functional and non-functional requirements of **KudiLens**, an offline-first daily expense tracker for Nigerian Naira (₦). It is the reference for design, development, and testing of the MVP.

### 1.2 Product Scope
KudiLens lets a person record daily spending in a few taps, see where money goes, stay within a daily limit and category budgets, and track recurring bills. All data is stored on the device. The app works fully without internet and has no account or server in the MVP.

**Goals**
- Log an expense in under 10 seconds.
- Make overspending visible immediately (daily limit and budget bars).
- Work 100% offline and keep user data private.
- Offer a clean Light and Dark mode, in a navy and gold brand identity.

**Out of scope for MVP**
- Cloud sync, user accounts, or multi-device support.
- Bank or mobile-money integration (SMS or API parsing).
- Income tracking, savings goals, and multi-currency.
- Shared or family budgets.

### 1.3 Definitions and Abbreviations
| Term | Meaning |
|---|---|
| ₦ / NGN | Nigerian Naira. Amounts are stored in kobo (1 ₦ = 100 kobo) as integers. |
| Expense | A single spending record (amount, category, date/time, optional note). |
| Daily limit | The maximum amount the user wants to spend in one day. |
| Category budget | A monthly spending cap for one category. |
| Recurring bill | A bill repeated on a schedule (e.g. data plan, electricity token). |
| MVP | Minimum Viable Product. |

### 1.4 References
- `KudiLens-DESIGN.md`: visual and UX design specification.
- `KudiLens-UI-Overview.png` and `KudiLens-UI-Overview-Dark.png`: 9-screen design overview (light and dark).

---

## 2. Overall Description

### 2.1 Product Perspective
KudiLens is a standalone, mobile-first application. It has no backend in the MVP. All persistence is local.

### 2.2 User Classes
| User | Description | Needs |
|---|---|---|
| Student | Manages a small allowance or stipend | Simple logging, daily limit, low data use |
| Young professional | Salary earner tracking monthly spend | Analytics, budgets, bill reminders |
| Small trader / freelancer | Mixed personal and small business spending | Categories, CSV export |

### 2.3 Operating Environment
- Mobile-first (phone screens from about 360 px wide), usable on larger screens.
- Fully functional offline after the first load or install.
- Implementation stack: to be confirmed. *Assumption:* a web-based app (React / Next.js) installable as a PWA, with local storage in IndexedDB. The requirements below are stack-independent.

### 2.4 Design and Implementation Constraints
- All data stays on the device; no data leaves it unless the user exports a file.
- Currency is fixed to ₦ in the MVP.
- Must support Light and Dark themes.
- Must remain usable on low-end Android devices and slow or no connectivity.

### 2.5 Assumptions and Dependencies
- The user owns a personal device and uses it alone.
- Device biometrics (fingerprint / face) are optional and depend on device capability.
- Notifications depend on OS or browser permission.

---

## 3. Functional Requirements

Priority: **M** = Must (MVP), **S** = Should, **C** = Could.

### 3.1 Onboarding and Profile (Screens 01, 02)
| ID | Requirement | Pri |
|---|---|---|
| FR-ON-01 | The app shall show a welcome screen with the app name, tagline ("Take Control of Every Naira"), three value points, and a **Get Started** button on first launch only. | M |
| FR-ON-02 | The app shall provide a profile setup step collecting **first name** and **daily spending limit** (₦). | M |
| FR-ON-03 | The app shall show a progress indicator (Step X of 2) during setup. | S |
| FR-ON-04 | The app shall display a privacy notice that data stays on the device. | M |
| FR-ON-05 | The app shall validate that the name is not empty and the limit is a positive number before enabling **Continue**. | M |
| FR-ON-06 | The app shall allow a returning user to skip onboarding and open directly on Home. | M |

### 3.2 Home Dashboard (Screen 03)
| ID | Requirement | Pri |
|---|---|---|
| FR-HM-01 | Home shall greet the user by first name. | M |
| FR-HM-02 | Home shall show **Today's total** and **This Month's total**. | M |
| FR-HM-03 | Home shall show a donut chart of this month's spending by category with a legend. | M |
| FR-HM-04 | Home shall list the most recent transactions (at least 3) with icon, title, time, and amount. | M |
| FR-HM-05 | Home shall show a visible warning state when today's spending reaches or exceeds the daily limit. | S |

### 3.3 Add Expense (Screen 04)
| ID | Requirement | Pri |
|---|---|---|
| FR-EX-01 | The user shall enter an amount using an on-screen numeric keypad, shown large in ₦ with thousands separators. | M |
| FR-EX-02 | The user shall pick exactly one category (default categories: Food, Transport, Data, Misc). | M |
| FR-EX-03 | The user may add an optional note (max 100 characters). | M |
| FR-EX-04 | The user may change the date and time of the expense (default: now). | S |
| FR-EX-05 | **Save Expense** shall be disabled until the amount is greater than zero. | M |
| FR-EX-06 | After saving, the app shall return to the previous screen and show a confirmation. | M |
| FR-EX-07 | The user shall be able to edit and delete an existing expense, with confirmation before deletion. | M |
| FR-EX-08 | Saving an expense that pushes the daily limit or a category budget past 100% shall show a non-blocking warning. | S |

### 3.4 History (Screen 05)
| ID | Requirement | Pri |
|---|---|---|
| FR-HI-01 | The app shall list all expenses grouped by day, newest first, with a daily heading (e.g. "Today · Dec 9"). | M |
| FR-HI-02 | The user shall search expenses by note or category name. | M |
| FR-HI-03 | The user shall filter by All, Today, This Week, and by category. | M |
| FR-HI-04 | Amounts shall be shown in the danger color with a minus sign. | M |
| FR-HI-05 | Tapping an item shall open its details for edit or delete. | M |

### 3.5 Analytics (Screen 06)
| ID | Requirement | Pri |
|---|---|---|
| FR-AN-01 | The user shall toggle between **Weekly** and **Monthly** views. | M |
| FR-AN-02 | The app shall show a spending breakdown chart by category with percentages. | M |
| FR-AN-03 | The app shall show **Highest Spending Day** and **Daily Average** for the selected period. | M |
| FR-AN-04 | The app shall handle empty periods with a friendly empty state. | S |
| FR-AN-05 | The user may move to previous or next periods (week/month). | C |

### 3.6 Budgets (Screen 07)
| ID | Requirement | Pri |
|---|---|---|
| FR-BU-01 | The app shall show a **Daily Spending Limit** progress bar with amount spent, limit, and percentage. | M |
| FR-BU-02 | The app shall show a progress bar per category budget. | M |
| FR-BU-03 | The user shall adjust the daily limit and each category budget. | M |
| FR-BU-04 | Progress bars shall change to the danger color at 90% or above. | M |
| FR-BU-05 | The app shall reset the daily bar at local midnight and category budgets at the start of each month. | M |

### 3.7 Categories and Bills (Screen 08)
| ID | Requirement | Pri |
|---|---|---|
| FR-CB-01 | The app shall ship with default categories (Food, Transport, Data, Misc), each with an icon and color. | M |
| FR-CB-02 | The user shall add, rename, and delete custom categories. Deleting a category with expenses shall require reassigning them first. | S |
| FR-CB-03 | The user shall add recurring bills with name, amount, and frequency (weekly / monthly). | M |
| FR-CB-04 | The app shall remind the user before a bill is due (when notifications are allowed). | S |
| FR-CB-05 | The user shall be able to mark a bill as paid, which creates an expense in the matching category. | S |

### 3.8 Settings (Screen 09)
| ID | Requirement | Pri |
|---|---|---|
| FR-SE-01 | The user shall edit their name and daily spending limit. | M |
| FR-SE-02 | The user shall switch between **Light**, **Dark**, and **System** themes; the choice shall persist and apply immediately. | M |
| FR-SE-03 | The user shall enable a daily reminder and set its time (default 8:00 PM). | S |
| FR-SE-04 | The user shall enable biometric lock; the app shall require authentication on open when enabled. | S |
| FR-SE-05 | The user shall export all expenses to a **CSV** file. | M |
| FR-SE-06 | The app shall show a clear "100% offline storage" privacy statement. | M |
| FR-SE-07 | The user shall be able to delete all app data, with a confirmation step. | S |

### 3.9 Navigation
| ID | Requirement | Pri |
|---|---|---|
| FR-NV-01 | A bottom tab bar shall provide Home, History, Add (center button), Budgets, and Settings. | M |
| FR-NV-02 | The center **Add** button shall open the Add Expense screen from any main screen. | M |
| FR-NV-03 | Categories & Bills and Analytics shall be reachable from Settings/Home and Home respectively. | M |

---

## 4. Non-Functional Requirements

### 4.1 Performance
- NFR-PF-01: App launch to interactive Home in under 2 seconds on a mid-range Android phone.
- NFR-PF-02: Saving an expense shall complete in under 300 ms.
- NFR-PF-03: History and Analytics shall remain smooth (no visible lag) with up to 10,000 expenses.

### 4.2 Offline and Reliability
- NFR-RL-01: All features shall work with no internet connection.
- NFR-RL-02: Data shall not be lost on app close, crash, or low battery; writes shall be atomic.
- NFR-RL-03: Corrupt or missing local data shall be detected, and the app shall fail safely with a clear message.

### 4.3 Security and Privacy
- NFR-SC-01: No expense data shall be transmitted off the device by the app.
- NFR-SC-02: No third-party analytics or ad trackers in the MVP.
- NFR-SC-03: Biometric lock shall use the platform's secure authentication API.
- NFR-SC-04: CSV export shall only happen on explicit user action.

### 4.4 Usability and Accessibility
- NFR-US-01: Adding an expense shall take no more than 3 taps after opening the Add screen (amount, category, save).
- NFR-US-02: Text contrast shall meet WCAG 2.1 AA in both Light and Dark themes.
- NFR-US-03: Touch targets shall be at least 44 × 44 px.
- NFR-US-04: Meaning shall never rely on color alone (use icons, signs, or labels with danger and warning colors).
- NFR-US-05: Support system font scaling up to 130% without clipped text.

### 4.5 Compatibility
- NFR-CP-01: Support current and previous major versions of Chrome and Safari, and Android 8+ / iOS 15+ if packaged as a native shell.
- NFR-CP-02: Layout shall adapt to screen widths from 360 px upward.

### 4.6 Localization and Formatting
- NFR-LC-01: Amounts shall use the ₦ symbol and thousands separators (e.g. ₦62,300).
- NFR-LC-02: Dates shall use the device locale with weeks starting on Monday (configurable later).
- NFR-LC-03: The MVP UI language is English; strings shall be externalized to allow later translation (e.g. Yoruba, Hausa, Igbo, Pidgin).

### 4.7 Maintainability
- NFR-MT-01: Colors, spacing, and radii shall come from design tokens (see `KudiLens-DESIGN.md`) so theming needs no component changes.
- NFR-MT-02: Business logic (totals, budgets, resets) shall be separate from UI code and unit tested.

---

## 5. Data Requirements

### 5.1 Entities

**Profile**
| Field | Type | Notes |
|---|---|---|
| id | string | Single record |
| firstName | string | Required |
| dailyLimitKobo | integer | > 0 |
| theme | enum | `light`, `dark`, `system` |
| reminderEnabled / reminderTime | bool / time | Default 20:00 |
| biometricEnabled | bool | |
| createdAt | datetime | |

**Category**
| Field | Type | Notes |
|---|---|---|
| id | string | |
| name | string | Unique |
| icon, color | string | From design set |
| monthlyBudgetKobo | integer, nullable | |
| isDefault | bool | |

**Expense**
| Field | Type | Notes |
|---|---|---|
| id | string | |
| amountKobo | integer | > 0 |
| categoryId | string | FK to Category |
| note | string | Max 100 chars |
| occurredAt | datetime | Local time stored with timezone |
| createdAt / updatedAt | datetime | |

**RecurringBill**
| Field | Type | Notes |
|---|---|---|
| id | string | |
| name | string | e.g. "MTN Data Plan" |
| amountKobo | integer | |
| frequency | enum | `weekly`, `monthly` |
| nextDueAt | datetime | |
| categoryId | string | FK |
| remind | bool | |

### 5.2 Derived values (calculated, not stored)
- Today total, month total, category totals, highest-spend day, daily average, budget percentage.
- Budget percentage = spent ÷ limit × 100, capped for display at 100% with an "over by ₦X" label beyond that.

### 5.3 Export format (CSV)
Columns: `date, time, category, note, amount_naira`. UTF-8, one row per expense, header row included.

---

## 6. External Interface Requirements

### 6.1 User Interface
Defined in `KudiLens-DESIGN.md` and the two overview images. Screens: Welcome, Profile Setup, Home, Add Expense, History, Analytics, Budgets, Categories & Bills, Settings.

### 6.2 Hardware / Platform Interfaces
- Local storage (database / key-value store).
- Notification API (optional).
- Biometric authentication API (optional).
- File save/share API for CSV export.

### 6.3 Software and Network Interfaces
None in the MVP. No network calls are required.

---

## 7. Business Rules

| ID | Rule |
|---|---|
| BR-01 | A "day" runs from 00:00 to 23:59 in the device's local timezone. |
| BR-02 | Daily limit warning at 90% of the limit; over-limit state at 100% or more. |
| BR-03 | Category budgets are monthly and reset on the 1st. |
| BR-04 | Expenses are never auto-deleted. |
| BR-05 | Only whole kobo amounts are stored; user input is limited to 2 decimal places. |

---

## 8. Acceptance Criteria (MVP)

1. A new user completes onboarding in under 1 minute and lands on Home.
2. A user can add, edit, and delete an expense, and totals on Home, History, Analytics, and Budgets update immediately.
3. The daily and category bars turn to the danger color at 90% or more.
4. The app works in airplane mode for every feature listed as Must.
5. The theme switches between Light and Dark instantly and persists after restart.
6. CSV export produces a file that opens correctly in a spreadsheet app.
7. Biometric lock (if enabled) blocks access until authentication succeeds.

---

## 9. Traceability: Screens to Requirements

| Screen | Requirement groups |
|---|---|
| 01 Welcome Intro | FR-ON-01, FR-ON-06 |
| 02 Profile Setup | FR-ON-02 to FR-ON-05 |
| 03 Home Dashboard | FR-HM-01 to FR-HM-05 |
| 04 Add Expense | FR-EX-01 to FR-EX-08 |
| 05 History | FR-HI-01 to FR-HI-05 |
| 06 Analytics | FR-AN-01 to FR-AN-05 |
| 07 Budgets | FR-BU-01 to FR-BU-05 |
| 08 Categories & Bills | FR-CB-01 to FR-CB-05 |
| 09 Settings | FR-SE-01 to FR-SE-07 |

---

## 10. Open Questions

1. Final delivery format: installable web app (PWA) or native shell (e.g. React Native / Capacitor)?
2. Should weeks start on Monday or Sunday by default?
3. Should the MVP include an optional income entry to show "money left this month"?
4. Which additional default categories (e.g. Airtime, Rent, Church/Offering, Family support) should ship in v1?