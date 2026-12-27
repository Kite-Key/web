import { useCallback, useEffect, useState } from 'react';

/** RFC 9457 problem details, as returned by ASP.NET Core's ProblemDetails and ValidationProblemDetails. */
export interface ProblemDetails {
	type?: string;
	title?: string;
	status?: number;
	detail?: string;
	instance?: string;
	errors?: Record<string, string[]>;
	[extension: string]: unknown;
}

export class ApiError extends Error {
	readonly status: number;
	readonly problem: ProblemDetails | undefined;

	constructor(status: number, message: string, problem?: ProblemDetails) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
		this.problem = problem;
	}

	/** Field errors from a validation problem, flattened to the first message per field. */
	get fieldErrors(): Record<string, string> {
		const result: Record<string, string> = {};
		for (const [field, messages] of Object.entries(this.problem?.errors ?? {})) {
			const first: string | undefined = messages[0];
			if (first) {
				result[field] = first;
			}
		}
		return result;
	}
}

export type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
	query?: Record<string, QueryValue | ReadonlyArray<QueryValue>>;
	headers?: Record<string, string>;
	signal?: AbortSignal;
}

export interface ApiClientOptions {
	/** Prefix for every path, for example "/api". Defaults to "". */
	baseUrl?: string;
	/** Defaults to "same-origin" so cookie authentication works for apps served by their own API. */
	credentials?: RequestCredentials;
	/** Bearer token source for APIs that use tokens instead of cookies. */
	getAccessToken?: () => string | null | undefined | Promise<string | null | undefined>;
	/** Copies a cookie into a header on unsafe methods (ASP.NET Core antiforgery). */
	antiforgery?: { cookieName: string; headerName: string };
	/** Called for every 401, for example to send the user to sign in. */
	onUnauthorized?: (error: ApiError) => void;
	fetch?: typeof fetch;
}

export interface ApiClient {
	get<T>(path: string, options?: RequestOptions): Promise<T>;
	post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
	put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
	patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
	delete<T = void>(path: string, options?: RequestOptions): Promise<T>;
	/** Sends the request and returns the raw response (after error handling), for downloads and streams. */
	raw(method: string, path: string, body?: unknown, options?: RequestOptions): Promise<Response>;
	/** Builds the full URL for a path, for links such as downloads and previews. */
	url(path: string, query?: RequestOptions['query']): string;
}

const SAFE_METHODS: ReadonlySet<string> = new Set(['GET', 'HEAD', 'OPTIONS']);

function readCookie(name: string): string | undefined {
	if (typeof document === 'undefined') {
		return undefined;
	}
	const prefix: string = `${encodeURIComponent(name)}=`;
	const match: string | undefined = document.cookie.split('; ').find((part) => part.startsWith(prefix));
	return match ? decodeURIComponent(match.slice(prefix.length)) : undefined;
}

function buildQuery(query: RequestOptions['query']): string {
	if (!query) {
		return '';
	}
	const params: URLSearchParams = new URLSearchParams();
	for (const [key, value] of Object.entries(query)) {
		const values: ReadonlyArray<QueryValue> = Array.isArray(value) ? value : [value as QueryValue];
		for (const item of values) {
			if (item !== null && item !== undefined && item !== '') {
				params.append(key, String(item));
			}
		}
	}
	const text: string = params.toString();
	return text ? `?${text}` : '';
}

function isRawBody(body: unknown): body is BodyInit {
	return (
		body instanceof FormData ||
		body instanceof Blob ||
		body instanceof URLSearchParams ||
		body instanceof ArrayBuffer ||
		ArrayBuffer.isView(body) ||
		typeof body === 'string'
	);
}

async function readProblem(response: Response): Promise<ProblemDetails | undefined> {
	const type: string = response.headers.get('content-type') ?? '';
	if (!type.includes('json')) {
		return undefined;
	}
	try {
		return (await response.json()) as ProblemDetails;
	} catch {
		return undefined;
	}
}

