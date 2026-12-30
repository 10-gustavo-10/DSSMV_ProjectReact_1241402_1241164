// View raiz: mostra o ecrã que está no topo da pilha guardada no Store (navegação em Flux).
import React, { useEffect } from 'react';
import { BackHandler, View, Text, StyleSheet, StatusBar } from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { goBack, clearMessage } from '../context/Actions';
import { colors } from '../components/theme';
import WelcomeScreen from './WelcomeScreen';
import StoreScreen from './StoreScreen';
import GameDetailScreen from './GameDetailScreen';
import EditGameScreen from './EditGameScreen';
import SearchScreen from './SearchScreen';
import RequestsScreen from './RequestsScreen';

const screens = {
  welcome: WelcomeScreen,
  store: StoreScreen,
  detail: GameDetailScreen,
  edit: EditGameScreen,
  search: SearchScreen,
  requests: RequestsScreen,
};

const Screen = () => {
  const stack = useSelector((state) => state.stack);
  const message = useSelector((state) => state.message);
  const dispatch = useDispatch();
  const current = stack[stack.length - 1];
  const Current = screens[current];

  // Botão "voltar" do Android
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) { dispatch(goBack()); return true; }
      return false;
    });
    return () => sub.remove();
  }, [stack, dispatch]);

  // A mensagem (sucesso/erro) desaparece sozinha
  useEffect(() => {
    if (!message) { return undefined; }
    const t = setTimeout(() => dispatch(clearMessage()), 2500);
    return () => clearTimeout(t);
  }, [message, dispatch]);

  console.log('Screen: render: ' + current);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
        <Current />
        {message ? (
          <View style={[styles.toast, message.isError && { backgroundColor: colors.danger }]}>
            <Text style={styles.toastText}>{message.text}</Text>
          </View>
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  toast: { position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: '#333', padding: 12, borderRadius: 24, alignItems: 'center' },
  toastText: { color: '#fff' },
});
export default Screen;