import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from './theme';

const GameCard = ({ game, onPress }) => {
  const hasPromo = game.on_sale && game.promo_price != null;
  const finalPrice = hasPromo ? game.promo_price : game.price;
  const outOfStock = game.stock <= 0;

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => onPress(game)}>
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

      <Text style={styles.title} numberOfLines={2}>
        {game.title}
      </Text>

      <View style={styles.priceRow}>
        {hasPromo ? (
          <Text style={styles.oldPrice}>{Number(game.price).toFixed(2)} €</Text>
        ) : null}
        <Text style={[styles.price, hasPromo && styles.promoPrice]}>
          {Number(finalPrice).toFixed(2)} €
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: '#2C2C3E',
    elevation: 4,
  },
  imageWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  image: {
    width: '100%',
    height: 130,
    borderRadius: 8,
  },
  noImage: {
    backgroundColor: '#2A2A3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  noImageText: {
    color: colors.sub,
    fontSize: 12,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgePromo: {
    backgroundColor: colors.warn,
  },
  badgeDanger: {
    backgroundColor: colors.danger,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  title: {
    color: colors.text,
    fontWeight: 'bold',
    fontSize: 14,
    minHeight: 36,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  oldPrice: {
    color: colors.sub,
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  price: {
    color: colors.accent,
    fontWeight: 'bold',
    fontSize: 15,
  },
  promoPrice: {
    color: colors.warn,
  },
});

export default GameCard;