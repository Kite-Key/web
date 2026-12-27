// Repository guards: tabs (not spaces) for indentation, and no all-caps styling in shipped UI.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skip = new Set(['node_modules', 'dist', '.git', 'coverage']);
const indentChecked = new Set(['.ts', '.tsx', '.mjs', '.js', '.css', '.json', '.html']);
const uiChecked = new Set(['.ts', '.tsx', '.css']);
const problems = [];

function walk(dir) {
	for (const name of readdirSync(dir)) {
		if (skip.has(name)) {
			continue;
		}
		const path = join(dir, name);
		if (statSync(path).isDirectory()) {
			walk(path);
			continue;
		}
		check(path);
	}
}

function check(path) {
	const ext = extname(path);
	const rel = relative(root, path).replaceAll('\\', '/');
	if (!indentChecked.has(ext) || rel === 'package-lock.json') {
		return;
	}
	const lines = readFileSync(path, 'utf8').split(/\r?\n/);
	lines.forEach((line, index) => {
		if (/^ +[^ *]/.test(line)) {
			problems.push(`${rel}:${index + 1}: indent with tabs, not spaces`);
		}
		if (uiChecked.has(ext) && !rel.startsWith('tests/') && /\buppercase\b|tracking-wide|text-transform:\s*uppercase/.test(line)) {
			problems.push(`${rel}:${index + 1}: never use all caps (uppercase, tracking-wide)`);
		}
	});
}

walk(root);

if (problems.length > 0) {
	console.error(problems.join('\n'));
	process.exit(1);
}
console.log('Guards passed: tabs only, no all-caps styling.');
