import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

/**
 * GET a JSON endpoint and keep the result in state.
 *   const { data, loading, error, setData, reload } = useFetch('/items', { option: 'mcq' });
 * Pass `null` as the path to skip the request (e.g. when signed out).
 */
export function useFetch(path, params) {
  const [nonce, setNonce] = useState(0);
  const request = path ? JSON.stringify({ path, params: params ?? {}, nonce }) : null;
  const [state, setState] = useState({ request: null, data: undefined, error: null });

  useEffect(() => {
    if (!request) return;
    let cancelled = false;
    const { path: p, params: q } = JSON.parse(request);
    api
      .get(p, { params: q })
      .then(({ data }) => !cancelled && setState({ request, data, error: null }))
      .catch((error) => !cancelled && setState((s) => ({ request, data: s.data, error })));
    return () => {
      cancelled = true;
    };
  }, [request]);

  const setData = useCallback(
    (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })),
    [],
  );
  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return {
    data: state.data,
    error: state.error,
    loading: request !== null && state.request !== request,
    setData,
    reload,
  };
}
