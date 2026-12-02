import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from './theme';

const GameCard = ({ game, onPress }) => {
  const final = game.on_sale && game.promo_price != null ? game.promo_price : game.price;
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(game)}>
      {game.imageUrl ? (
        <Image source={{ uri: game.imageUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.noImage]}><Text style={{ color: colors.sub }}>Sem capa</Text></View>
      )}
      <Text style={styles.title} numberOfLines={2}>{game.title}</Text>
      <Text style={styles.price}>{Number(final).toFixed(2)} €{game.on_sale ? '  (promoção)' : ''}</Text>
      {game.stock <= 0 ? <Text style={styles.noStock}>Sem stock</Text> : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { flex: 1, margin: 6, backgroundColor: colors.card, borderRadius: 10, padding: 8 },
  image: { width: '100%', height: 120, borderRadius: 8, marginBottom: 6 },
  noImage: { backgroundColor: '#2A2A3A', alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontWeight: 'bold' },
  price: { color: colors.accent, marginTop: 2 },
  noStock: { color: colors.danger, marginTop: 2 },
});
export default GameCard;
