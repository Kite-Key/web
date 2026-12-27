import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'modern' | 'vintage';

/** Shared with taylorchasewhite.com so a choice made on the blog carries into every app. */
export const THEME_STORAGE_KEY = 'tcw-site-mode';

const REQUEST_MESSAGE = 'tcw:request-theme-mode';
const MODE_MESSAGE = 'tcw:theme-mode';

export function isThemeMode(value: unknown): value is ThemeMode {
	return value === 'modern' || value === 'vintage';
}

/** Reads the current mode: the html data-mode attribute first, then local storage, then modern. */
export function readThemeMode(storageKey: string = THEME_STORAGE_KEY): ThemeMode {
	if (typeof document === 'undefined') {
		return 'modern';
	}
	const attribute: string | null = document.documentElement.getAttribute('data-mode');
	if (isThemeMode(attribute)) {
		return attribute;
	}
	try {
		const stored: string | null = window.localStorage.getItem(storageKey);
		if (isThemeMode(stored)) {
			return stored;
		}
	} catch {
		// Storage can be blocked (private mode, sandboxed iframes); fall back to the default.
	}
	return 'modern';
}

/** Sets html[data-mode] and remembers the choice. */
export function applyThemeMode(mode: ThemeMode, storageKey: string = THEME_STORAGE_KEY): void {
	document.documentElement.setAttribute('data-mode', mode);
	try {
		window.localStorage.setItem(storageKey, mode);
	} catch {
		// Storage can be blocked; the attribute alone still themes the page.
	}
}

export interface ThemeModeOptions {
	storageKey?: string;
	/**
	 * When the app runs inside an iframe on taylorchasewhite.com, ask the parent for its mode and follow
	 * its changes (the tcw:request-theme-mode / tcw:theme-mode handshake). Defaults to true.
	 */
	followParent?: boolean;
}

/** Current modern or vintage mode, kept in sync with the html attribute, storage, other tabs and an embedding page. */
export function useThemeMode(options: ThemeModeOptions = {}): [ThemeMode, (mode: ThemeMode) => void] {
	const storageKey: string = options.storageKey ?? THEME_STORAGE_KEY;
	const followParent: boolean = options.followParent ?? true;
	const [mode, setModeState] = useState<ThemeMode>(() => readThemeMode(storageKey));

	const setMode = useCallback(
		(next: ThemeMode) => {
			applyThemeMode(next, storageKey);
			setModeState(next);
		},
		[storageKey],
	);

	useEffect(() => {
		document.documentElement.setAttribute('data-mode', mode);
	}, [mode]);

	useEffect(() => {
		const onMessage = (event: MessageEvent) => {
			const data: unknown = event.data;
			if (typeof data === 'object' && data !== null && (data as { type?: unknown }).type === MODE_MESSAGE) {
				const next: unknown = (data as { mode?: unknown }).mode;
				if (isThemeMode(next)) {
					setMode(next);
				}
			}
		};
		const onStorage = (event: StorageEvent) => {
			if (event.key === storageKey && isThemeMode(event.newValue)) {
				setModeState(event.newValue);
			}
		};
		window.addEventListener('message', onMessage);
		window.addEventListener('storage', onStorage);
		if (followParent && window.parent !== window) {
			window.parent.postMessage({ type: REQUEST_MESSAGE }, '*');
		}
		return () => {
			window.removeEventListener('message', onMessage);
			window.removeEventListener('storage', onStorage);
		};
	}, [followParent, setMode, storageKey]);

	return [mode, setMode];
}
