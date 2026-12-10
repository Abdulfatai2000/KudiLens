# KudiLens: Design Specification

Visual and UX guide for the KudiLens offline Naira expense tracker. Pairs with `KudiLens-SRS.md`.

---

## 1. Brand

| | |
|---|---|
| **Name** | KudiLens (*kudi* = money, *lens* = clarity and insight) |
| **Tagline** | Take Control of Every Naira |
| **Personality** | Trustworthy, calm, sharp, local |
| **Look** | Deep navy for trust and focus; gold for value and action |
| **Modes** | Light and Dark, with System option |

**Design principles**
1. **Fast first.** Logging an expense is the hero action: amount, category, save.
2. **Clear at a glance.** Today's number, the limit bar, and warnings are visible without scrolling.
3. **Calm, not scary.** Warnings use clear color and wording without shaming the user.
4. **Private by default.** The offline promise is visible in the UI.

---

## 2. Color Tokens

### 2.1 Brand
| Token | Hex | Use |
|---|---|---|
| `navy-900` | `#0B1F4B` | Primary text (light), headers, frames |
| `gold-500` | `#F2B632` | Primary actions, progress fill, active states |
| `gold-ink` | `#0B1F4B` | Text on gold (always navy, never white) |

### 2.2 Semantic: Light Mode
| Token | Hex | Use |
|---|---|---|
| `--bg` | `#F6F8FC` | App background |
| `--card` | `#FFFFFF` | Cards, sheets, inputs |
| `--text` | `#0B1F4B` | Primary text |
| `--text-muted` | `#6B7794` | Secondary text, captions |
| `--line` | `#E3E8F2` | Borders and dividers |
| `--soft` | `#EEF2FA` | Icon chips, tracks, segmented bg |
| `--primary` | `#F2B632` | Buttons, progress, FAB |
| `--on-primary` | `#0B1F4B` | Text on primary |
| `--success` | `#1E9E6A` | Positive states |
| `--danger` | `#D64545` | Expense amounts, over-limit |
| `--warning-bg` | `rgba(242,182,50,.16)` | Info and warning notice background |

### 2.3 Semantic: Dark Mode
| Token | Hex | Use |
|---|---|---|
| `--bg` | `#0A1226` | App background |
| `--card` | `#121C38` | Cards, sheets, inputs |
| `--text` | `#EEF2FB` | Primary text |
| `--text-muted` | `#8D9AB8` | Secondary text |
| `--line` | `#223055` | Borders and dividers |
| `--soft` | `#1A2547` | Icon chips, tracks |
| `--primary` | `#F2B632` | Same gold in both modes |
| `--on-primary` | `#0B1F4B` | Same navy text on gold |
| `--success` | `#1E9E6A` | Same |
| `--danger` | `#D64545` | Same (use `#E86A6A` for small text if contrast is low) |

### 2.4 Chart categories
| Category | Color | Hex |
|---|---|---|
| Food | Gold | `#F2B632` |
| Transport | Periwinkle | `#5B7CFA` |
| Data & Bills | Green | `#1E9E6A` |
| Misc | Slate | `#8D9AB8` |
| Custom (cycle) | Orange, Teal, Rose | `#F08A3C`, `#2BB3B3`, `#E0709A` |

> **Rule:** gold is for fills, icons, and buttons. Do not use gold for small body text on white (low contrast). Never rely on color alone: pair danger with a minus sign or icon.

---

## 3. Theming Implementation

Use CSS variables with a `data-theme` attribute and fall back to the OS setting.

```css
:root {
  --bg:#F6F8FC; --card:#FFFFFF; --text:#0B1F4B; --text-muted:#6B7794;
  --line:#E3E8F2; --soft:#EEF2FA; --primary:#F2B632; --on-primary:#0B1F4B;
  --success:#1E9E6A; --danger:#D64545; --blue:#5B7CFA;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg:#0A1226; --card:#121C38; --text:#EEF2FB; --text-muted:#8D9AB8;
    --line:#223055; --soft:#1A2547;
  }
}
:root[data-theme="dark"] {
  --bg:#0A1226; --card:#121C38; --text:#EEF2FB; --text-muted:#8D9AB8;
  --line:#223055; --soft:#1A2547;
}
```

```js
// Persist: 'light' | 'dark' | 'system'
function applyTheme(mode) {
  const root = document.documentElement;
  if (mode === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', mode);
  localStorage.setItem('kudilens-theme', mode);
}
```

