# @kite-key/ui

Shared React frontend for Kite & Key business applications (Sift, Heirloom, finances and others). It provides:

- **App shell**: header, left navigation, mobile drawer, tenant switcher, account menu, sign-in panel and footer.
- **Primitives**: one label style, accessible tooltips, stats, status icons, cards, buttons, badges, tabs, empty states and form fields.
- **Modern and vintage themes**: shared with taylorchasewhite.com, including the iframe theme handshake.
- **ApexCharts theme**: the standard graph palette with semantic colors and a dashed baseline.
- **API client**: typed `fetch` helpers that understand problem details, antiforgery tokens and bearer tokens.

The stack is React 19, Tailwind CSS v4, lucide-react icons and, optionally, ApexCharts.

## Install

```sh
npm install @kite-key/ui
# only if you use charts
npm install apexcharts react-apexcharts
```

In the app's main stylesheet (Tailwind v4):

```css
@import "tailwindcss";
@import "@kite-key/ui/styles.css";
```

The package's stylesheet tells Tailwind to scan the package itself, so its classes are generated in your build.

## Use

```tsx
import { AppShell, Page, Card, Stat, TenantSwitcher, AccountMenu, createApiClient, useSession } from '@kite-key/ui';
import { Chart, BASELINE } from '@kite-key/ui/charts';

const api = createApiClient({ antiforgery: { cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' } });

export function App() {
	const [session] = useSession<{ name: string }>(api, '/api/me');
	return (
		<AppShell
			brand={{ name: 'Sift', logo: <Logo /> }}
			nav={[{ items: [{ id: 'home', label: 'Home', href: '/' }] }]}
			activeId="home"
			headerActions={<TenantSwitcher tenants={tenants} value={tenantId} onChange={switchTenant} />}
			account={session.status === 'signed-in' && <AccountMenu name={session.user.name} signOutHref="/auth/sign-out" />}
		>
			<Page title="Your documents" summary="Everything from your last box is filed.">
				<Card title="This month">
					<Stat label="Documents" value={128} sub="1,912 pages" />
				</Card>
			</Page>
		</AppShell>
	);
}
```

Run `npm run playground` in this repository to see every component in both themes.

## Branding

Every color is a CSS variable named `--color-kk-*`, which Tailwind exposes as utilities such as `bg-kk-surface`, `text-kk-muted` and `border-kk-accent`. A brand overrides the variables it needs, and only in modern mode, so vintage stays the same everywhere:

```css
html[data-brand="heirloom"]:not([data-mode="vintage"]) {
	--color-kk-accent: #7a4f2a;
	--color-kk-accent-soft: #f3ebe2;
}
```

Set `brand.poweredBy` on `AppShell` to show "Powered by Sift" in the footer.

## Theme mode

`useThemeMode()` keeps `<html data-mode>` in sync with local storage (`tcw-site-mode`), with other tabs, and with a parent page when the app is in an iframe. `AppShell` calls it for you. Pass `themeOptions` to change the storage key or turn off the iframe handshake.

## Conventions

These follow the `ui-design` skill:

- Use `Label` (or the `ui-label` utility) for every label, and `ui-table-head` for table headers.
- Never use all caps.
- Give every piece of jargon an `InfoTip`.
- Use semantic colors only for meaning; use `CATEGORICAL_COLORS` for series.
- Use one card per section.

`npm run guard` fails the build on space indentation or uppercase styling.

## Develop

```sh
npm install
npm run playground   # http://localhost:5199
npm run verify       # guard, typecheck, tests, build
```

On Windows, the scripts call `node` directly because npm's `.cmd` shims break on paths that contain `&` (such as `Kite & Key`).

## Release

Releases are published to npm from GitHub Actions with provenance, using npm trusted publishing (no tokens).

1. Update `CHANGELOG.md`.
2. `npm version <patch|minor|major>`. This commits the version and creates a `vX.Y.Z` tag.
3. `git push --follow-tags`.

The `Release` workflow checks that the tag matches `package.json` and is on `main`, runs `npm run verify`, then publishes. The npm trusted publisher is set to `Kite-Key/web`, workflow `release.yml`, environment `npm`. Renaming any of those breaks publishing until the setting on npmjs.com (package settings, trusted publisher) is updated to match. Members of the `kite-key` npm org need two-factor authentication to publish by hand.

To pick up a release, consuming apps run `npm update @kite-key/ui` (Dependabot does this weekly).

## License

MIT. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
