// Hooks de acesso ao Store (Context API). As Views usam estes dois.
import { useContext } from 'react';
import AppContext from './AppContext';

export const useSelector = (selector) => selector(useContext(AppContext).state);
export const useDispatch = () => useContext(AppContext).dispatch;
