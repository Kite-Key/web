import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Building2, ChevronDown, LogOut, User } from 'lucide-react';

export interface TenantOption {
	id: string;
	name: string;
	/** Secondary text, such as "Business" or "Personal". */
	detail?: string;
}

/**
 * Chooses the active tenant (customer account) for users who belong to more than one. Also works as a
 * development persona switcher. Renders nothing when there is only one option and `alwaysShow` is false.
 */
export function TenantSwitcher({ tenants, value, onChange, label = 'Account', alwaysShow = false }: { tenants: ReadonlyArray<TenantOption>; value: string; onChange: (id: string) => void; label?: string; alwaysShow?: boolean }) {
	const id: string = useId();
	if (tenants.length < 2 && !alwaysShow) {
		return null;
	}
	return (
		<div className="flex items-center gap-1.5">
			<Building2 className="hidden h-4 w-4 text-kk-faint sm:block" aria-hidden />
			<label htmlFor={id} className="sr-only">
				{label}
			</label>
			<select
				id={id}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="max-w-[15rem] truncate rounded-md border border-kk-border bg-kk-surface py-1 pr-7 pl-2 text-sm text-kk-ink-strong focus:border-kk-accent focus:outline-none"
			>
				{tenants.map((tenant) => (
					<option key={tenant.id} value={tenant.id}>
						{tenant.detail ? `${tenant.name} (${tenant.detail})` : tenant.name}
					</option>
				))}
			</select>
		</div>
	);
}

export interface AccountMenuProps {
	name: string;
	email?: string;
	/** Extra menu entries such as profile or settings links. */
	children?: ReactNode;
	onSignOut?: () => void;
	signOutHref?: string;
}

/** Signed-in user button with a small menu: who you are, extra entries, and sign out. */
export function AccountMenu({ name, email, children, onSignOut, signOutHref }: AccountMenuProps) {
	const [open, setOpen] = useState<boolean>(false);
	const container = useRef<HTMLDivElement>(null);
	const menuId: string = useId();

	useEffect(() => {
		if (!open) {
			return;
		}
		const onPointer = (event: PointerEvent) => {
			if (container.current && !container.current.contains(event.target as Node)) {
				setOpen(false);
			}
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOpen(false);
			}
		};
		document.addEventListener('pointerdown', onPointer);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('pointerdown', onPointer);
			document.removeEventListener('keydown', onKey);
		};
	}, [open]);

	return (
		<div ref={container} className="relative">
			<button
				type="button"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls={menuId}
				aria-label={`Account menu for ${name}`}
				onClick={() => setOpen((value) => !value)}
				className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-kk-ink-strong hover:bg-kk-hover"
			>
				<User className="h-4 w-4 text-kk-faint" aria-hidden />
				<span className="hidden max-w-[10rem] truncate sm:inline">{name}</span>
				<ChevronDown className="h-3.5 w-3.5 text-kk-faint" aria-hidden />
			</button>
			{open && (
				<div id={menuId} role="menu" className="absolute right-0 z-[95] mt-1 w-60 rounded-md border border-kk-border bg-kk-surface py-1 text-sm shadow-lg">
					<div className="border-b border-kk-border px-3 py-2">
						<div className="truncate font-medium text-kk-ink-strong">{name}</div>
						{email && <div className="truncate text-xs text-kk-muted">{email}</div>}
					</div>
					{children}
					{(onSignOut || signOutHref) &&
						(signOutHref ? (
							<a role="menuitem" href={signOutHref} className="flex items-center gap-2 px-3 py-2 text-kk-ink-strong hover:bg-kk-hover">
								<LogOut className="h-4 w-4 text-kk-faint" aria-hidden />
								Sign out
							</a>
						) : (
							<button role="menuitem" type="button" data-link-btn onClick={onSignOut} className="flex w-full items-center gap-2 px-3 py-2 text-left text-kk-ink-strong hover:bg-kk-hover">
								<LogOut className="h-4 w-4 text-kk-faint" aria-hidden />
								Sign out
							</button>
						))}
				</div>
			)}
		</div>
	);
}

export interface SignInProvider {
	id: string;
	/** Button text, for example "Continue with Google" or "Use company sign-in". */
	label: string;
	href: string;
	icon?: ReactNode;
}

/** Sign-in choices for federated providers (Google, Microsoft, Facebook) and business single sign-on. */
export function SignInPanel({ title = 'Sign in', summary, providers, children }: { title?: ReactNode; summary?: ReactNode; providers: ReadonlyArray<SignInProvider>; children?: ReactNode }) {
	return (
		<div className="mx-auto mt-16 w-full max-w-sm rounded-xl border border-kk-border bg-kk-surface p-6 shadow-xs">
			<h1 className="text-xl font-bold text-kk-ink-strong">{title}</h1>
			{summary && <p className="mt-1 text-sm text-kk-muted">{summary}</p>}
			<div className="mt-5 flex flex-col gap-2">
				{providers.map((provider) => (
					<a
						key={provider.id}
						href={provider.href}
						className="flex items-center justify-center gap-2 rounded-md border border-kk-border bg-kk-surface px-3 py-2 text-sm font-medium text-kk-ink-strong no-underline hover:bg-kk-hover"
					>
						{provider.icon}
						{provider.label}
					</a>
				))}
			</div>
			{children && <div className="mt-5 border-t border-kk-border pt-4 text-sm text-kk-muted">{children}</div>}
		</div>
	);
}
