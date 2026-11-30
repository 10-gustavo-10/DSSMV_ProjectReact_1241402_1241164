import { useContext } from 'react';
import AppContext from '../context/AppContext';
import Home from './Home';

const Screen = () => {
  const { state } = useContext(AppContext);
  const { currentScreen } = state;
  console.log("Screen: render: " + currentScreen);
  switch (currentScreen) {
    case 'Home':
    default:
      return <Home />;
  }
}
export default Screen;