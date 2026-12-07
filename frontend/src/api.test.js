import { api, idOf } from './api';

afterEach(() => {
  delete global.fetch;
  localStorage.clear();
});

test('idOf supports both id and _id', () => {
  expect(idOf({ id: 'a' })).toBe('a');
  expect(idOf({ _id: 'b' })).toBe('b');
});

test('api sends the token and returns the JSON body', async () => {
  localStorage.setItem('library_token', 'abc');
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: 1 }) });
  const data = await api('/health');
  expect(data).toEqual({ ok: 1 });
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
});

test('api turns a server error into a readable message', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 409, json: async () => ({ message: 'No copies left' }) });
  await expect(api('/reservations', { method: 'POST', body: {} })).rejects.toThrow('No copies left');
});

test('api explains when the backend is down', async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error('network'));
  await expect(api('/books')).rejects.toThrow(/Cannot reach the server/);
});
