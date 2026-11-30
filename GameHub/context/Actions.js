export const NAVIGATE = 'NAVIGATE';

export const navigate = (screen) => {
  console.log("Action: navigate(" + screen + ")");
  return {
    type: NAVIGATE,
    payload: {
      screen: screen
    }
  }
};