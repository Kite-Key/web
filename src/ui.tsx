import { useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Info, XCircle, type LucideIcon } from 'lucide-react';
import { SEMANTIC_COLORS, type SemanticTone } from './colors.js';

/*
 * Shared UI primitives. Build screens on these instead of re-declaring label, tooltip or stat styles, so
 * typography and meaning change in one place. The ui-design skill holds the rules they encode.
 */

/** Class for the one card per page section. Don't nest cards inside cards. */
export const sectionCard = 'rounded-xl border border-kk-border bg-kk-surface p-5 shadow-xs';

/** Inline color style for a semantic tone (bad, warning, good, info, neutral) from the graph palette. */
export function toneStyle(tone?: SemanticTone): CSSProperties | undefined {
	return tone ? { color: SEMANTIC_COLORS[tone] } : undefined;
}

function cx(...parts: Array<string | false | null | undefined>): string {
	return parts.filter(Boolean).join(' ');
}

const TOOLTIP_WIDTH = 280;

/** A small "i" button that explains jargon on hover, focus or tap. Renders through a portal so tables don't clip it. */
export function InfoTip({ children, label = 'More info' }: { children: ReactNode; label?: string }) {
	const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
	const button = useRef<HTMLButtonElement>(null);
	const id: string = useId();
	const show = () => {
		const rect: DOMRect | undefined = button.current?.getBoundingClientRect();
		if (!rect) {
			return;
		}
		const left: number = Math.max(8, Math.min(window.innerWidth - TOOLTIP_WIDTH - 8, rect.left + rect.width / 2 - TOOLTIP_WIDTH / 2));
		setPosition({ top: rect.bottom + 6, left });
	};
	const hide = () => setPosition(null);
	return (
		<>
			<button
				ref={button}
				type="button"
				data-link-btn
				aria-label={label}
				aria-describedby={position ? id : undefined}
				className="inline-flex cursor-help align-middle text-kk-faint hover:text-kk-accent focus:text-kk-accent focus:outline-none"
				onMouseEnter={show}
				onMouseLeave={hide}
				onFocus={show}
				onBlur={hide}
				onClick={(event) => {
					event.preventDefault();
					event.stopPropagation();
					if (position) {
						hide();
					} else {
						show();
					}
				}}
			>
				<Info className="h-3.5 w-3.5" aria-hidden />
			</button>
			{position &&
				createPortal(
					<div
						id={id}
						role="tooltip"
						className="ui-infotip-panel pointer-events-none fixed z-[200] w-[280px] rounded-md bg-kk-tooltip px-3 py-2 text-xs leading-relaxed font-normal text-white shadow-lg"
						style={{ top: position.top, left: position.left }}
					>
						{children}
					</div>,
					document.body,
				)}
		</>
	);
}

/** The one label style. Pass `hint` to attach an explanation tooltip. */
export function Label({ children, hint, className }: { children: ReactNode; hint?: ReactNode; className?: string }) {
	return (
		<span className={cx('ui-label', className)}>
			{children}
			{hint && (
				<span className="ml-1 inline-block align-middle">
					<InfoTip label={typeof children === 'string' ? `What is ${children}?` : 'More info'}>{hint}</InfoTip>
				</span>
			)}
		</span>
	);
}

/** A flat key figure: label, value and an optional one-line note. */
export function Stat({ label, hint, value, sub, tone }: { label: ReactNode; hint?: ReactNode; value: ReactNode; sub?: ReactNode; tone?: SemanticTone }) {
	return (
		<div className="min-w-0">
			<Label hint={hint}>{label}</Label>
			<div className="mt-0.5 text-lg font-semibold text-kk-ink" style={toneStyle(tone)}>
				{value}
			</div>
			{sub && <div className="text-xs text-kk-muted">{sub}</div>}
		</div>
	);
}

export type StatusSeverity = 'danger' | 'warning' | 'info' | 'ok';

const SEVERITY_TONE: Record<StatusSeverity, SemanticTone> = { danger: 'bad', warning: 'warning', info: 'info', ok: 'good' };
const SEVERITY_ICON: Record<StatusSeverity, LucideIcon> = { danger: XCircle, warning: AlertTriangle, info: Info, ok: CheckCircle2 };

/** Status icon colored by meaning: rose is bad, golden is a warning, altitude is info, lime is good. */
export function StatusIcon({ severity, className = 'h-4 w-4' }: { severity: StatusSeverity; className?: string }) {
	const Icon: LucideIcon = SEVERITY_ICON[severity];
	return <Icon className={cx('shrink-0', className)} style={toneStyle(SEVERITY_TONE[severity])} aria-hidden />;
}

