import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, Image, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import { searchGames, goBack } from '../context/Actions';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';
import BarcodeScannerModal from '../components/BarcodeScannerModal';

const SearchScreen = () => {
  const dispatch = useDispatch();
  const { status, results, error } = useSelector((s) => s.search);
  const [query, setQuery] = useState('');
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanningLookup, setScanningLookup] = useState(false);

  const handleBarcodeScanned = async (barcode) => {
    setScannerVisible(false);
    setScanningLookup(true);

    try {
      const response = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${barcode}`);
      const data = await response.json();

      if (data.items && data.items.length > 0) {
        const rawTitle = data.items[0].title;
        const cleanTitle = rawTitle
          .replace(/\(.*?\)|\[.*?\]|PS4|PS5|PlayStation 4|PlayStation 5|Xbox One|Xbox Series X|Nintendo Switch|Standard Edition|GOTY/gi, '')
          .trim();

        setQuery(cleanTitle);
        dispatch(searchGames(cleanTitle));
      } else {
        Alert.alert(
          'Código não encontrado',
          `O código ${barcode} não devolveu nenhum jogo. Tenta pesquisar pelo nome.`
        );
      }
    } catch (err) {
      Alert.alert('Erro de ligação', 'Não foi possível consultar o código de barras.');
    } finally {
      setScanningLookup(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pesquisar na RAWG</Text>

      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder="Nome do jogo"
        placeholderTextColor={colors.sub}
        onSubmitEditing={() => dispatch(searchGames(query))}
      />

      <View style={styles.buttonRow}>
        <View style={styles.buttonHalf}>
          <AppButton title="Pesquisar" onPress={() => dispatch(searchGames(query))} />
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
        <ActivityIndicator color={colors.primary} size="large" />
      ) : null}
      {status === 'empty' ? <Text style={styles.sub}>Nenhum jogo encontrado.</Text> : null}
      {status === 'error' ? <Text style={[styles.sub, { color: colors.danger }]}>{error}</Text> : null}
      {results.length ? <Text style={styles.sub}>Top Resultados:</Text> : null}

      <FlatList
        data={results}
        keyExtractor={(g, i) => String(g.rawg_id) + '_' + i}
        renderItem={({ item, index }) => (
          <View style={styles.item}>
            {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.cover} /> : null}
            <Text style={styles.name}>{index + 1}º {item.title}</Text>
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
  container: { flex: 1, padding: 16 },
  title: { color: colors.text, fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  input: { backgroundColor: '#2A2A3A', color: '#fff', borderRadius: 8, padding: 10 },
  buttonRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  buttonHalf: { flex: 1 },
  sub: { color: colors.sub, marginVertical: 8 },
  item: { backgroundColor: colors.card, borderRadius: 8, padding: 8, marginBottom: 8 },
  cover: { width: '100%', height: 130, borderRadius: 6, marginBottom: 6 },
  name: { color: colors.text },
});

export default SearchScreen;