import { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';

const AppProvider = (props) => {
  const initialState = { currentScreen: 'Home' };
  const [state, dispatch] = useReducer(reducer, initialState);
  console.log("AppProvider: render: screen:" + state.currentScreen);
  return (
    <Provider value={{
      state: state,
      dispatch: dispatch,
    }}>
      {props.children}
    </Provider>
  );
}
export default AppProvider;