import React, { useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import { fetchGames, navigate, selectGame, logout } from '../context/Actions';
import GameCard from '../components/GameCard';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';

const StoreScreen = () => {
  const dispatch = useDispatch();
  const profile = useSelector((s) => s.profile);
  const { status, data, error } = useSelector((s) => s.games);

  useEffect(() => { dispatch(fetchGames()); }, [dispatch]);

  const open = (game) => { dispatch(selectGame(game)); dispatch(navigate('detail')); };
  const add = () => { dispatch(selectGame(null)); dispatch(navigate('edit')); };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Catálogo GameHub</Text>
      {profile === 'manager' ? <AppButton title="Adicionar Novo Jogo" color={colors.warn} onPress={add} /> : null}
      {status === 'loading' ? <ActivityIndicator size="large" color={colors.primary} style={{ margin: 30 }} /> : null}
      {status === 'error' ? (
        <View><Text style={styles.error}>{error}</Text><AppButton title="Tentar novamente" onPress={() => dispatch(fetchGames())} /></View>
      ) : null}
      {status === 'empty' ? <Text style={styles.sub}>Não há jogos na loja.</Text> : null}
      <FlatList
        data={data}
        keyExtractor={(g) => String(g._id)}
        numColumns={2}
        renderItem={({ item }) => <GameCard game={item} onPress={open} />}
        refreshing={status === 'loading'}
        onRefresh={() => dispatch(fetchGames())}
      />
      <View style={styles.bar}>
        <AppButton title="Pesquisar (RAWG)" onPress={() => dispatch(navigate('search'))} />
        <AppButton title="Sair" color="#444" onPress={() => dispatch(logout())} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  title: { color: colors.text, fontSize: 22, fontWeight: 'bold', marginBottom: 6 },
  sub: { color: colors.sub, textAlign: 'center', margin: 20 },
  error: { color: colors.danger, textAlign: 'center', margin: 10 },
  bar: { paddingTop: 4 },
});
export default StoreScreen;
