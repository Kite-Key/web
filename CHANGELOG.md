# Changelog

All notable changes to `@kite-key/ui` are listed here. Versions follow [semantic versioning](https://semver.org/).

## 0.1.1

- First release published from GitHub Actions through npm trusted publishing, with signed provenance. No code changes.

## 0.1.0

First release.

- `AppShell` and `Page`: header with brand, search, header actions, account area and the modern/vintage toggle; a left rail with sections and counts; a mobile drawer; a vintage link bar; a footer with a "powered by" line.
- `TenantSwitcher`, `AccountMenu` and `SignInPanel` for multi-customer apps with federated and single sign-on providers.
- Primitives adapted from finances: `Label`, `InfoTip`, `Stat`, `StatusIcon`, `Card`, `Button`, `Badge`, `Tabs`, `EmptyState`, `Field`, `sectionCard`, `toneStyle` and `inputClass`.
- `styles.css`: Tailwind v4 theme tokens (`--color-kk-*`), the `ui-label` and `ui-table-head` utilities, and the full vintage theme.
- `useThemeMode`: shared `tcw-site-mode` storage key and the `tcw:theme-mode` iframe handshake.
- `createApiClient`, `ApiError`, `useAsync` and `useSession` for same-origin JSON APIs that return problem details.
- `@kite-key/ui/charts`: `Chart`, `chartOptions` and `BASELINE` on ApexCharts with the standard graph palette.
