// Flux: REDUCER. Função pura: (estado, action) => novo estado.
import {
  SET_PROFILE, LOGOUT, NAVIGATE, GO_BACK, SELECT_GAME,
  GAMES_LOADING, GAMES_SUCCESS, GAMES_ERROR, GAME_UPSERTED, GAME_REMOVED,
  SEARCH_LOADING, SEARCH_SUCCESS, SEARCH_ERROR,
  REQUESTS_LOADING, REQUESTS_SUCCESS, REQUESTS_ERROR, REQUEST_ADDED, REQUEST_REMOVED,
  SET_MESSAGE, CLEAR_MESSAGE,
} from './Actions';

export const initialState = {
  profile: null,                 // 'client' | 'manager' | null
  stack: ['welcome'],            // pilha de ecrãs (navegação guardada no Store)
  selectedGame: null,
  games: { status: 'idle', data: [], error: null },      // idle | loading | success | empty | error
  search: { status: 'idle', results: [], error: null },
  requests: { status: 'idle', data: [], error: null },
  message: null,                 // { text, isError }
};

const reducer = (state = initialState, action) => {
  console.log('reducer: ' + action.type);
  switch (action.type) {
    case SET_PROFILE:
      return { ...state, profile: action.payload.profile, stack: ['store'] };
    case LOGOUT:
      return { ...initialState };
    case NAVIGATE:
      return { ...state, stack: [...state.stack, action.payload.screen] };
    case GO_BACK:
      return state.stack.length > 1 ? { ...state, stack: state.stack.slice(0, -1) } : state;
    case SELECT_GAME:
      return { ...state, selectedGame: action.payload.game };
    case GAMES_LOADING:
      return { ...state, games: { ...state.games, status: 'loading', error: null } };
    case GAMES_SUCCESS: {
      const data = action.payload.games;
      return { ...state, games: { status: data.length ? 'success' : 'empty', data, error: null } };
    }
    case GAMES_ERROR:
      return { ...state, games: { ...state.games, status: 'error', error: action.payload.error } };
    case GAME_UPSERTED: {
      const g = action.payload.game;
      const exists = state.games.data.some((x) => x._id === g._id);
      const data = exists ? state.games.data.map((x) => (x._id === g._id ? g : x)) : [...state.games.data, g];
      return {
        ...state,
        games: { status: 'success', data, error: null },
        selectedGame: state.selectedGame && state.selectedGame._id === g._id ? g : state.selectedGame,
      };
    }
    case GAME_REMOVED: {
      const data = state.games.data.filter((x) => x._id !== action.payload.id);
      return { ...state, games: { status: data.length ? 'success' : 'empty', data, error: null } };
    }
    case SEARCH_LOADING:
      return { ...state, search: { status: 'loading', results: [], error: null } };
    case SEARCH_SUCCESS: {
      const results = action.payload.results;
      return { ...state, search: { status: results.length ? 'success' : 'empty', results, error: null } };
    }
    case SEARCH_ERROR:
      return { ...state, search: { status: 'error', results: [], error: action.payload.error } };
    case REQUESTS_LOADING:
      return { ...state, requests: { ...state.requests, status: 'loading', error: null } };
    case REQUESTS_SUCCESS: {
      const data = action.payload.requests;
      return { ...state, requests: { status: data.length ? 'success' : 'empty', data, error: null } };
    }
    case REQUESTS_ERROR:
      return { ...state, requests: { ...state.requests, status: 'error', error: action.payload.error } };
    case REQUEST_ADDED: {
      const r = action.payload.request;
      const exists = state.requests.data.some((x) => x._id === r._id);
      const data = exists ? state.requests.data : [r, ...state.requests.data];
      return { ...state, requests: { status: 'success', data, error: null } };
    }
    case REQUEST_REMOVED: {
      const data = state.requests.data.filter((x) => x._id !== action.payload.id);
      return { ...state, requests: { status: data.length ? 'success' : 'empty', data, error: null } };
    }
    case SET_MESSAGE:
      return { ...state, message: action.payload };
    case CLEAR_MESSAGE:
      return { ...state, message: null };
    default:
      return state;
  }
};

export default reducer;