import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import { searchGames, selectGame, navigate, goBack } from '../context/Actions';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';
import BarcodeScannerModal from '../components/BarcodeScannerModal';

const SearchScreen = () => {
  const dispatch = useDispatch();
  const profile = useSelector((s) => s.profile);
  const { status, results, error } = useSelector((s) => s.search);
  const [query, setQuery] = useState('');
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanningLookup, setScanningLookup] = useState(false);

  const handleBarcodeScanned = async (barcode) => {
    setScannerVisible(false);
    setScanningLookup(true);

    try {
      const response = await fetch(
        `https://api.upcitemdb.com/prod/trial/lookup?upc=${barcode}`,
      );
      const data = await response.json();
      if (data.items && data.items.length > 0) {
        const rawTitle = data.items[0].title;
        const cleanTitle = rawTitle
          .replace(
            /\(.*?\)|\[.*?\]|PS4|PS5|PlayStation 4|PlayStation 5|Xbox One|Xbox Series X|Nintendo Switch|Standard Edition|GOTY/gi,
            '',
          )
          .trim();

        setQuery(cleanTitle);
        dispatch(searchGames(cleanTitle));
      } else {
        Alert.alert(
          'Código não encontrado',
          `O código ${barcode} não devolveu nenhum jogo. Tenta pesquisar pelo nome.`,
        );
      }
    } catch (err) {
      Alert.alert(
        'Erro de ligação',
        'Não foi possível consultar o código de barras.',
      );
    } finally {
      setScanningLookup(false);
    }
  };

  const importToStore = (game) => {
    // Passa o jogo vindo da RAWG (com _id: null para fazer POST)
    dispatch(selectGame({ ...game, _id: null }));
    dispatch(navigate('edit'));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pesquisar na RAWG</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder="Nome do jogo"
          placeholderTextColor={colors.sub}
          onSubmitEditing={() => dispatch(searchGames(query))}
        />
        {query.length > 0 ? (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => setQuery('')}
            accessibilityLabel="Limpar pesquisa">
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.buttonRow}>
        <View style={styles.buttonHalf}>
          <AppButton
            title="Pesquisar"
            onPress={() => dispatch(searchGames(query))}
          />
        </View>
        <View style={styles.buttonHalf}>
          <AppButton
            title={scanningLookup ? 'A procurar...' : 'Scan Código'}
            color="#5e35b1"
            onPress={() => setScannerVisible(true)}
          />
        </View>
      </View>

      {status === 'loading' || scanningLookup ? (
        <ActivityIndicator
          color={colors.primary}
          size="large"
          style={{ marginVertical: 12 }}
        />
      ) : null}
      {status === 'empty' ? (
        <Text style={styles.sub}>Nenhum jogo encontrado.</Text>
      ) : null}
      {status === 'error' ? (
        <Text style={[styles.sub, { color: colors.danger }]}>{error}</Text>
      ) : null}
      {results.length ? <Text style={styles.sub}>Top Resultados:</Text> : null}

      <FlatList
        data={results}
        keyExtractor={(g, i) => String(g.rawg_id) + '_' + i}
        renderItem={({ item, index }) => (
          <View style={styles.item}>
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.cover} />
            ) : null}
            <Text style={styles.name}>
              {index + 1}º {item.title}
            </Text>
            {profile === 'manager' ? (
              <AppButton
                title="+ Adicionar à Loja"
                color={colors.accent}
                onPress={() => importToStore(item)}
              />
            ) : null}
          </View>
        )}
      />

      <AppButton title="Voltar" color="#444" onPress={() => dispatch(goBack())} />

      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onBarcodeScanned={handleBarcodeScanned}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A3A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3C3C52',
    paddingRight: 8,
  },
  input: {
    flex: 1,
    color: '#fff',
    padding: 12,
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3C3C52',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  buttonRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  buttonHalf: { flex: 1 },
  sub: { color: colors.sub, marginVertical: 8 },
  item: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2C2C3E',
  },
  cover: { width: '100%', height: 140, borderRadius: 8, marginBottom: 8 },
  name: { color: colors.text, fontWeight: 'bold', fontSize: 15, marginBottom: 4 },
});

export default SearchScreen;