import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import {
  fetchRequests,
  deleteRequest,
  selectGame,
  navigate,
  goBack,
} from '../context/Actions';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';

const RequestsScreen = () => {
  const dispatch = useDispatch();
  const { status, data, error } = useSelector((s) => s.requests);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    dispatch(fetchRequests());
  }, [dispatch]);

  const addRequestedGame = (req) => {
    // Passa _requestId para o EditGameScreen apagar o pedido ao guardar
    dispatch(
      selectGame({
        _id: null,
        _requestId: req._id,
        rawg_id: Number(req.rawg_id) || 0,
        title: req.title,
        imageUrl: req.imageUrl || null,
        price: 0,
        stock: 0,
        on_sale: false,
        promo_price: null,
      }),
    );
    dispatch(navigate('edit'));
  };

  const confirmDismiss = (req) => {
    Alert.alert(
      'Dispensar pedido',
      `Queres remover o pedido de "${req.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Dispensar',
          style: 'destructive',
          onPress: async () => {
            setRemovingId(req._id);
            try {
              await dispatch(deleteRequest(req._id));
            } finally {
              setRemovingId(null);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pedidos de Clientes</Text>
      <Text style={styles.subtitle}>
        {data.length === 1
          ? '1 pedido pendente'
          : `${data.length} pedidos pendentes`}
      </Text>

      {status === 'loading' && data.length === 0 ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={{ marginVertical: 24 }}
        />
      ) : null}

      {status === 'error' ? (
        <View>
          <Text style={styles.error}>{error}</Text>
          <AppButton
            title="Tentar novamente"
            onPress={() => dispatch(fetchRequests())}
          />
        </View>
      ) : null}

      {status === 'empty' ? (
        <Text style={styles.empty}>
          Não existem pedidos de jogos neste momento.
        </Text>
      ) : null}

      <FlatList
        style={{ flex: 1 }}
        data={data}
        keyExtractor={(item) => String(item._id)}
        refreshing={status === 'loading'}
        onRefresh={() => dispatch(fetchRequests())}
        contentContainerStyle={{ paddingBottom: 10 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.cover} />
            ) : (
              <View style={[styles.cover, styles.noCover]}>
                <Text style={styles.noCoverIcon}>🎮</Text>
                <Text style={styles.noCoverText}>Sem capa</Text>
              </View>
            )}
            <Text style={styles.name}>{item.title}</Text>
            <View style={styles.actionsRow}>
              <View style={styles.actionBtn}>
                <AppButton
                  title="+ Adicionar à Loja"
                  color={colors.accent}
                  disabled={removingId === item._id}
                  onPress={() => addRequestedGame(item)}
                />
              </View>
              <View style={styles.actionBtn}>
                <AppButton
                  title={removingId === item._id ? 'A remover...' : 'Dispensar'}
                  color={colors.danger}
                  disabled={removingId === item._id}
                  onPress={() => confirmDismiss(item)}
                />
              </View>
            </View>
          </View>
        )}
      />

      <AppButton title="Voltar" color="#444" onPress={() => dispatch(goBack())} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  title: { color: colors.text, fontSize: 22, fontWeight: 'bold' },
  subtitle: { color: colors.sub, fontSize: 13, marginBottom: 12, marginTop: 2 },
  empty: { color: colors.sub, textAlign: 'center', marginTop: 32 },
  error: { color: colors.danger, textAlign: 'center', marginVertical: 10 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2C2C3E',
  },
  cover: { width: '100%', height: 140, borderRadius: 8, marginBottom: 8 },
  noCover: {
    backgroundColor: '#2A2A3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noCoverIcon: { fontSize: 28, marginBottom: 4 },
  noCoverText: { color: colors.sub, fontSize: 12 },
  name: { color: colors.text, fontWeight: 'bold', fontSize: 15, marginBottom: 6 },
  actionsRow: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1 },
});

export default RequestsScreen;