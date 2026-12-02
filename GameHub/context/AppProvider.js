// Flux com Context API: o AppProvider é o STORE (estado + dispatch).
import React, { useReducer, useRef, useCallback, useMemo } from 'react';
import { Provider } from './AppContext';
import reducer, { initialState } from './Reducer';

const AppProvider = (props) => {
  const [state, rawDispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  // dispatch que aceita actions simples (objetos) e actions assíncronas (funções).
  const dispatch = useCallback((action) => {
    if (typeof action === 'function') {
      return action(dispatch, () => stateRef.current);
    }
    return rawDispatch(action);
  }, []);

  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);
  console.log('AppProvider: render');
  return <Provider value={value}>{props.children}</Provider>;
};
export default AppProvider;
