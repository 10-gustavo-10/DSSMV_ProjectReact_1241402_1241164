import React, { useState } from 'react';
import { Text, TextInput, Switch, ScrollView, View, StyleSheet } from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import { saveGame, setMessage, goBack } from '../context/Actions';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';

// Se não há _id: adicionar (POST). Se há _id: editar (PUT).
const EditGameScreen = () => {
  const dispatch = useDispatch();
  const game = useSelector((s) => s.selectedGame);
  const isEditing = !!(game && game._id);

  const [title, setTitle] = useState(game ? game.title : '');
  const [price, setPrice] = useState(game ? String(game.price) : '');
  const [stock, setStock] = useState(game ? String(game.stock) : '');
  const [imageUrl, setImageUrl] = useState(game && game.imageUrl ? game.imageUrl : '');
  const [onSale, setOnSale] = useState(game ? !!game.on_sale : false);
  const [promo, setPromo] = useState(game && game.promo_price != null ? String(game.promo_price) : '');

  const save = async () => {
    const p = parseFloat(price.replace(',', '.'));
    const s = parseInt(stock, 10);
    const pp = onSale ? parseFloat(promo.replace(',', '.')) : null;
    if (!title.trim()) { dispatch(setMessage('O título é obrigatório.', true)); return; }
    if (isNaN(p) || p < 0) { dispatch(setMessage('Preço inválido.', true)); return; }
    if (isNaN(s) || s < 0) { dispatch(setMessage('Stock inválido.', true)); return; }
    if (onSale && (pp == null || isNaN(pp))) { dispatch(setMessage('Preço promocional inválido.', true)); return; }
    const toSave = {
      ...(game || { _id: null, rawg_id: 0 }),
      title: title.trim(),
      price: p,
      stock: s,
      imageUrl: imageUrl.trim() || null,
      on_sale: onSale,
      promo_price: pp,
    };
    if (await dispatch(saveGame(toSave))) {
      dispatch(goBack());
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {isEditing ? 'Editar Jogo (Gestor)' : 'Adicionar Novo Jogo'}
      </Text>
      <Field label="Título" value={title} onChangeText={setTitle} />
      <Field label="Preço" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
      <Field label="Stock" value={stock} onChangeText={setStock} keyboardType="number-pad" />
      <Field label="URL da capa" value={imageUrl} onChangeText={setImageUrl} />
      <View style={styles.row}>
        <Text style={styles.label}>Em promoção</Text>
        <Switch value={onSale} onValueChange={setOnSale} />
      </View>
      {onSale ? (
        <Field label="Preço promocional" value={promo} onChangeText={setPromo} keyboardType="decimal-pad" />
      ) : null}
      <AppButton
        title={isEditing ? 'Guardar Alterações' : 'Adicionar Jogo'}
        color={colors.accent}
        onPress={save}
      />
      <AppButton title="Cancelar" color="#444" onPress={() => dispatch(goBack())} />
    </ScrollView>
  );
};

const Field = ({ label, ...props }) => (
  <View>
    <Text style={styles.label}>{label}</Text>
    <TextInput style={styles.input} placeholderTextColor={colors.sub} {...props} />
  </View>
);

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { color: colors.text, fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  label: { color: colors.sub, marginTop: 8 },
  input: { backgroundColor: '#2A2A3A', color: '#fff', borderRadius: 8, padding: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
});

export default EditGameScreen;