/** A small typed fetch wrapper for Kite & Key APIs: JSON in and out, problem details as ApiError, cookies by default. */
export function createApiClient(options: ApiClientOptions = {}): ApiClient {
	const baseUrl: string = (options.baseUrl ?? '').replace(/\/$/, '');
	const doFetch: typeof fetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));

	const url = (path: string, query?: RequestOptions['query']): string => `${baseUrl}${path.startsWith('/') ? path : `/${path}`}${buildQuery(query)}`;

	const raw = async (method: string, path: string, body?: unknown, requestOptions: RequestOptions = {}): Promise<Response> => {
		const upper: string = method.toUpperCase();
		const headers: Headers = new Headers(requestOptions.headers);
		if (!headers.has('accept')) {
			headers.set('accept', 'application/json');
		}
		let payload: BodyInit | undefined;
		if (body !== undefined) {
			if (isRawBody(body)) {
				payload = body;
			} else {
				payload = JSON.stringify(body);
				headers.set('content-type', 'application/json');
			}
		}
		const token: string | null | undefined = await options.getAccessToken?.();
		if (token) {
			headers.set('authorization', `Bearer ${token}`);
		}
		if (options.antiforgery && !SAFE_METHODS.has(upper)) {
			const value: string | undefined = readCookie(options.antiforgery.cookieName);
			if (value) {
				headers.set(options.antiforgery.headerName, value);
			}
		}
		const init: RequestInit = { method: upper, headers, credentials: options.credentials ?? 'same-origin' };
		if (payload !== undefined) {
			init.body = payload;
		}
		if (requestOptions.signal) {
			init.signal = requestOptions.signal;
		}
		const response: Response = await doFetch(url(path, requestOptions.query), init);
		if (!response.ok) {
			const problem: ProblemDetails | undefined = await readProblem(response);
			const message: string = problem?.detail ?? problem?.title ?? `${upper} ${path} failed with ${response.status}`;
			const error: ApiError = new ApiError(response.status, message, problem);
			if (response.status === 401) {
				options.onUnauthorized?.(error);
			}
			throw error;
		}
		return response;
	};

	const json = async <T>(method: string, path: string, body?: unknown, requestOptions?: RequestOptions): Promise<T> => {
		const response: Response = await raw(method, path, body, requestOptions);
		if (response.status === 204 || response.headers.get('content-length') === '0') {
			return undefined as T;
		}
		const type: string = response.headers.get('content-type') ?? '';
		if (type.includes('json')) {
			return (await response.json()) as T;
		}
		return (await response.text()) as T;
	};

	return {
		get: (path, requestOptions) => json('GET', path, undefined, requestOptions),
		post: (path, body, requestOptions) => json('POST', path, body, requestOptions),
		put: (path, body, requestOptions) => json('PUT', path, body, requestOptions),
		patch: (path, body, requestOptions) => json('PATCH', path, body, requestOptions),
		delete: (path, requestOptions) => json('DELETE', path, undefined, requestOptions),
		raw,
		url,
	};
}

export type AsyncState<T> =
	| { status: 'loading'; data: T | undefined; error: undefined }
	| { status: 'ready'; data: T; error: undefined }
	| { status: 'error'; data: T | undefined; error: Error };

/**
 * Loads data and reloads when `deps` change. Ignores results from superseded requests and aborts them on
 * unmount. Returns the state plus a reload function.
 */
export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>, deps: ReadonlyArray<unknown>): [AsyncState<T>, () => void] {
	const [state, setState] = useState<AsyncState<T>>({ status: 'loading', data: undefined, error: undefined });
	const [version, setVersion] = useState<number>(0);
	const reload = useCallback(() => setVersion((value) => value + 1), []);

	useEffect(() => {
		const controller: AbortController = new AbortController();
		setState((previous) => ({ status: 'loading', data: previous.data, error: undefined }));
		load(controller.signal).then(
			(data) => {
				if (!controller.signal.aborted) {
					setState({ status: 'ready', data, error: undefined });
				}
			},
			(error: unknown) => {
				if (!controller.signal.aborted) {
					setState((previous) => ({ status: 'error', data: previous.data, error: error instanceof Error ? error : new Error(String(error)) }));
				}
			},
		);
		return () => controller.abort();
	}, [...deps, version]);

	return [state, reload];
}

export type SessionState<TUser> =
	| { status: 'loading'; user: undefined }
	| { status: 'signed-in'; user: TUser }
	| { status: 'signed-out'; user: undefined }
	| { status: 'error'; user: undefined; error: Error };

/** Asks the API who is signed in (for example GET /api/me). A 401 or 403 means signed out. */
export function useSession<TUser>(client: ApiClient, path: string = '/api/me'): [SessionState<TUser>, () => void] {
	const [state, reload] = useAsync<TUser | null>(
		async (signal) => {
			try {
				return await client.get<TUser>(path, { signal });
			} catch (error) {
				if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
					return null;
				}
				throw error;
			}
		},
		[client, path],
	);
	if (state.status === 'loading') {
		return [{ status: 'loading', user: undefined }, reload];
	}
	if (state.status === 'error') {
		return [{ status: 'error', user: undefined, error: state.error }, reload];
	}
	return [state.data === null ? { status: 'signed-out', user: undefined } : { status: 'signed-in', user: state.data }, reload];
}
