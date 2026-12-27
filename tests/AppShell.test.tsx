import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FileText, Inbox } from 'lucide-react';
import { AppShell, type NavSection } from '../src/AppShell';
import { readThemeMode } from '../src/theme';

const nav: NavSection[] = [
	{ items: [{ id: 'home', label: 'Home', href: '/', icon: Inbox }] },
	{ label: 'Library', items: [{ id: 'documents', label: 'Documents', href: '/documents', icon: FileText }] },
];

describe('AppShell', () => {
	beforeEach(() => {
		document.documentElement.removeAttribute('data-mode');
		window.localStorage.clear();
	});
	afterEach(cleanup);

	it('marks the active item and routes plain clicks through onNavigate', () => {
		const onNavigate = vi.fn();
		render(
			<AppShell brand={{ name: 'Sift' }} nav={nav} activeId="documents" onNavigate={onNavigate}>
				<p>content</p>
			</AppShell>,
		);

		const current: HTMLElement[] = screen.getAllByRole('link', { current: 'page' });
		expect(current.every((link) => link.textContent === 'Documents')).toBe(true);

		const home: HTMLElement = screen.getAllByRole('link', { name: 'Home' })[0]!;
		fireEvent.click(home);
		expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: 'home' }));

		onNavigate.mockClear();
		fireEvent.click(home, { ctrlKey: true });
		expect(onNavigate).not.toHaveBeenCalled();
	});

	it('toggles vintage mode on the html element and remembers it', () => {
		render(
			<AppShell brand={{ name: 'Sift' }} nav={nav}>
				<p>content</p>
			</AppShell>,
		);

		fireEvent.click(screen.getByRole('button', { name: 'Switch to vintage UI' }));

		expect(document.documentElement.getAttribute('data-mode')).toBe('vintage');
		expect(window.localStorage.getItem('tcw-site-mode')).toBe('vintage');
		expect(readThemeMode()).toBe('vintage');
		expect(screen.getByRole('button', { name: 'modern' })).toBeTruthy();
	});

	it('follows the embedding page through the tcw:theme-mode message', () => {
		render(
			<AppShell brand={{ name: 'Sift' }} nav={nav}>
				<p>content</p>
			</AppShell>,
		);

		act(() => {
			window.dispatchEvent(new MessageEvent('message', { data: { type: 'tcw:theme-mode', mode: 'vintage' } }));
		});

		expect(document.documentElement.getAttribute('data-mode')).toBe('vintage');
	});

	it('submits trimmed searches', () => {
		const onSearch = vi.fn();
		render(
			<AppShell brand={{ name: 'Sift' }} nav={nav} search={{ placeholder: 'Search documents', onSearch }}>
				<p>content</p>
			</AppShell>,
		);

		const box: HTMLElement = screen.getByRole('searchbox', { name: 'Search documents' });
		fireEvent.change(box, { target: { value: '  water bill  ' } });
		fireEvent.submit(box.closest('form')!);

		expect(onSearch).toHaveBeenCalledWith('water bill');
	});
});
