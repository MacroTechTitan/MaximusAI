import type { GuardedFetcher, GuardedRequest, GuardedResponse } from '../src/index.js';

export interface Route {
  status?: number;
  location?: string;
  body?: GuardedResponse['body'];
  /** Never resolves (simulates a hung server). */
  hang?: boolean;
}

/** In-memory fetcher: DNS map + URL -> response map, recording every request. */
export function fakeFetcher(dns: Record<string, string[]>, routes: Record<string, Route>) {
  const requests: GuardedRequest[] = [];
  const resolved: string[] = [];
  const fetcher: GuardedFetcher = {
    async resolve(hostname) {
      resolved.push(hostname);
      return dns[hostname] ?? [];
    },
    async get(req) {
      requests.push(req);
      const route = routes[req.url];
      if (!route) return { status: 404, body: 'not found' };
      if (route.hang) {
        return new Promise<GuardedResponse>((_, reject) => {
          req.signal.addEventListener('abort', () => reject(new Error('aborted')));
        });
      }
      return { status: route.status ?? 200, location: route.location ?? null, body: route.body ?? '' };
    },
  };
  return { fetcher, requests, resolved };
}
