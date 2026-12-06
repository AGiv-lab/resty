import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { test, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from './mocks/server';
import App from './App';

test('submitting a GET request displays mock API results', async () => {
  render(<App />);

  const urlInput = screen.getByRole('textbox');
  fireEvent.change(urlInput, {
    target: { value: 'https://example.com/api' },
  });

  fireEvent.click(screen.getByRole('button', { name: 'GO!' }));

  expect(screen.getByText('Request Method: GET')).toBeTruthy();
  expect(screen.getByText('URL: https://example.com/api')).toBeTruthy();
  expect(await screen.findByText(/fake thing 1/)).toBeTruthy();
});

test('submitting a POST request sends JSON and displays the response', async () => {
  render(<App />);

  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: 'https://example.com/api' },
  });
  fireEvent.click(screen.getByText('POST', { selector: 'span' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'JSON Body:' }), {
    target: { value: JSON.stringify({ name: 'created item' }) },
  });
  fireEvent.click(screen.getByRole('button', { name: 'GO!' }));

  expect(screen.getByText('Request Method: POST')).toBeTruthy();
  expect(screen.getByText('URL: https://example.com/api')).toBeTruthy();
  await screen.findByText(/Resource created/);

  const results = within(
    screen.getByRole('region', { name: 'Response Results' })
  );
  expect(results.getByText(/^"?message"?:$/)).toBeTruthy();
  expect(results.getByText(/Resource created/)).toBeTruthy();
  expect(results.getByText(/^"?receivedMethod"?:$/)).toBeTruthy();
  expect(results.getByText(/^"?POST"?$/)).toBeTruthy();
  expect(results.getByText(/^"?receivedUrl"?:$/)).toBeTruthy();
  expect(results.getByText(/https:\/\/example\.com\/api/)).toBeTruthy();
  expect(results.getByText(/^"?receivedBody"?:$/)).toBeTruthy();
  expect(results.getByText(/^"?name"?:$/)).toBeTruthy();
  expect(results.getByText(/created item/)).toBeTruthy();
});

test('submitting a PATCH request sends JSON and displays the response', async () => {
  render(<App />);

  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: 'https://example.com/api' },
  });
  fireEvent.click(screen.getByText('PATCH', { selector: 'span' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'JSON Body:' }), {
    target: { value: JSON.stringify({ name: 'updated item' }) },
  });
  fireEvent.click(screen.getByRole('button', { name: 'GO!' }));

  expect(screen.getByText('Request Method: PATCH')).toBeTruthy();
  expect(screen.getByText('URL: https://example.com/api')).toBeTruthy();
  await screen.findByText(/Resource updated/);

  const results = within(
    screen.getByRole('region', { name: 'Response Results' })
  );
  expect(results.getByText(/^"?message"?:$/)).toBeTruthy();
  expect(results.getByText(/Resource updated/)).toBeTruthy();
  expect(results.getByText(/^"?receivedMethod"?:$/)).toBeTruthy();
  expect(results.getByText(/^"?PATCH"?$/)).toBeTruthy();
  expect(results.getByText(/^"?receivedUrl"?:$/)).toBeTruthy();
  expect(results.getByText(/https:\/\/example\.com\/api/)).toBeTruthy();
  expect(results.getByText(/^"?receivedBody"?:$/)).toBeTruthy();
  expect(results.getByText(/^"?name"?:$/)).toBeTruthy();
  expect(results.getByText(/updated item/)).toBeTruthy();
});

test('submitting a DELETE request handles HTTP 204 without a JSON parsing error', async () => {
  const observeRequest = vi.fn();
  server.use(
    http.delete('https://example.com/api', ({ request }) => {
      const response = new HttpResponse(null, { status: 204 });
      observeRequest({
        method: request.method,
        url: request.url,
        status: response.status,
      });
      return response;
    })
  );
  render(<App />);

  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: 'https://example.com/api' },
  });
  fireEvent.click(screen.getByText('DELETE', { selector: 'span' }));
  fireEvent.click(screen.getByRole('button', { name: 'GO!' }));

  expect(screen.getByText('Request Method: DELETE')).toBeTruthy();
  expect(screen.getByText('URL: https://example.com/api')).toBeTruthy();
  await waitFor(() => {
    expect(observeRequest).toHaveBeenCalledExactlyOnceWith({
      method: 'DELETE',
      url: 'https://example.com/api',
      status: 204,
    });
    const results = within(
      screen.getByRole('region', { name: 'Response Results' })
    );
    expect(results.getByText(/^"?results"?:$/)).toBeTruthy();
    expect(results.getByText('null')).toBeTruthy();
    expect(results.queryByText(/^"?error"?:$/)).toBeNull();
    expect(screen.queryByText('Loading...')).toBeNull();
  });
});

