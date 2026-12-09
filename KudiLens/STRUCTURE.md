# KudiLens — Project Structure

**KudiLens** (*See Your Money Clearly.*) is an offline-first personal expense tracking mobile application built with React Native, Expo, Expo Router, TypeScript, and SQLite for Nigerian users.

## Repository Layout & Expo Adaptations

The Git repository root (`KudiLens/`) houses `.github/workflows/` and the Expo application root (`KudiLens/KudiLens/`), where `package.json`, `app.json`, `tsconfig.json`, and `src/` reside.

To preserve the existing Expo SDK 58 configuration and avoid duplicate folders or conflicting routes, the scaffold applies these intentional adaptations:

1. **`src/app/` instead of root `app/`**: This Expo template uses `src/app/` for Expo Router file-based routing (containing existing `_layout.tsx`, `index.tsx`, and `explore.tsx`). All planned routes live under `src/app/` so Expo Router does not encounter conflicting route roots.
2. **Project-root `assets/` instead of `src/assets/`**: `app.json` and `tsconfig.json` (`"@/assets/*": ["./assets/*"]`) already resolve assets from the project-root `assets/` directory. `icons/`, `illustrations/`, and `fonts/` were added alongside existing `images/` and `expo.icon/` to prevent duplicate asset directories.
3. **Repository-root `.github/workflows/`**: Placed at the Git repository root alongside `.git/` so GitHub Actions recognizes workflow definitions.
4. **Preserved starter files**: Existing Expo starter files in `src/app/`, `src/components/`, `src/constants/theme.ts`, `src/hooks/`, `scripts/`, `README.md`, and configuration files remain untouched.

## Directory Responsibilities

| Directory | Responsibility |
| --- | --- |
| `src/app/` | Expo Router file-based navigation routes, route groups (`(onboarding)`, `(tabs)`), layouts (`_layout.tsx`), and screen entry points. |
| `src/components/` | Reusable UI building blocks grouped by domain (`common`, `navigation`, `forms`, `expenses`, `analytics`, `budgets`, `categories`, `bills`, `settings`) plus preserved starter components. |
| `src/features/` | Feature-sliced modules encapsulating screen-level composition and domain workflows (`onboarding`, `profile`, `expenses`, `history`, `analytics`, `budgets`, `categories`, `bills`, `settings`, `data-management`). |
| `src/database/` | Local SQLite initialization, connection management, schema definitions, `migrations/`, and `seed/` data. |
| `src/repositories/` | Data-access layer isolating SQLite queries and persistence operations per entity (`profile`, `expense`, `category`, `budget`, `bill`, `settings`). |
| `src/services/` | Domain and application business logic (`expense`, `analytics`, `budget`, `category`, `bill`, `export`, `notification`). |
| `src/store/` | Lightweight client state management stores per domain (`profile`, `expense`, `budget`, `category`, `bill`, `settings`). |
| `src/hooks/` | Custom React hooks bridging UI components with stores, services, forms, and theme state. |
| `src/context/` | Top-level React Context providers (`AppProvider`, `ThemeProvider`, `DatabaseProvider`). |
| `src/theme/` | Design tokens and light/dark theme definitions (`colors`, `light`, `dark`, `typography`, `spacing`, `radius`, `shadows`). |
| `src/constants/` | Static application constants (`categories`, `navigation`, `app`, `storage`, and existing starter `theme.ts`). |
| `src/types/` | Shared TypeScript interfaces and type definitions (`profile`, `expense`, `category`, `budget`, `bill`, `settings`, `navigation`). |
| `src/utils/` | Pure helper utilities (`currency`, `date`, `validation`, `calculations`, `formatters`, `identifiers`). |
| `assets/` | Static bundled media (`images/`, `expo.icon/`, `icons/`, `illustrations/`, `fonts/`). |
| `tests/` | Automated test suites organized into `unit/`, `components/`, `features/`, `integration/`, and `fixtures/`. |
| `docs/` | Project documentation (`SRS.md`, `DESIGN.md`, `STRUCTURE.md`, `DATABASE.md`, `NAVIGATION.md`, `TESTING.md`, `CONTRIBUTING.md`). |
| `scripts/` | Project maintenance scripts (`reset-project.js`). |
| `.github/workflows/` | CI/CD workflow definitions at the Git repository root. |

## Actual Project Tree

