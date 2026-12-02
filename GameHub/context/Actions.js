// Flux: ACTIONS. Objetos com "type" e "payload" que as Views enviam ao Store.
// As actions assíncronas (thunks) chamam a API REST e depois fazem dispatch de actions simples.
import * as restdb from '../services/restdbApi';
import * as rawg from '../services/rawgApi';

export const SET_PROFILE = 'SET_PROFILE';
export const LOGOUT = 'LOGOUT';
export const NAVIGATE = 'NAVIGATE';
export const GO_BACK = 'GO_BACK';
export const SELECT_GAME = 'SELECT_GAME';
export const GAMES_LOADING = 'GAMES_LOADING';
export const GAMES_SUCCESS = 'GAMES_SUCCESS';
export const GAMES_ERROR = 'GAMES_ERROR';
export const GAME_UPSERTED = 'GAME_UPSERTED';
export const GAME_REMOVED = 'GAME_REMOVED';
export const SEARCH_LOADING = 'SEARCH_LOADING';
export const SEARCH_SUCCESS = 'SEARCH_SUCCESS';
export const SEARCH_ERROR = 'SEARCH_ERROR';
export const SET_MESSAGE = 'SET_MESSAGE';
export const CLEAR_MESSAGE = 'CLEAR_MESSAGE';

// ---------- actions simples ----------
export const setProfile = (profile) => ({ type: SET_PROFILE, payload: { profile } });
export const logout = () => ({ type: LOGOUT });
export const navigate = (screen) => ({ type: NAVIGATE, payload: { screen } });
export const goBack = () => ({ type: GO_BACK });
export const selectGame = (game) => ({ type: SELECT_GAME, payload: { game } });
export const setMessage = (text, isError = false) => ({ type: SET_MESSAGE, payload: { text, isError } });
export const clearMessage = () => ({ type: CLEAR_MESSAGE });

// ---------- actions assíncronas (CRUD RestDB) ----------
const errText = (e) => (e && e.message) || 'Erro desconhecido';

// READ
export const fetchGames = () => async (dispatch) => {
  console.log('Action: fetchGames');
  dispatch({ type: GAMES_LOADING });
  try {
    const games = await restdb.getGames();
    dispatch({ type: GAMES_SUCCESS, payload: { games } });
  } catch (e) {
    dispatch({ type: GAMES_ERROR, payload: { error: errText(e) } });
  }
};

// CREATE (sem _id) ou UPDATE (com _id)
export const saveGame = (game) => async (dispatch) => {
  console.log('Action: saveGame');
  try {
    const saved = game._id ? await restdb.updateGame(game) : await restdb.createGame(game);
    dispatch({ type: GAME_UPSERTED, payload: { game: saved } });
    dispatch(setMessage('Operação realizada com sucesso!'));
    return true;
  } catch (e) {
    dispatch(setMessage(errText(e), true));
    return false;
  }
};

// UPDATE: comprar reduz o stock em 1
export const buyGame = (game) => async (dispatch) => {
  if (game.stock <= 0) {
    dispatch(setMessage('Sem stock.', true));
    return;
  }
  await dispatch(saveGame({ ...game, stock: game.stock - 1 }));
};

// DELETE
export const deleteGame = (game) => async (dispatch) => {
  console.log('Action: deleteGame');
  if (String(game._id).startsWith('mock_')) {
    dispatch(setMessage('Os jogos de exemplo (mock_) não podem ser eliminados.', true));
    return false;
  }
  try {
    await restdb.deleteGame(game._id);
    dispatch({ type: GAME_REMOVED, payload: { id: game._id } });
    dispatch(setMessage('Jogo eliminado.'));
    return true;
  } catch (e) {
    dispatch(setMessage(errText(e), true));
    return false;
  }
};

// Pesquisa RAWG (com alternativa local, tal como na versão Android)
export const searchGames = (query) => async (dispatch) => {
  console.log('Action: searchGames ' + query);
  dispatch({ type: SEARCH_LOADING });
  try {
    const results = await rawg.searchGames(query);
    dispatch({ type: SEARCH_SUCCESS, payload: { results } });
  } catch (e) {
    dispatch({ type: SEARCH_ERROR, payload: { error: errText(e) } });
  }
};
