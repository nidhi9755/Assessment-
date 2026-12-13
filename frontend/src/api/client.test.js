import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, ApiError } from './client';

afterEach(() => vi.restoreAllMocks());

describe('apiRequest', () => {
  it('sends the bearer token and JSON request body', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true, status: 201, json: async () => ({ id: 9 }),
    });
    const result = await apiRequest('/api/events/3/book', {
      method: 'POST', token: 'test-token', body: { tickets: 2 },
    });
    expect(result).toEqual({ id: 9 });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8000/api/events/3/book',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer test-token', 'Content-Type': 'application/json' }),
        body: JSON.stringify({ tickets: 2 }),
      }),
    );
  });

  it('surfaces backend validation errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false, status: 409, json: async () => ({ detail: 'Not enough seats are available.' }),
    });
    await expect(apiRequest('/api/events/3/book')).rejects.toEqual(
      expect.objectContaining({ name: 'ApiError', message: 'Not enough seats are available.', status: 409 }),
    );
  });

  it('handles no-content responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 204 });
    await expect(apiRequest('/api/events/3')).resolves.toBeNull();
  });
});
