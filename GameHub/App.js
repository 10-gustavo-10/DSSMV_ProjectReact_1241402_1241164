import React from 'react';
import AppProvider from './context/AppProvider';
import Screen from './screens/Screen';

// Flux (Context API): o AppProvider disponibiliza o Store a todas as Views.
const App = () => {
  return (
    <AppProvider>
      <Screen />
    </AppProvider>
  );
};
export default App;
