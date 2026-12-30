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

  const hasPromo = game.on_sale && game.promo_price != null;
  const finalPrice = hasPromo ? game.promo_price : game.price;
  const outOfStock = game.stock <= 0;

  // Cor e texto do indicador de stock
  const stockInfo = outOfStock
    ? { label: 'Esgotado', color: colors.danger }
    : game.stock <= 3
    ? { label: `Últimas unidades! (${game.stock} un.)`, color: colors.warn }
    : { label: `Em stock (${game.stock} unidades)`, color: colors.accent };

  const confirmBuy = () =>
    Alert.alert(
      'Confirmar Compra',
      `Queres comprar "${game.title}" por ${Number(finalPrice).toFixed(2)} €?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Comprar', onPress: () => dispatch(buyGame(game)) },
      ],
    );

  const confirmDelete = () =>
    Alert.alert(
      'Eliminar Jogo',
      'Tem a certeza que quer eliminar "' + game.title + '"?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (await dispatch(deleteGame(game))) {
              dispatch(goBack());
            }
          },
        },
      ],
    );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.imageWrapper}>
        {game.imageUrl ? (
          <Image source={{ uri: game.imageUrl }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.noImage]}>
            <Text style={styles.noImageIcon}>🎮</Text>
            <Text style={styles.noImageText}>Sem capa</Text>
          </View>
        )}

        {outOfStock ? (
          <View style={[styles.badge, styles.badgeDanger]}>
            <Text style={styles.badgeText}>ESGOTADO</Text>
          </View>
        ) : hasPromo ? (
          <View style={[styles.badge, styles.badgePromo]}>
            <Text style={styles.badgeText}>PROMO</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.title}>{game.title}</Text>

      <View style={styles.priceRow}>
        {hasPromo ? (
          <Text style={styles.oldPrice}>{Number(game.price).toFixed(2)} €</Text>
        ) : null}
        <Text style={[styles.price, hasPromo && styles.promoPrice]}>
          {Number(finalPrice).toFixed(2)} €
        </Text>
      </View>

      <View style={[styles.stockPill, { borderColor: stockInfo.color }]}>
        <View style={[styles.stockDot, { backgroundColor: stockInfo.color }]} />
        <Text style={[styles.stockText, { color: stockInfo.color }]}>
          {stockInfo.label}
        </Text>
      </View>

      {profile === 'manager' ? (
        <>
          <AppButton
            title="Editar Jogo"
            color={colors.accent}
            onPress={() => dispatch(navigate('edit'))}
          />
          <AppButton
            title="Eliminar Jogo"
            color={colors.danger}
            onPress={confirmDelete}
          />
        </>
      ) : (
        <AppButton
          title={outOfStock ? 'Sem Stock' : 'Comprar Jogo'}
          disabled={outOfStock}
          onPress={confirmBuy}
        />
      )}

      <AppButton title="Voltar" color="#444" onPress={() => dispatch(goBack())} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: colors.bg },
  imageWrapper: { position: 'relative', marginBottom: 14 },
  image: { width: '100%', height: 220, borderRadius: 12 },
  noImage: {
    backgroundColor: '#2A2A3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageIcon: { fontSize: 40, marginBottom: 4 },
  noImageText: { color: colors.sub, fontSize: 13 },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgePromo: { backgroundColor: colors.warn },
  badgeDanger: { backgroundColor: colors.danger },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.6,
  },
  title: { color: colors.text, fontSize: 24, fontWeight: 'bold' },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
    marginBottom: 10,
  },
  oldPrice: {
    color: colors.sub,
    fontSize: 16,
    textDecorationLine: 'line-through',
  },
  price: { color: colors.accent, fontSize: 22, fontWeight: 'bold' },
  promoPrice: { color: colors.warn },
  stockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: colors.card,
    marginBottom: 16,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  stockText: { fontSize: 13, fontWeight: 'bold' },
});

export default GameDetailScreen;