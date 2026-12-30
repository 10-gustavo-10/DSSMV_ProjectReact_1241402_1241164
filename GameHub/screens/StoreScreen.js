import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import {
  fetchGames,
  fetchRequests,
  navigate,
  selectGame,
  logout,
} from '../context/Actions';
import GameCard from '../components/GameCard';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';

const getEffectivePrice = (g) =>
  g.on_sale && g.promo_price != null ? Number(g.promo_price) : Number(g.price);

const StoreScreen = () => {
  const dispatch = useDispatch();
  const profile = useSelector((s) => s.profile);
  const { status, data, error } = useSelector((s) => s.games);
  const requestsCount = useSelector((s) => s.requests.data.length);

  const [filterText, setFilterText] = useState('');
  const [onlyPromo, setOnlyPromo] = useState(false);
  const [sortBy, setSortBy] = useState('none'); // 'none' | 'az' | 'priceAsc' | 'priceDesc'

  useEffect(() => {
    dispatch(fetchGames());
    dispatch(fetchRequests());
  }, [dispatch]);

  const filteredGames = useMemo(() => {
    const list = data.filter((g) => {
      const matchesText = g.title
        .toLowerCase()
        .includes(filterText.trim().toLowerCase());
      const matchesPromo = onlyPromo ? !!g.on_sale : true;
      return matchesText && matchesPromo;
    });

    if (sortBy === 'az') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'priceAsc') {
      return [...list].sort(
        (a, b) => getEffectivePrice(a) - getEffectivePrice(b),
      );
    }
    if (sortBy === 'priceDesc') {
      return [...list].sort(
        (a, b) => getEffectivePrice(b) - getEffectivePrice(a),
      );
    }
    return list;
  }, [data, filterText, onlyPromo, sortBy]);

  const open = (game) => {
    dispatch(selectGame(game));
    dispatch(navigate('detail'));
  };

  const add = () => {
    dispatch(selectGame(null));
    dispatch(navigate('edit'));
  };

  const isManager = profile === 'manager';

  const toggleSort = (mode) =>
    setSortBy((prev) => (prev === mode ? 'none' : mode));

  return (
    <View style={styles.container}>
      {/* Header compacto */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>GameHub</Text>
          <View
            style={[
              styles.profileBadge,
              { backgroundColor: isManager ? colors.warn : colors.primary },
            ]}>
            <Text style={styles.profileBadgeText}>
              {isManager ? 'GESTOR' : 'CLIENTE'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => dispatch(logout())}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* Pesquisa rápida local */}
      <TextInput
        style={styles.searchInput}
        value={filterText}
        onChangeText={setFilterText}
        placeholder="🔎 Filtrar catálogo..."
        placeholderTextColor={colors.sub}
      />

      {/* Chips de filtro e ordenação */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsRow}>
        <TouchableOpacity
          style={[styles.chip, !onlyPromo && styles.chipActive]}
          onPress={() => setOnlyPromo(false)}>
          <Text style={[styles.chipText, !onlyPromo && styles.chipTextActive]}>
            Todos ({data.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.chip, onlyPromo && styles.chipActive]}
          onPress={() => setOnlyPromo(true)}>
          <Text style={[styles.chipText, onlyPromo && styles.chipTextActive]}>
            Promoções
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.chip, sortBy === 'az' && styles.chipSortActive]}
          onPress={() => toggleSort('az')}>
          <Text
            style={[
              styles.chipText,
              sortBy === 'az' && styles.chipTextActive,
            ]}>
            A–Z
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.chip, sortBy === 'priceAsc' && styles.chipSortActive]}
          onPress={() => toggleSort('priceAsc')}>
          <Text
            style={[
              styles.chipText,
              sortBy === 'priceAsc' && styles.chipTextActive,
            ]}>
            Preço ↑
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.chip, sortBy === 'priceDesc' && styles.chipSortActive]}
          onPress={() => toggleSort('priceDesc')}>
          <Text
            style={[
              styles.chipText,
              sortBy === 'priceDesc' && styles.chipTextActive,
            ]}>
            Preço ↓
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {isManager ? (
        <View style={styles.managerRow}>
          <View style={styles.managerHalf}>
            <AppButton title="+ Novo Jogo" color={colors.warn} onPress={add} />
          </View>
          <View style={styles.managerHalf}>
            <AppButton
              title={`Pedidos (${requestsCount})`}
              color="#5e35b1"
              onPress={() => dispatch(navigate('requests'))}
            />
          </View>
        </View>
      ) : null}

      {status === 'loading' ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ margin: 30 }}
        />
      ) : null}

      {status === 'error' ? (
        <View>
          <Text style={styles.error}>{error}</Text>
          <AppButton
            title="Tentar novamente"
            onPress={() => dispatch(fetchGames())}
          />
        </View>
      ) : null}

      {status === 'empty' ||
      (status === 'success' && filteredGames.length === 0) ? (
        <Text style={styles.sub}>Nenhum jogo encontrado.</Text>
      ) : null}

      <FlatList
        style={{ flex: 1 }}
        data={filteredGames}
        keyExtractor={(g) => String(g._id)}
        numColumns={2}
        contentContainerStyle={{ paddingBottom: 10 }}
        renderItem={({ item }) => <GameCard game={item} onPress={open} />}
        refreshing={status === 'loading'}
        onRefresh={() => {
          dispatch(fetchGames());
          dispatch(fetchRequests());
        }}
      />

      <View style={styles.bar}>
        <AppButton
          title="Pesquisar na RAWG / Scan Código"
          onPress={() => dispatch(navigate('search'))}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: { color: colors.text, fontSize: 26, fontWeight: 'bold' },
  profileBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  profileBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.6,
  },
  logoutBtn: {
    backgroundColor: '#2A2A3A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3C3C52',
  },
  logoutText: { color: colors.text, fontWeight: 'bold', fontSize: 13 },
  searchInput: {
    backgroundColor: colors.card,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#2C2C3E',
    marginBottom: 8,
  },
  chipsScroll: {
    flexGrow: 0,
    flexShrink: 0,
    height: 44,
    marginBottom: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2C2C3E',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipSortActive: {
    backgroundColor: '#018786',
    borderColor: colors.accent,
  },
  chipText: { color: colors.sub, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  managerRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  managerHalf: { flex: 1 },
  sub: { color: colors.sub, textAlign: 'center', margin: 20 },
  error: { color: colors.danger, textAlign: 'center', margin: 10 },
  bar: { paddingTop: 4 },
});

export default StoreScreen;