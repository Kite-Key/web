# Architecture

## Why this package exists

Taylor's apps (finances, journal, news, the Firth archive, and now Sift and Heirloom) are React and Vite single-page apps built into an ASP.NET Core `wwwroot`. Each one had its own copy of the same header, labels, tooltips, chart palette and vintage theme, and the copies were drifting apart. `@kite-key/ui` is the single shared copy. It sits alongside the .NET `Kite-Key/*` libraries (`foundation`, `azure`, `ai`).

## Layout

```mermaid
flowchart LR
	app[Consuming app<br/>Vite + Tailwind v4] -->|import| index["@kite-key/ui"]
	app -->|import| charts["@kite-key/ui/charts"]
	app -->|"@import"| css["@kite-key/ui/styles.css"]
	index --> shell[AppShell, Page]
	index --> account[TenantSwitcher, AccountMenu, SignInPanel]
	index --> ui[Label, InfoTip, Stat, Card, Button, ...]
	index --> api[createApiClient, useSession]
	index --> theme[useThemeMode]
	charts --> apex[(ApexCharts, optional peer)]
	css --> tokens["--color-kk-* tokens + vintage rules"]
```

| Module | Purpose |
| --- | --- |
| `src/AppShell.tsx` | Frame: fixed header, 240px rail, mobile drawer, vintage link bar, footer. Header actions move into the drawer on small screens. |
| `src/account.tsx` | Tenant (customer) switcher, account menu, sign-in panel for federated and SSO providers. |
| `src/ui.tsx` | Primitives. Adapted from `finances/src/Finances.Web/src/components/ui.tsx`. |
| `src/colors.ts` | Graph palette, semantic colors, categorical series colors. Adapted from finances `lib/colors.ts`. |
| `src/theme.ts` | Modern/vintage mode: `tcw-site-mode` storage key and the `tcw:request-theme-mode` / `tcw:theme-mode` iframe handshake used by taylorchasewhite.com. |
| `src/api.ts` | `fetch` wrapper: JSON bodies, problem details to `ApiError`, antiforgery header, bearer tokens, 401 callback. |
| `src/charts.tsx` | ApexCharts defaults and `Chart` wrapper (separate entry so apps without charts never load ApexCharts). |
| `src/styles.css` | Tailwind v4 `@theme` tokens, `ui-label` / `ui-table-head` utilities, tooltip animation, full vintage theme. |

## Decisions

1. **React, not Blazor.** The recent apps all use React, Vite and Tailwind. The MudBlazor shell in `Kite-Key/Application` stays where it is.
2. **Tailwind v4 is a peer dependency, and the package ships class names, not compiled CSS.** `styles.css` contains `@source "./"`, so the consuming app's Tailwind build generates exactly the classes it uses, with no duplicate utilities and no version skew.
3. **Brands are CSS variables.** Every color is a `--color-kk-*` token. Brands such as Heirloom override the tokens in modern mode only, so vintage looks the same in every app.
4. **The shell is brand-agnostic.** It takes brand, navigation and account content as props. Blog-specific chrome (the finances `SiteShell`) stays in that app.
5. **ApexCharts is optional.** It is a separate `./charts` entry with optional peers.
6. **Same-origin cookies first.** The API client defaults to `credentials: 'same-origin'` and the ASP.NET Core antiforgery header, which matches backends that serve the SPA from `wwwroot`. Bearer tokens are supported for apps that need them.
7. **Public npm with trusted publishing.** Public packages install without credentials in every app and CI. GitHub Packages was rejected because it needs a token even to install. Releases are tag-driven and use OIDC, so no npm token is stored anywhere.
8. **Tabs and no all caps, enforced.** `scripts/guard.mjs` runs in CI, alongside the `.editorconfig`.

## Updating consumers

Apps depend on `^0.x` ranges and get weekly Dependabot pull requests. A breaking change gets a minor bump while the package is below 1.0, and a major bump after that, with a migration note in `CHANGELOG.md`.
