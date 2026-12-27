import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BarChart3, FileText, Inbox, Search, Settings, Sparkles, Users } from 'lucide-react';
import { AccountMenu, AppShell, Badge, Button, Card, EmptyState, Field, Label, Page, Stat, StatusIcon, Tabs, TenantSwitcher, inputClass, type NavSection } from '../src/index';
import { BASELINE, Chart } from '../src/charts';
import { CATEGORICAL_COLORS, SEMANTIC_COLORS } from '../src/colors';
import './styles.css';

const NAV: NavSection[] = [
	{ items: [{ id: 'home', label: 'Home', href: '#home', icon: Inbox }] },
	{
		label: 'Library',
		items: [
			{ id: 'documents', label: 'Documents', href: '#documents', icon: FileText, badge: <Badge>128</Badge> },
			{ id: 'search', label: 'Search and ask', href: '#search', icon: Search },
			{ id: 'insights', label: 'Insights', href: '#insights', icon: Sparkles },
		],
	},
	{
		label: 'Administration',
		items: [
			{ id: 'analytics', label: 'Analytics', href: '#analytics', icon: BarChart3 },
			{ id: 'people', label: 'People', href: '#people', icon: Users },
			{ id: 'settings', label: 'Settings', href: '#settings', icon: Settings },
		],
	},
];

const TENANTS = [
	{ id: 'white', name: 'White family', detail: 'Personal' },
	{ id: 'acme', name: 'Acme Law', detail: 'Business' },
];

type Brand = 'sift' | 'heirloom';
type TabId = 'overview' | 'review';

function App() {
	const [active, setActive] = useState<string>('home');
	const [tenant, setTenant] = useState<string>('white');
	const [brand, setBrand] = useState<Brand>('sift');
	const [tab, setTab] = useState<TabId>('overview');

	const switchBrand = (next: Brand) => {
		setBrand(next);
		document.documentElement.setAttribute('data-brand', next);
	};

	return (
		<AppShell
			brand={brand === 'sift' ? { name: 'Sift', logo: '📦' } : { name: 'Heirloom', logo: '🌳', poweredBy: 'Powered by Sift' }}
			nav={NAV}
			activeId={active}
			onNavigate={(item) => setActive(item.id)}
			search={{ placeholder: 'Search your documents', onSearch: (query) => window.alert(`Search: ${query}`) }}
			headerActions={<TenantSwitcher tenants={TENANTS} value={tenant} onChange={setTenant} />}
			account={<AccountMenu name="Taylor White" email="taylor@example.com" onSignOut={() => window.alert('Signed out')} />}
		>
			<Page
				title="Your documents"
				summary="3 documents need attention. Everything else from your last box is filed and searchable."
				actions={
					<>
						<Button onClick={() => switchBrand(brand === 'sift' ? 'heirloom' : 'sift')}>Switch to {brand === 'sift' ? 'Heirloom' : 'Sift'} brand</Button>
						<Button variant="primary" icon={Inbox}>
							Ship a box
						</Button>
					</>
				}
			>
				<Tabs
					label="Views"
					items={[
						{ id: 'overview', label: 'Overview' },
						{ id: 'review', label: 'Needs review' },
					]}
					value={tab}
					onChange={setTab}
				/>
				{tab === 'overview' ? (
					<>
						<Card title="This month" hint="Counts cover every box received in the last 30 days.">
							<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
								<Stat label="Boxes received" value="4" sub="2 still scanning" />
								<Stat label="Documents" value="128" sub="1,912 pages" />
								<Stat label="Open bills" value="3" tone="bad" sub="$412.18 due" hint="Bills with a due date in the future and no matching payment record." />
								<Stat label="OCR confidence" value="97%" tone="good" hint="Optical character recognition: how sure the scanner is that it read each word correctly. Low scores are sent to a person to check." />
							</div>
						</Card>
						<Card title="Is scanning keeping up with boxes coming in?" hint="Pages scanned per week against pages received. The dashed line is the eight-week average.">
							<Chart
								type="line"
								height={260}
								series={[
									{ name: 'Pages received', data: [320, 410, 380, 520, 610, 480, 700, 650] },
									{ name: 'Pages scanned', data: [300, 400, 390, 500, 560, 520, 640, 690] },
									{ name: 'Average', data: [509, 509, 509, 509, 509, 509, 509, 509] },
								]}
								options={{
									colors: [CATEGORICAL_COLORS[0], CATEGORICAL_COLORS[1], BASELINE.color],
									stroke: { dashArray: [0, 0, BASELINE.dashArray] },
									xaxis: { categories: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'] },
								}}
							/>
						</Card>
						<Card title="Documents by kind">
							<Chart
								type="donut"
								height={240}
								series={[42, 31, 22, 18, 15]}
								options={{ labels: ['Bills', 'Statements', 'Tax records', 'Letters', 'Receipts'], colors: [...CATEGORICAL_COLORS] }}
							/>
						</Card>
					</>
				) : (
					<Card title="Needs review" actions={<Button variant="ghost">Mark all reviewed</Button>}>
						<ul className="divide-y divide-kk-border text-sm">
							<li className="flex items-center gap-2 py-2">
								<StatusIcon severity="danger" /> Water bill, page 2 is illegible <Badge tone="bad">Overdue</Badge>
							</li>
							<li className="flex items-center gap-2 py-2">
								<StatusIcon severity="warning" /> Bank statement may be two documents <Badge tone="warning">Split?</Badge>
							</li>
							<li className="flex items-center gap-2 py-2">
								<StatusIcon severity="ok" /> Tax return 2024 <Badge tone="good">Filed</Badge>
							</li>
						</ul>
						<div className="mt-4 grid gap-3 sm:grid-cols-2">
							<Field label="Title" htmlFor="title">
								<input id="title" className={inputClass} defaultValue="Cincinnati Water Works bill" />
							</Field>
							<Field label="Amount due" htmlFor="amount" hint="The balance printed on the bill, not including late fees." error="Check this value against page 1.">
								<input id="amount" className={inputClass} defaultValue="$84.20" />
							</Field>
						</div>
					</Card>
				)}
				<Card title="Empty state">
					<EmptyState icon={Inbox} title="No boxes yet" action={<Button variant="primary">Get a shipping label</Button>}>
						Mail us any paperwork. We scan it, sort it into documents and make it searchable.
					</EmptyState>
				</Card>
				<div className="flex gap-3 text-xs">
					<Label>Semantic colors:</Label>
					{Object.entries(SEMANTIC_COLORS).map(([name, color]) => (
						<span key={name} style={{ color }}>
							{name}
						</span>
					))}
				</div>
			</Page>
		</AppShell>
	);
}

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
