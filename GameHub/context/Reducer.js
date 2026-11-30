import { NAVIGATE } from './Actions';

const reducer = (state, action) => {
  console.log("reducer: " + action.type);
  switch (action.type) {
    case NAVIGATE:
      return {
        ...state,
        currentScreen: action.payload.screen,
      };
    default:
      return state;
  }
};

export default reducer;