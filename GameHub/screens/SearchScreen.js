import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import { searchGames, goBack } from '../context/Actions';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';

const SearchScreen = () => {
  const dispatch = useDispatch();
  const { status, results, error } = useSelector((s) => s.search);
  const [query, setQuery] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pesquisar na RAWG</Text>
      <TextInput style={styles.input} value={query} onChangeText={setQuery} placeholder="Nome do jogo"
        placeholderTextColor={colors.sub} onSubmitEditing={() => dispatch(searchGames(query))} />
      <AppButton title="Pesquisar" onPress={() => dispatch(searchGames(query))} />
      {status === 'loading' ? <ActivityIndicator color={colors.primary} size="large" /> : null}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { color: colors.text, fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  input: { backgroundColor: '#2A2A3A', color: '#fff', borderRadius: 8, padding: 10 },
  sub: { color: colors.sub, marginVertical: 8 },
  item: { backgroundColor: colors.card, borderRadius: 8, padding: 8, marginBottom: 8 },
  cover: { width: '100%', height: 130, borderRadius: 6, marginBottom: 6 },
  name: { color: colors.text },
});
export default SearchScreen;