/** One card per page section, with an optional title, explanation tooltip and header actions. */
export function Card({ title, hint, actions, children, className }: { title?: ReactNode; hint?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
	return (
		<section className={cx(sectionCard, className)}>
			{(title || actions) && (
				<header className="mb-4 flex flex-wrap items-center justify-between gap-2">
					{title && (
						<h2 className="inline-flex items-center gap-1.5 text-base font-semibold text-kk-ink-strong">
							{title}
							{hint && <InfoTip label={typeof title === 'string' ? `About ${title}` : 'More info'}>{hint}</InfoTip>}
						</h2>
					)}
					{actions && <div className="flex items-center gap-2">{actions}</div>}
				</header>
			)}
			{children}
		</section>
	);
}

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
	primary: 'bg-kk-accent text-white hover:bg-kk-accent-strong',
	secondary: 'border border-kk-border bg-kk-surface text-kk-ink-strong hover:bg-kk-hover',
	ghost: 'text-kk-ink-strong hover:bg-kk-hover',
	danger: 'bg-kk-bad text-white hover:opacity-90',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	icon?: LucideIcon;
}

export function Button({ variant = 'secondary', icon: Icon, className, children, type = 'button', ...rest }: ButtonProps) {
	return (
		<button
			type={type}
			className={cx(
				'inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
				BUTTON_VARIANTS[variant],
				className,
			)}
			{...rest}
		>
			{Icon && <Icon className="h-4 w-4" aria-hidden />}
			{children}
		</button>
	);
}

/** A small status or category tag. Give it a tone only when it means good, bad, warning or info. */
export function Badge({ children, tone, title }: { children: ReactNode; tone?: SemanticTone; title?: string }) {
	const style: CSSProperties | undefined = tone ? { color: SEMANTIC_COLORS[tone], borderColor: SEMANTIC_COLORS[tone] } : undefined;
	return (
		<span data-badge title={title} className="inline-flex items-center rounded-full border border-kk-border px-2 py-0.5 text-xs font-medium text-kk-muted" style={style}>
			{children}
		</span>
	);
}

export interface TabItem<TId extends string> {
	id: TId;
	label: ReactNode;
}

/** Tabs that switch content inside a page. Uses the data-tab-btn hook for vintage mode. */
export function Tabs<TId extends string>({ items, value, onChange, label }: { items: ReadonlyArray<TabItem<TId>>; value: TId; onChange: (id: TId) => void; label: string }) {
	return (
		<div role="tablist" aria-label={label} className="flex flex-wrap gap-1 border-b border-kk-border">
			{items.map((item) => {
				const selected: boolean = item.id === value;
				return (
					<button
						key={item.id}
						type="button"
						role="tab"
						data-tab-btn
						aria-selected={selected}
						onClick={() => onChange(item.id)}
						className={cx(
							'-mb-px border-b-2 px-3 py-2 text-sm transition-colors',
							selected ? 'border-kk-accent font-semibold text-kk-accent' : 'border-transparent text-kk-muted hover:text-kk-ink-strong',
						)}
					>
						{item.label}
					</button>
				);
			})}
		</div>
	);
}

/** What to show when a list or page has nothing in it yet: what it is, and what to do next. */
export function EmptyState({ icon: Icon, title, children, action }: { icon?: LucideIcon; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
	return (
		<div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
			{Icon && <Icon className="h-8 w-8 text-kk-faint" aria-hidden />}
			<div className="text-sm font-semibold text-kk-ink-strong">{title}</div>
			{children && <div className="max-w-md text-sm text-kk-muted">{children}</div>}
			{action && <div className="mt-2">{action}</div>}
		</div>
	);
}

/** A form field: the standard label, an optional hint tooltip, the control, and an optional error. */
export function Field({ label, hint, error, children, htmlFor }: { label: ReactNode; hint?: ReactNode; error?: ReactNode; children: ReactNode; htmlFor?: string }) {
	return (
		<div className="flex flex-col gap-1">
			<span className="ui-label inline-flex items-center gap-1">
				<label htmlFor={htmlFor}>{label}</label>
				{hint && <InfoTip label={typeof label === 'string' ? `What is ${label}?` : 'More info'}>{hint}</InfoTip>}
			</span>
			{children}
			{error && (
				<div role="alert" className="text-xs" style={toneStyle('bad')}>
					{error}
				</div>
			)}
		</div>
	);
}

/** Class for text inputs, selects and text areas so every form looks the same. */
export const inputClass = 'w-full rounded-md border border-kk-border bg-kk-surface px-3 py-1.5 text-sm text-kk-ink placeholder:text-kk-faint focus:border-kk-accent focus:outline-none';
