import { useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { Menu, Paintbrush, Search, X, type LucideIcon } from 'lucide-react';
import { useThemeMode, type ThemeModeOptions } from './theme.js';

export interface NavItem {
	id: string;
	label: string;
	href: string;
	icon?: LucideIcon;
	/** Small trailing content such as a count. */
	badge?: ReactNode;
}

export interface NavSection {
	/** Optional heading shown above the items. Sentence case. */
	label?: string;
	items: ReadonlyArray<NavItem>;
}

export interface Brand {
	name: string;
	href?: string;
	/** A mark shown before the name: an img, an svg or an emoji. */
	logo?: ReactNode;
	/** For white-label products, for example "Powered by Sift". Shown in the footer. */
	poweredBy?: ReactNode;
}

export interface AppShellProps {
	brand: Brand;
	nav: ReadonlyArray<NavSection>;
	/** Id of the current page's nav item. */
	activeId?: string;
	/**
	 * Called for plain left clicks on nav links so single-page apps can route without a reload. Modifier
	 * clicks (new tab, new window) keep normal link behavior.
	 */
	onNavigate?: (item: NavItem) => void;
	/** Shows a search box in the header. */
	search?: { placeholder: string; onSearch: (query: string) => void };
	/** Content between the search box and the account area, such as a tenant switcher. Moves into the navigation drawer on small screens. */
	headerActions?: ReactNode;
	/** Signed-in user menu or sign-in link. */
	account?: ReactNode;
	/** Shows the modern or vintage toggle. Defaults to true. */
	showModeToggle?: boolean;
	themeOptions?: ThemeModeOptions;
	/** Extra footer content. The brand, year and powered-by line are always shown. */
	footer?: ReactNode;
	children: ReactNode;
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
	return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * The standard application frame: fixed header (brand, search, actions, account, mode toggle), a left rail of
 * grouped navigation on wide screens, a drawer on phones, and a plain link bar in vintage mode.
 */
export function AppShell({ brand, nav, activeId, onNavigate, search, headerActions, account, showModeToggle = true, themeOptions, footer, children }: AppShellProps) {
	const [mode, setMode] = useThemeMode(themeOptions);
	const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
	const [query, setQuery] = useState<string>('');
	const allItems: NavItem[] = nav.flatMap((section) => [...section.items]);

	const linkProps = (item: NavItem) => ({
		href: item.href,
		'aria-current': item.id === activeId ? ('page' as const) : undefined,
		onClick: (event: MouseEvent<HTMLAnchorElement>) => {
			setDrawerOpen(false);
			if (onNavigate && isPlainLeftClick(event)) {
				event.preventDefault();
				onNavigate(item);
			}
		},
	});

	const submitSearch = (event: FormEvent) => {
		event.preventDefault();
		const trimmed: string = query.trim();
		if (trimmed && search) {
			search.onSearch(trimmed);
		}
	};

	const navList = (
		<nav aria-label="Main">
			{nav.map((section, index) => (
				<div key={section.label ?? index} className={index > 0 ? 'mt-4 border-t border-kk-border pt-4' : undefined}>
					{section.label && <div className="ui-label mb-1 px-3">{section.label}</div>}
					<ul className="flex flex-col gap-0.5">
						{section.items.map((item) => {
							const Icon: LucideIcon | undefined = item.icon;
							const active: boolean = item.id === activeId;
							return (
								<li key={item.id}>
									<a
										{...linkProps(item)}
										className={
											active
												? 'flex items-center gap-3 rounded-md bg-kk-accent-soft px-3 py-2 text-sm font-medium text-kk-accent-strong'
												: 'flex items-center gap-3 rounded-md px-3 py-2 text-sm text-kk-ink-strong transition-colors hover:bg-kk-hover hover:text-kk-accent'
										}
									>
										{Icon && <Icon className={active ? 'h-4 w-4 shrink-0 text-kk-accent' : 'h-4 w-4 shrink-0 text-kk-faint'} aria-hidden />}
										<span className="flex-1 truncate">{item.label}</span>
										{item.badge}
									</a>
								</li>
							);
						})}
					</ul>
				</div>
			))}
		</nav>
	);

	return (
		<div className="flex min-h-screen flex-col">
			<header data-kk-header className="fixed left-0 top-0 z-[90] w-full border-b border-kk-border bg-kk-surface">
				<div className="flex h-14 w-full items-center gap-3 px-3 sm:px-5">
					<button
						type="button"
						data-kk-menu-trigger
						onClick={() => setDrawerOpen(true)}
						aria-label="Open navigation menu"
						className="inline-flex h-8 w-8 items-center justify-center rounded-md text-kk-ink-strong hover:bg-kk-hover md:hidden"
					>
						<Menu className="h-5 w-5" aria-hidden />
					</button>
					<a href={brand.href ?? '/'} className="flex shrink-0 items-center gap-2 text-lg font-bold whitespace-nowrap text-kk-ink-strong no-underline">
						{brand.logo && <span className="flex items-center" aria-hidden>{brand.logo}</span>}
						<span>{brand.name}</span>
					</a>
					<div className="flex min-w-0 flex-1 justify-center">
						{search && (
							<form role="search" onSubmit={submitSearch} className="hidden w-full max-w-md items-center gap-2 rounded-full border border-kk-border bg-kk-canvas px-3.5 py-1.5 sm:flex">
								<Search className="h-4 w-4 shrink-0 text-kk-faint" aria-hidden />
								<input
									type="search"
									aria-label={search.placeholder}
									value={query}
									onChange={(event) => setQuery(event.target.value)}
									placeholder={search.placeholder}
									className="w-full bg-transparent text-sm text-kk-ink placeholder:text-kk-faint focus:outline-none"
								/>
							</form>
						)}
					</div>
					<div className="flex shrink-0 items-center gap-2">
						{headerActions && <div className="hidden items-center gap-2 md:flex">{headerActions}</div>}
						{account}
						{showModeToggle &&
							(mode === 'vintage' ? (
								<button type="button" data-link-btn onClick={() => setMode('modern')} title="Switch to modern UI" className="px-2 py-1 text-sm underline">
									modern
								</button>
							) : (
								<button
									type="button"
									onClick={() => setMode('vintage')}
									aria-label="Switch to vintage UI"
									title="Switch to vintage UI"
									className="inline-flex h-8 w-8 items-center justify-center rounded-md text-kk-muted transition-colors hover:bg-kk-hover hover:text-kk-accent"
								>
									<Paintbrush className="h-4 w-4" aria-hidden />
								</button>
							))}
					</div>
				</div>
				<nav data-kk-vintage-nav aria-label="Main" className="hidden border-t border-kk-border px-5 py-1.5 text-sm">
					{allItems.map((item, index) => (
						<span key={item.id}>
							{index > 0 && <span aria-hidden> | </span>}
							<a {...linkProps(item)} className={item.id === activeId ? 'font-bold' : undefined}>
								{item.label}
							</a>
						</span>
					))}
				</nav>
			</header>

			{drawerOpen && (
				<div className="fixed inset-0 z-[100] flex md:hidden">
					<div className="fixed inset-0 bg-slate-900/40" onClick={() => setDrawerOpen(false)} aria-hidden />
					<div role="dialog" aria-modal="true" aria-label="Navigation" className="relative z-10 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-kk-surface p-4 shadow-xl">
						<div className="mb-4 flex items-center justify-between">
							<span className="font-bold text-kk-ink-strong">{brand.name}</span>
							<button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close navigation menu" className="rounded-md p-1 text-kk-muted hover:bg-kk-hover">
								<X className="h-5 w-5" aria-hidden />
							</button>
						</div>
						{headerActions && <div className="mb-4 flex flex-col gap-2 border-b border-kk-border pb-4">{headerActions}</div>}
						{navList}
					</div>
				</div>
			)}

			<aside data-kk-sidenav className="fixed left-0 top-14 z-[80] hidden h-[calc(100vh-3.5rem)] w-60 overflow-y-auto border-r border-kk-border bg-kk-surface px-3 py-5 md:block">
				{navList}
			</aside>

			<main data-kk-main className="mt-14 min-w-0 flex-1 md:ml-60">
				{children}
			</main>

			<footer data-kk-footer className="border-t border-kk-border px-5 py-4 text-xs text-kk-muted md:ml-60">
				<div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
					<span>
						© {new Date().getFullYear()} {brand.name}
						{brand.poweredBy && <span> · {brand.poweredBy}</span>}
					</span>
					{footer}
				</div>
			</footer>
		</div>
	);
}

/** Page wrapper with the standard width, padding, title and optional summary line and actions. */
export function Page({ title, summary, actions, children }: { title: ReactNode; summary?: ReactNode; actions?: ReactNode; children: ReactNode }) {
	return (
		<div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
			<div className="mb-5 flex flex-wrap items-end justify-between gap-3">
				<div className="min-w-0">
					<h1 className="text-2xl font-bold text-kk-ink-strong">{title}</h1>
					{summary && <p className="mt-1 text-sm text-kk-muted">{summary}</p>}
				</div>
				{actions && <div className="flex items-center gap-2">{actions}</div>}
			</div>
			<div className="flex flex-col gap-5">{children}</div>
		</div>
	);
}
