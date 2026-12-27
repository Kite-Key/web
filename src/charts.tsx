import type { ReactNode } from 'react';
import ReactApexChart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import { GRAPH_COLORS, SERIES_PALETTE } from './colors.js';
import { useThemeMode, type ThemeMode } from './theme.js';
import { InfoTip } from './ui.js';

type PlainObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is PlainObject {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function merge(base: PlainObject, overrides: PlainObject): PlainObject {
	const result: PlainObject = { ...base };
	for (const [key, value] of Object.entries(overrides)) {
		const existing: unknown = result[key];
		result[key] = isPlainObject(existing) && isPlainObject(value) ? merge(existing, value) : value;
	}
	return result;
}

/** Standard ApexCharts options: the graph palette, no toolbar, inherited font, and no animation in vintage mode. */
export function chartOptions(overrides: ApexOptions = {}, mode: ThemeMode = 'modern'): ApexOptions {
	const vintage: boolean = mode === 'vintage';
	const base: ApexOptions = {
		colors: [...SERIES_PALETTE],
		chart: {
			fontFamily: 'inherit',
			foreColor: vintage ? '#1a1a1a' : '#6d7972',
			toolbar: { show: false },
			zoom: { enabled: false },
			animations: { enabled: !vintage },
			background: 'transparent',
		},
		dataLabels: { enabled: false },
		grid: { borderColor: vintage ? '#c8c1ad' : '#e5e9e7', strokeDashArray: 3 },
		legend: { position: 'top', horizontalAlign: 'left', fontSize: '12px' },
		stroke: { width: 2, curve: 'smooth' },
		tooltip: { theme: 'light' },
		states: { hover: { filter: { type: 'none' } } },
	};
	return merge(base as PlainObject, overrides as PlainObject) as ApexOptions;
}

/** Style for a baseline series (dashed slate) so a scenario has context. Spread into a line series' options. */
export const BASELINE = { color: GRAPH_COLORS.slate, dashArray: 6 } as const;

export type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'donut' | 'radialBar' | 'scatter' | 'heatmap' | 'treemap' | 'rangeBar';

export interface ChartProps {
	type: ChartType;
	series: ApexOptions['series'];
	options?: ApexOptions;
	height?: number | string;
	/** The question the chart answers, for example "Which documents need action this month?". */
	title?: ReactNode;
	/** How to read the chart and its assumptions. */
	hint?: ReactNode;
}

/** An ApexCharts chart with the standard options, an optional question title and an explanation tooltip. */
export function Chart({ type, series, options, height = 280, title, hint }: ChartProps) {
	const [mode] = useThemeMode({ followParent: false });
	return (
		<figure className="m-0">
			{title && (
				<figcaption className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-kk-ink-strong">
					{title}
					{hint && <InfoTip label={typeof title === 'string' ? `How to read: ${title}` : 'How to read this chart'}>{hint}</InfoTip>}
				</figcaption>
			)}
			<ReactApexChart type={type} series={series ?? []} options={chartOptions(options, mode)} height={height} />
		</figure>
	);
}
