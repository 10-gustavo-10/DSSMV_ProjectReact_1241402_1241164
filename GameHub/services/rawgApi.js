// Cliente REST da RAWG. Se falhar ou não houver resultados, usa o catálogo local (MockData).
import config from '../config';
import { mockGames } from './mockData';

const BASE_URL = 'https://api.rawg.io/api/';

const localSearch = (query) => {
  const q = query.trim().toLowerCase();
  return mockGames.filter((g) => g.title.toLowerCase().includes(q));
};

// Converte um jogo da RAWG para o nosso modelo.
const toGame = (r) => ({
  _id: null,
  rawg_id: r.id,
  title: r.name,
  imageUrl: r.background_image || null,
  price: 0,
  stock: 0,
  on_sale: false,
  promo_price: null,
});

export const searchGames = async (query) => {
  if (!query || !query.trim()) { return []; }
  if (config.USE_MOCK) { return localSearch(query); }
  try {
    const url = BASE_URL + 'games?key=' + config.RAWG_API_KEY +
      '&page_size=5&search=' + encodeURIComponent(query.trim());
    const res = await fetch(url);
    if (!res.ok) { throw new Error('RAWG ' + res.status); }
    const json = await res.json();
    const results = (json.results || []).map(toGame);
    return results.length ? results : localSearch(query);
  } catch (e) {
    console.log('rawgApi: falhou, a usar catálogo local: ' + e.message);
    return localSearch(query);
  }
};
