import React from 'react';
import { View, Text, Image, Alert, ScrollView, StyleSheet } from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import { buyGame, deleteGame, navigate, goBack } from '../context/Actions';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';

const GameDetailScreen = () => {
  const dispatch = useDispatch();
  const profile = useSelector((s) => s.profile);
  const game = useSelector((s) => s.selectedGame);
  if (!game) { return null; }
  const final = game.on_sale && game.promo_price != null ? game.promo_price : game.price;

  const confirmDelete = () =>
    Alert.alert('Eliminar Jogo', 'Tem a certeza que quer eliminar "' + game.title + '"?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { if (await dispatch(deleteGame(game))) { dispatch(goBack()); } } },
    ]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {game.imageUrl ? <Image source={{ uri: game.imageUrl }} style={styles.image} /> : null}
      <Text style={styles.title}>{game.title}</Text>
      <Text style={styles.price}>{Number(final).toFixed(2)} €</Text>
      <Text style={styles.sub}>Stock: {game.stock} unidades</Text>
      {profile === 'manager' ? (
        <>
          <AppButton title="Editar Jogo" color={colors.accent} onPress={() => dispatch(navigate('edit'))} />
          <AppButton title="Eliminar Jogo" color={colors.danger} onPress={confirmDelete} />
        </>
      ) : (
        <AppButton title="Comprar Jogo" disabled={game.stock <= 0} onPress={() => dispatch(buyGame(game))} />
      )}
      <AppButton title="Voltar" color="#444" onPress={() => dispatch(goBack())} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  image: { width: '100%', height: 220, borderRadius: 10, marginBottom: 12 },
  title: { color: colors.text, fontSize: 22, fontWeight: 'bold' },
  price: { color: colors.accent, fontSize: 18, marginVertical: 4 },
  sub: { color: colors.sub, marginBottom: 12 },
});
export default GameDetailScreen;
