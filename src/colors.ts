/** Taylor's standard graph colors palette, shared by every Kite & Key application. */
export const GRAPH_COLORS = {
	altitude: '#0091ea',
	lime: '#69c300',
	golden: '#f4c100',
	blush: '#ff6665',
	dahlia: '#b429cc',
	caribbean: '#00bfd4',
	tangerine: '#ff9200',
	wisteria: '#6a4ce0',
	sky: '#24a4ee',
	rose: '#d94e6f',
	fuchsia: '#dd299d',
	azure: '#0085f2',
	mediterranean: '#19c295',
	slate: '#9ca3af',
} as const;

export type GraphColor = keyof typeof GRAPH_COLORS;

/** Fixed meanings. Use these, never ad hoc reds or ambers, for status text, icons and good or bad numbers. */
export const SEMANTIC_COLORS = {
	bad: GRAPH_COLORS.rose,
	warning: GRAPH_COLORS.golden,
	good: GRAPH_COLORS.lime,
	info: GRAPH_COLORS.altitude,
	neutral: GRAPH_COLORS.slate,
} as const;

export type SemanticTone = keyof typeof SEMANTIC_COLORS;

/** Series colors for categories (accounts, scenarios, document kinds) that must not read as good or bad. */
export const CATEGORICAL_COLORS = [
	GRAPH_COLORS.dahlia,
	GRAPH_COLORS.caribbean,
	GRAPH_COLORS.tangerine,
	GRAPH_COLORS.wisteria,
	GRAPH_COLORS.fuchsia,
	GRAPH_COLORS.mediterranean,
	GRAPH_COLORS.sky,
] as const;

/** The full palette in its standard order, for charts where series have no good or bad meaning to avoid. */
export const SERIES_PALETTE = [
	GRAPH_COLORS.altitude,
	GRAPH_COLORS.lime,
	GRAPH_COLORS.golden,
	GRAPH_COLORS.blush,
	GRAPH_COLORS.dahlia,
	GRAPH_COLORS.caribbean,
	GRAPH_COLORS.tangerine,
	GRAPH_COLORS.wisteria,
	GRAPH_COLORS.sky,
	GRAPH_COLORS.rose,
	GRAPH_COLORS.fuchsia,
	GRAPH_COLORS.azure,
	GRAPH_COLORS.mediterranean,
] as const;