```text
KudiLens/ (Git root)
├── .github/
│   └── workflows/
│       └── .gitkeep
└── KudiLens/
    ├── .vscode/
    │   ├── extensions.json
    │   └── settings.json
    ├── assets/
    │   ├── expo.icon/
    │   │   ├── Assets/
    │   │   │   ├── expo-symbol 2.svg
    │   │   │   └── grid.png
    │   │   └── icon.json
    │   ├── fonts/
    │   │   └── .gitkeep
    │   ├── icons/
    │   │   └── .gitkeep
    │   ├── illustrations/
    │   │   └── .gitkeep
    │   └── images/
    │       ├── tabIcons/
    │       │   ├── explore.png
    │       │   ├── explore@2x.png
    │       │   ├── explore@3x.png
    │       │   ├── home.png
    │       │   ├── home@2x.png
    │       │   └── home@3x.png
    │       ├── android-icon-background.png
    │       ├── android-icon-foreground.png
    │       ├── android-icon-monochrome.png
    │       ├── expo-badge.png
    │       ├── expo-badge-white.png
    │       ├── expo-logo.png
    │       ├── favicon.png
    │       ├── icon.png
    │       ├── logo-glow.png
    │       ├── react-logo.png
    │       ├── react-logo@2x.png
    │       ├── react-logo@3x.png
    │       ├── splash-icon.png
    │       └── tutorial-web.png
    ├── docs/
    │   ├── CONTRIBUTING.md
    │   ├── DATABASE.md
    │   ├── DESIGN.md
    │   ├── NAVIGATION.md
    │   ├── SRS.md
    │   ├── STRUCTURE.md
    │   └── TESTING.md
    ├── scripts/
    │   └── reset-project.js
    ├── src/
    │   ├── app/
    │   │   ├── (onboarding)/
    │   │   │   ├── _layout.tsx
    │   │   │   ├── profile-ready.tsx
    │   │   │   ├── profile-setup.tsx
    │   │   │   └── welcome.tsx
    │   │   ├── (tabs)/
    │   │   │   ├── _layout.tsx
    │   │   │   ├── add-expense.tsx
    │   │   │   ├── budgets.tsx
    │   │   │   ├── history.tsx
    │   │   │   ├── index.tsx
    │   │   │   └── settings.tsx
    │   │   ├── analytics/
    │   │   │   ├── _layout.tsx
    │   │   │   └── index.tsx
    │   │   ├── bills/
    │   │   │   ├── [billId].tsx
    │   │   │   ├── _layout.tsx
    │   │   │   ├── create.tsx
    │   │   │   └── index.tsx
    │   │   ├── budget/
    │   │   │   ├── [budgetId].tsx
    │   │   │   ├── _layout.tsx
    │   │   │   └── create.tsx
    │   │   ├── categories/
    │   │   │   ├── [categoryId].tsx
    │   │   │   ├── _layout.tsx
    │   │   │   ├── create.tsx
    │   │   │   └── index.tsx
    │   │   ├── data/
    │   │   │   ├── clear-data.tsx
    │   │   │   └── export.tsx
    │   │   ├── expenses/
    │   │   │   ├── [expenseId].tsx
    │   │   │   └── _layout.tsx
    │   │   ├── preferences/
    │   │   │   ├── appearance.tsx
    │   │   │   └── reminders.tsx
    │   │   ├── profile/
    │   │   │   └── edit.tsx
    │   │   ├── _layout.tsx
    │   │   ├── explore.tsx
    │   │   └── index.tsx
    │   ├── components/
    │   │   ├── analytics/
    │   │   │   ├── CategoryBreakdown.tsx
    │   │   │   ├── CategoryLegend.tsx
    │   │   │   ├── SpendingChart.tsx
    │   │   │   └── SpendingInsightCard.tsx
    │   │   ├── bills/
    │   │   │   ├── BillCard.tsx
    │   │   │   ├── BillForm.tsx
    │   │   │   └── BillRow.tsx
    │   │   ├── budgets/
    │   │   │   ├── BudgetCard.tsx
    │   │   │   ├── BudgetForm.tsx
    │   │   │   ├── BudgetProgressBar.tsx
    │   │   │   └── BudgetStatus.tsx
    │   │   ├── categories/
    │   │   │   ├── CategoryForm.tsx
    │   │   │   └── CategoryRow.tsx
    │   │   ├── common/
    │   │   │   ├── AmountText.tsx
    │   │   │   ├── AppHeader.tsx
    │   │   │   ├── ConfirmationDialog.tsx
    │   │   │   ├── EmptyState.tsx
    │   │   │   ├── ErrorState.tsx
    │   │   │   ├── FeedbackMessage.tsx
    │   │   │   ├── LoadingState.tsx
    │   │   │   ├── PrimaryButton.tsx
    │   │   │   ├── ScreenContainer.tsx
    │   │   │   ├── SecondaryButton.tsx
    │   │   │   ├── SummaryCard.tsx
    │   │   │   └── TextButton.tsx
    │   │   ├── expenses/
    │   │   │   ├── CategoryChip.tsx
    │   │   │   ├── CategorySelector.tsx
    │   │   │   ├── ExpenseAmountDisplay.tsx
    │   │   │   ├── ExpenseForm.tsx
    │   │   │   ├── TransactionList.tsx
    │   │   │   └── TransactionRow.tsx
    │   │   ├── forms/
    │   │   │   ├── AmountInput.tsx
    │   │   │   ├── DateField.tsx
    │   │   │   ├── FormError.tsx
    │   │   │   ├── FormLabel.tsx
    │   │   │   └── TextField.tsx
    │   │   ├── navigation/
    │   │   │   ├── BottomTabBar.tsx
    │   │   │   └── NavigationButton.tsx
    │   │   ├── settings/
    │   │   │   ├── ProfileCard.tsx
    │   │   │   ├── SettingsRow.tsx
    │   │   │   ├── SettingsSection.tsx
    │   │   │   └── ThemeSelector.tsx
    │   │   ├── ui/
    │   │   │   └── collapsible.tsx
    │   │   ├── animated-icon.module.css
    │   │   ├── animated-icon.tsx
    │   │   ├── animated-icon.web.tsx
    │   │   ├── app-tabs.tsx
    │   │   ├── app-tabs.web.tsx
    │   │   ├── external-link.tsx
    │   │   ├── hint-row.tsx
    │   │   ├── themed-text.tsx
    │   │   ├── themed-view.tsx
    │   │   └── web-badge.tsx
    │   ├── constants/
    │   │   ├── app.ts
    │   │   ├── categories.ts
    │   │   ├── navigation.ts
    │   │   ├── storage.ts
    │   │   └── theme.ts
    │   ├── context/
    │   │   ├── AppProvider.tsx
    │   │   ├── DatabaseProvider.tsx
    │   │   └── ThemeProvider.tsx
    │   ├── database/
    │   │   ├── migrations/
    │   │   │   └── .gitkeep
    │   │   ├── seed/
    │   │   │   └── .gitkeep
    │   │   ├── database.ts
    │   │   ├── index.ts
    │   │   └── schema.ts
    │   ├── features/
    │   │   ├── analytics/
    │   │   │   └── .gitkeep
    │   │   ├── bills/
    │   │   │   └── .gitkeep
    │   │   ├── budgets/
    │   │   │   └── .gitkeep
    │   │   ├── categories/
    │   │   │   └── .gitkeep
    │   │   ├── data-management/
    │   │   │   └── .gitkeep
    │   │   ├── expenses/
    │   │   │   └── .gitkeep
    │   │   ├── history/
    │   │   │   └── .gitkeep
    │   │   ├── onboarding/
    │   │   │   └── .gitkeep
    │   │   ├── profile/
    │   │   │   └── .gitkeep
    │   │   └── settings/
    │   │       └── .gitkeep
    │   ├── hooks/
    │   │   ├── useAnalytics.ts
    │   │   ├── useBills.ts
    │   │   ├── useBudgets.ts
    │   │   ├── useCategories.ts
    │   │   ├── use-color-scheme.ts
    │   │   ├── use-color-scheme.web.ts
    │   │   ├── useExpenseForm.ts
    │   │   ├── useExpenses.ts
    │   │   ├── useProfile.ts
    │   │   ├── useTheme.ts
    │   │   └── use-theme.ts
    │   ├── repositories/
    │   │   ├── bill.repository.ts
    │   │   ├── budget.repository.ts
    │   │   ├── category.repository.ts
    │   │   ├── expense.repository.ts
    │   │   ├── profile.repository.ts
    │   │   └── settings.repository.ts
    │   ├── services/
    │   │   ├── analytics.service.ts
    │   │   ├── bill.service.ts
    │   │   ├── budget.service.ts
    │   │   ├── category.service.ts
    │   │   ├── expense.service.ts
    │   │   ├── export.service.ts
    │   │   └── notification.service.ts
    │   ├── store/
    │   │   ├── bill.store.ts
    │   │   ├── budget.store.ts
    │   │   ├── category.store.ts
    │   │   ├── expense.store.ts
    │   │   ├── index.ts
    │   │   ├── profile.store.ts
    │   │   └── settings.store.ts
    │   ├── theme/
    │   │   ├── colors.ts
    │   │   ├── dark.ts
    │   │   ├── index.ts
    │   │   ├── light.ts
    │   │   ├── radius.ts
    │   │   ├── shadows.ts
    │   │   ├── spacing.ts
    │   │   └── typography.ts
    │   ├── types/
    │   │   ├── bill.types.ts
    │   │   ├── budget.types.ts
    │   │   ├── category.types.ts
    │   │   ├── expense.types.ts
    │   │   ├── index.ts
    │   │   ├── navigation.types.ts
    │   │   ├── profile.types.ts
    │   │   └── settings.types.ts
    │   ├── utils/
    │   │   ├── calculations.ts
    │   │   ├── currency.ts
    │   │   ├── date.ts
    │   │   ├── formatters.ts
    │   │   ├── identifiers.ts
    │   │   └── validation.ts
    │   └── global.css
    ├── tests/
    │   ├── components/
    │   │   └── .gitkeep
    │   ├── features/
    │   │   └── .gitkeep
    │   ├── fixtures/
    │   │   └── .gitkeep
    │   ├── integration/
    │   │   └── .gitkeep
    │   └── unit/
    │       ├── calculations.test.ts
    │       ├── currency.test.ts
    │       ├── date.test.ts
    │       └── validation.test.ts
    ├── .gitignore
    ├── app.json
    ├── LICENSE
    ├── package.json
    ├── README.md
    ├── STRUCTURE.md
    └── tsconfig.json
```
