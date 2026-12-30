// Cliente REST do RestDB (coleções "games" e "requests").
import config from '../config';
import { mockGames } from './mockData';

const MIN_INTERVAL_MS = 1100;           // o RestDB limita o nº de pedidos por segundo
const RETRY_WAITS_MS = [1500, 3000, 4500]; // esperas em caso de HTTP 429
const TIMEOUT_MS = 15000;

let mockRequests = [];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Fila: garante um intervalo mínimo entre pedidos.
let queue = Promise.resolve();
let lastRequestAt = 0;
const enqueue = (fn) => {
  const run = queue.then(async () => {
    const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) { await sleep(wait); }
    lastRequestAt = Date.now();
    return fn();
  });
  queue = run.catch(() => {});
  return run;
};

const request = (method, path, body) =>
  enqueue(async () => {
    for (let attempt = 0; ; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      let res;
      try {
        res = await fetch(config.RESTDB_BASE_URL + path, {
          method,
          headers: { 'x-apikey': config.RESTDB_API_KEY, 'Content-Type': 'application/json' },
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });
      } catch (e) {
        throw new Error('Sem ligação ao servidor. Verifique a internet.');
      } finally {
        clearTimeout(timer);
      }
      if (res.status === 429 && attempt < RETRY_WAITS_MS.length) {
        await sleep(RETRY_WAITS_MS[attempt]);
        continue;
      }
      if (res.status === 429) { throw new Error('Demasiados pedidos. Tente mais tarde.'); }
      if (res.status === 401 || res.status === 403) { throw new Error('Chave da API inválida.'); }
      if (res.status === 404) { throw new Error('Registo não encontrado.'); }
      if (!res.ok) { throw new Error('Erro do servidor (' + res.status + ').'); }
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    }
  });

// O _id vai no URL e é gerido pelo servidor: não segue no corpo.
const withoutId = (obj) => {
  const { _id, ...rest } = obj;
  return rest;
};

// --- Jogos (games) ---
export const getGames = async () => {
  if (config.USE_MOCK) { return mockGames; }
  return request('GET', 'games');
};
export const createGame = (game) => request('POST', 'games', withoutId(game));
export const updateGame = (game) => request('PUT', 'games/' + game._id, withoutId(game));
export const deleteGame = (id) => request('DELETE', 'games/' + id);

// --- Pedidos de clientes (requests) ---
export const getRequests = async () => {
  if (config.USE_MOCK) { return mockRequests; }
  return request('GET', 'requests');
};
export const createRequest = async (req) => {
  if (config.USE_MOCK) {
    const created = { ...withoutId(req), _id: 'mock_req_' + Date.now() };
    mockRequests = [created, ...mockRequests];
    return created;
  }
  return request('POST', 'requests', withoutId(req));
};
export const deleteRequest = async (id) => {
  if (config.USE_MOCK) {
    mockRequests = mockRequests.filter((r) => r._id !== id);
    return null;
  }
  return request('DELETE', 'requests/' + id);
};