Tailwind users: map these to `theme.extend.colors` using `var(--token)` and set `darkMode: ['selector', '[data-theme="dark"]']`.

---

## 4. Typography

| Role | Font | Size / Weight | Line height |
|---|---|---|---|
| Display amount (Add Expense) | Inter | 40 / 800 | 1.1 |
| Screen title | Inter | 22 / 700 | 1.25 |
| Section title | Inter | 16 / 700 | 1.3 |
| Body | Inter | 14 / 500 | 1.45 |
| Caption / label | Inter | 12 / 500 | 1.4 |
| Overline (section labels) | Inter | 11 / 700, uppercase, +4% tracking | 1.3 |

- Fallback stack: `Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Use **tabular numbers** (`font-variant-numeric: tabular-nums`) for all amounts so columns align.
- Naira: always `₦` + thousands separators, e.g. `₦62,300`. Verify the chosen font renders `₦` correctly.

---

## 5. Layout, Spacing, Shape

| Token | Value |
|---|---|
| Spacing scale | 4, 8, 12, 16, 20, 24, 32 px |
| Screen padding | 16 px horizontal |
| Card padding | 12–16 px |
| Radius: small / medium / large / pill | 8 / 12 / 16 / 999 px |
| Border | 1 px `--line` |
| Elevation (light) | `0 1px 2px rgba(11,31,75,.06)`; sheets: `0 8px 24px rgba(11,31,75,.12)` |
| Elevation (dark) | No shadows; use `--line` borders and lighter card surfaces |
| Min touch target | 44 × 44 px |
| Bottom tab bar height | 64 px + safe-area inset |

---

## 6. Components

### 6.1 Buttons
| Type | Style |
|---|---|
| **Primary** | Gold fill, navy bold text, 48 px tall, radius 12; pressed: darken 8% |
| **Secondary** | Transparent, 1 px gold border, `--text` label |
| **Ghost / link** | Text only, `--text` or gold underline |
| **Disabled** | 40% opacity, no press effect |

### 6.2 Inputs
- Card background, 1 px `--line` border, radius 10, 48 px tall.
- Focus: 2 px gold outline. Error: 1 px `--danger` border with message below.
- Label: overline style above the field.

### 6.3 Chips and segmented control
- **Chip:** pill, 1 px `--line`. Selected: `--text` fill with `--bg` text (or gold fill with navy text for category pickers).
- **Segmented (Weekly / Monthly):** `--soft` track, selected segment on `--card` with bold label.

### 6.4 Cards
- `--card` background, 1 px `--line`, radius 14, 12–16 px padding.

### 6.5 Transaction row
`[icon chip] Title + time (muted)   ………   −₦2,500 (danger, bold)`
- Icon chip: 32 px, `--soft` background, category icon.
- Row height 56 px, divider `--line`.

### 6.6 Progress bar
- Track `--soft`, height 8 px, radius 4. Fill gold.
- At 90% or more: fill `--danger`; show "% used" label next to the amount.

### 6.7 Keypad
- 3×4 grid: 1 to 9, `.`, 0, backspace. Keys are cards with 1 px border, 52 px tall, 20 / 700 text.
- Haptic tap on press where supported.

### 6.8 Bottom tab bar
- Tabs: **Home, History, [ + ], Budgets, Settings**.
- Active tab: `--text` icon and label, bold. Inactive: `--text-muted`.
- Center **Add** button: 52 px gold circle, navy `+`, raised 8 px above the bar.

### 6.9 Toggle switch
- 44 × 26 px. Off: `--line` track. On: gold track with navy knob.

### 6.10 Notice banner
- Info and warning: `--warning-bg` with 1 px gold border, 12 px text, leading icon.

### 6.11 Charts
- **Donut (Home):** 60% inner radius, 4 categories, legend at right.
- **Pie or donut (Analytics):** percentage labels on slices of 10% or more; legend below.
- Slice gap: 2 px using `--card`. Animate in over 400 ms.

---

## 7. Screen Specifications

### 01. Welcome Intro
- Centered wallet illustration on a soft circle (`--soft`).
- Title: "Take Control of Every Naira". Three check-pill value points: *Track spending in seconds*, *Works fully offline*, *See where money goes*.
- Bottom: primary button **Get Started →**.

### 02. Profile Setup
- Top: 2-segment progress bar and "Step 2 of 2".
- Title: "Set Up Your Profile". Fields: **First name**, **Daily spending limit** (₦ prefix).
- Notice: "Your data stays on this phone. Nothing is uploaded."
- Bottom: primary **Continue →** (disabled until valid).

### 03. Home Dashboard
- Header: avatar, "Hello, {name}", bell icon.
- Two stat cards: **Today** and **This Month**, large amounts.
- Card: **Monthly Categories** donut with legend.
- List: **Recent Transactions** (3 to 5 rows) with "See all" link.
- Tab bar active: Home.

### 04. Add Expense
- Modal sheet with title "Add Expense" and ✕ close.
- Large amount `₦1,500` centered.
- Category chips: Food, Transport, Data, Misc.
- Note field: "Add note (optional)".
- Numeric keypad, then primary **Save Expense**.

### 05. History
- Title "All Expenses", search bar.
- Filter chips: All, Today, This Week, category chips.
- Day groups with sticky headings ("Today · Dec 9"), then transaction rows.
- Swipe left on a row: Edit / Delete.

### 06. Analytics
- Segmented control: Weekly | Monthly.
- Card: "Monthly Spending Breakdown" chart with legend.
- Two mini cards: **Highest Day** (e.g. Fri · ₦6,300) and **Daily Average** (₦2,940).
- Optional: recent transactions list below.

### 07. Budgets
- Card: **Daily Spending Limit** with "₦4,500 / ₦5,000" and progress bar, "90%".
- List: **Category Budgets** with a labeled bar per category.
- Outlined button: **Adjust Budgets**.

### 08. Categories & Bills
- Section "MY CATEGORIES": rows with icon, name, edit (✎).
- Section "RECURRING BILLS": rows with icon, name, frequency, amount, bell toggle.
- Floating or inline **Add** actions for each section.

### 09. Settings
- Profile row: avatar, name, daily limit, chevron.
- **APPEARANCE:** Theme (Light / Dark / System).
- **PREFERENCES:** Edit daily limit, Daily reminder (time), Biometric lock.
- **DATA & PRIVACY:** Export data to CSV, "100% offline storage" statement, Delete all data (danger text).

---

## 8. Iconography
- Style: 1.75 px stroke, rounded caps, 20 to 24 px (e.g. Lucide set).
- Default category icons: Food (utensils), Transport (bus), Data (wifi/signal), Misc (receipt).
- Active tab icons may be filled; others outline.

---

## 9. Motion
| Interaction | Motion |
|---|---|
| Screen push | 220 ms ease-out slide |
| Add Expense sheet | 250 ms slide up with fade backdrop |
| Progress bar update | 400 ms ease-out |
| Chart load | 400 ms sweep |
| Theme switch | 200 ms color cross-fade |
| Save success | Check pulse, 300 ms, plus a light haptic |

Respect `prefers-reduced-motion`: replace slides and sweeps with simple fades.

---

## 10. Accessibility
- Text contrast of at least 4.5:1 (3:1 for large text) in **both** themes.
- Navy text on gold passes AA; never place white text on gold.
- Every icon-only button has an accessible label (e.g. "Add expense", "Close").
- Chart data is also available as a text list (legend with amounts and percentages).
- Support dynamic type up to 130% without truncating amounts.
- Do not rely on color alone: danger states also show a minus sign, an icon, or text.
- Visible focus rings (2 px gold) for keyboard and switch users.

---

## 11. Content and Tone
- Short, friendly, plain English. Examples: "Nice, saved." / "You've used 90% of today's limit." / "No expenses yet. Tap + to add one."
- Avoid shaming language for overspending.
- Currency always in Naira. Use "kobo" only in data, not in the UI.

### Empty states
| Screen | Message |
|---|---|
| Home | "No spending yet today. Tap + to add your first expense." |
| History | "Nothing here yet." |
| Analytics | "Add a few expenses to see your breakdown." |
| Bills | "No bills yet. Add your data plan or electricity token." |

---

## 12. Asset Checklist
- [ ] App icon (navy background, gold lens/₦ mark), adaptive and monochrome versions
- [ ] Splash screen (navy background, gold wordmark)
- [ ] Welcome wallet illustration (light and dark variants)
- [ ] Category icon set
- [ ] Empty-state illustrations
- [ ] Reference images: `KudiLens-UI-Overview.png`, `KudiLens-UI-Overview-Dark.png`

---

## 13. Handoff Notes
- Build tokens first (colors, spacing, radius, type), then components, then screens.
- Test every screen in Light, Dark, and System modes, plus 130% font scaling.
- The overview images contain placeholder text artifacts from the original mockup; use the copy in Section 7 as the source of truth.