test('selecting a history entry restores its request and response without fetching', async () => {
  const observeRequest = vi.fn();
  server.use(
    http.get('https://example.com/first', () => {
      observeRequest();
      return HttpResponse.json({ name: 'First saved response' }, {
        headers: { 'x-resty-history': 'first-response-header' },
      });
    }),
    http.get('https://example.com/second', () => {
      observeRequest();
      return HttpResponse.json({ name: 'Second saved response' });
    })
  );
  render(<App />);

  const urlInput = screen.getByRole('textbox');
  const submit = screen.getByRole('button', { name: 'GO!' });
  fireEvent.change(urlInput, { target: { value: 'https://example.com/first' } });
  fireEvent.click(submit);
  await screen.findByText(/First saved response/);

  fireEvent.change(urlInput, { target: { value: 'https://example.com/second' } });
  fireEvent.click(submit);
  await screen.findByText(/Second saved response/);

  const history = within(screen.getByRole('region', { name: 'History' }));
  const firstEntry = history.getByRole('button', { name: /GET .*\/first/, pressed: false });
  const fetchSpy = vi.spyOn(globalThis, 'fetch');
  try {
    fireEvent.click(firstEntry);
    expect(fetchSpy).not.toHaveBeenCalled();
  } finally {
    fetchSpy.mockRestore();
  }

  expect(history.getByRole('button', { name: /GET .*\/first/, pressed: true })).toBe(firstEntry);
  expect(screen.getByText('URL: https://example.com/first')).toBeInTheDocument();
  expect(screen.getByText(/First saved response/)).toBeInTheDocument();
  const headers = within(screen.getByRole('region', { name: 'Response Headers' }));
  expect(headers.getByText(/first-response-header/)).toBeInTheDocument();
  expect(screen.queryByText(/Second saved response/)).toBeNull();
  expect(observeRequest).toHaveBeenCalledTimes(2);
});

function deferredResponse() {
  let resolve;
  const promise = new Promise((resolveResponse) => {
    resolve = resolveResponse;
  });
  return { promise, resolve };
}

test.each(['older', 'newer'])(
  'keeps the latest request authoritative when the %s response arrives first',
  async (firstCompletion) => {
    const older = deferredResponse();
    const newer = deferredResponse();
    const handleRequest = vi.fn()
      .mockImplementationOnce(() => older.promise)
      .mockImplementationOnce(() => newer.promise);
    server.use(http.get('https://example.com/api', () => handleRequest()));
    render(<App />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://example.com/api' },
    });
    const submit = screen.getByRole('button', { name: 'GO!' });
    const history = within(screen.getByRole('region', { name: 'History' }));

    try {
      fireEvent.click(submit);
      await waitFor(() => expect(handleRequest).toHaveBeenCalledTimes(1));
      fireEvent.click(submit);
      await waitFor(() => expect(handleRequest).toHaveBeenCalledTimes(2));

      if (firstCompletion === 'older') {
        older.resolve(HttpResponse.json({ name: 'Older response' }));
        await history.findByRole('button', { name: /entry 1/ });
        expect(screen.getByText('Loading...')).toBeInTheDocument();
      }

      newer.resolve(HttpResponse.json({ name: 'Newer response' }));
      await screen.findByText(/Newer response/);

      if (firstCompletion === 'newer') {
        older.resolve(HttpResponse.json({ name: 'Older response' }));
      }

      await history.findByRole('button', { name: /entry 2/ });
      expect(screen.getByText(/Newer response/)).toBeInTheDocument();
      expect(screen.queryByText(/Older response/)).toBeNull();

      const olderEntryNumber = firstCompletion === 'older' ? 1 : 2;
      fireEvent.click(history.getByRole('button', { name: `GET https://example.com/api (entry ${olderEntryNumber})` }));
      expect(screen.getByText(/Older response/)).toBeInTheDocument();
      expect(handleRequest).toHaveBeenCalledTimes(2);
    } finally {
      older.resolve(HttpResponse.json({ name: 'Older response' }));
      newer.resolve(HttpResponse.json({ name: 'Newer response' }));
    }
  }
);

test('selecting a saved HTTP 204 response displays null results', async () => {
  render(<App />);

  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: 'https://example.com/api' },
  });
  const submit = screen.getByRole('button', { name: 'GO!' });
  const history = within(screen.getByRole('region', { name: 'History' }));
  fireEvent.click(screen.getByText('DELETE', { selector: 'span' }));
  fireEvent.click(submit);
  const deleteEntry = await history.findByRole('button', { name: /DELETE/ });

  fireEvent.click(screen.getByText('GET', { selector: 'span' }));
  fireEvent.click(submit);
  await screen.findByText(/fake thing 1/);

  fireEvent.click(deleteEntry);
  expect(screen.getByText('Request Method: DELETE')).toBeInTheDocument();
  const results = within(screen.getByRole('region', { name: 'Response Results' }));
  expect(results.getByText('null')).toBeInTheDocument();
  expect(results.queryByText(/^"?error"?:$/)).toBeNull();
});
