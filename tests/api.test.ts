import { describe, expect, it, vi } from 'vitest';
import { ApiError, createApiClient } from '../src/api';

function jsonResponse(status: number, body: unknown, contentType: string = 'application/json'): Response {
	return new Response(JSON.stringify(body), { status, headers: { 'content-type': contentType } });
}

describe('createApiClient', () => {
	it('sends JSON with the base URL and query, and parses JSON responses', async () => {
		const fetchMock = vi.fn(async () => jsonResponse(200, { id: 7 }));
		const client = createApiClient({ baseUrl: '/api/', fetch: fetchMock });

		const result: { id: number } = await client.post('/documents', { name: 'Box 1' }, { query: { tag: ['a', 'b'], empty: '', skip: undefined } });

		expect(result).toEqual({ id: 7 });
		const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
		expect(url).toBe('/api/documents?tag=a&tag=b');
		expect(init.method).toBe('POST');
		expect(init.body).toBe('{"name":"Box 1"}');
		expect(new Headers(init.headers).get('content-type')).toBe('application/json');
		expect(init.credentials).toBe('same-origin');
	});

	it('turns problem details into an ApiError with field errors', async () => {
		const problem = { title: 'One or more validation errors occurred.', status: 400, errors: { Name: ['Name is required.', 'Too short.'] } };
		const client = createApiClient({ fetch: async () => jsonResponse(400, problem, 'application/problem+json') });

		const error: unknown = await client.post('/x', {}).catch((caught: unknown) => caught);

		expect(error).toBeInstanceOf(ApiError);
		expect((error as ApiError).status).toBe(400);
		expect((error as ApiError).message).toBe('One or more validation errors occurred.');
		expect((error as ApiError).fieldErrors).toEqual({ Name: 'Name is required.' });
	});

	it('reports 401 to onUnauthorized', async () => {
		const onUnauthorized = vi.fn();
		const client = createApiClient({ onUnauthorized, fetch: async () => new Response(null, { status: 401 }) });

		await expect(client.get('/me')).rejects.toBeInstanceOf(ApiError);
		expect(onUnauthorized).toHaveBeenCalledOnce();
	});

	it('passes FormData through untouched and adds antiforgery and bearer headers on unsafe methods', async () => {
		document.cookie = 'XSRF-TOKEN=abc%20123';
		const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
		const client = createApiClient({ fetch: fetchMock, antiforgery: { cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }, getAccessToken: async () => 'token-1' });
		const form: FormData = new FormData();
		form.append('file', new Blob(['pdf']), 'scan.pdf');

		const result: unknown = await client.post('/upload', form);
		await client.get('/safe');

		expect(result).toBeUndefined();
		const [, uploadInit] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
		const uploadHeaders: Headers = new Headers(uploadInit.headers);
		expect(uploadInit.body).toBe(form);
		expect(uploadHeaders.has('content-type')).toBe(false);
		expect(uploadHeaders.get('x-xsrf-token')).toBe('abc 123');
		expect(uploadHeaders.get('authorization')).toBe('Bearer token-1');
		const [, getInit] = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
		expect(new Headers(getInit.headers).has('x-xsrf-token')).toBe(false);
	});
});
