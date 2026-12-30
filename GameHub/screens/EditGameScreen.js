import React, { useState } from 'react';
import {
  Text,
  TextInput,
  Switch,
  ScrollView,
  View,
  Image,
  StyleSheet,
} from 'react-native';
import { useSelector, useDispatch } from '../context/hooks';
import { saveGame, deleteRequest, setMessage, goBack } from '../context/Actions';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';

// Se não há _id: adicionar (POST). Se há _id: editar (PUT).
const EditGameScreen = () => {
  const dispatch = useDispatch();
  const game = useSelector((s) => s.selectedGame);
  const requests = useSelector((s) => s.requests.data);
  const isEditing = !!(game && game._id);

  const [title, setTitle] = useState(game ? game.title : '');
  const [price, setPrice] = useState(game ? String(game.price) : '');
  const [stock, setStock] = useState(game ? String(game.stock) : '');
  const [imageUrl, setImageUrl] = useState(
    game && game.imageUrl ? game.imageUrl : '',
  );
  const [onSale, setOnSale] = useState(game ? !!game.on_sale : false);
  const [promo, setPromo] = useState(
    game && game.promo_price != null ? String(game.promo_price) : '',
  );
  const [saving, setSaving] = useState(false);

  const trimmedUrl = imageUrl.trim();
  const hasValidPreviewUrl =
    trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://');

  const save = async () => {
    if (saving) {
      return;
    }

    const p = parseFloat(price.replace(',', '.'));
    const s = parseInt(stock, 10);
    const pp = onSale ? parseFloat(promo.replace(',', '.')) : null;

    if (!title.trim()) {
      dispatch(setMessage('O título é obrigatório.', true));
      return;
    }
    if (isNaN(p) || p < 0) {
      dispatch(setMessage('Preço inválido.', true));
      return;
    }
    if (isNaN(s) || s < 0) {
      dispatch(setMessage('Stock inválido.', true));
      return;
    }
    if (onSale && (pp == null || isNaN(pp) || pp < 0)) {
      dispatch(setMessage('Preço promocional inválido.', true));
      return;
    }
    if (onSale && pp >= p) {
      dispatch(
        setMessage(
          'O preço promocional tem de ser menor que o preço normal.',
          true,
        ),
      );
      return;
    }

    // Não envia _requestId para a coleção "games"
    const { _requestId, ...baseGame } = game || { _id: null, rawg_id: 0 };

    const toSave = {
      ...baseGame,
      title: title.trim(),
      price: p,
      stock: s,
      imageUrl: trimmedUrl || null,
      on_sale: onSale,
      promo_price: pp,
    };

    const pendingRequest = !isEditing
      ? requests.find(
          (r) =>
            (_requestId && r._id === _requestId) ||
            (Number(toSave.rawg_id) > 0 &&
              Number(r.rawg_id) === Number(toSave.rawg_id)),
        )
      : null;

    setSaving(true);
    try {
      const ok = await dispatch(saveGame(toSave));
      if (ok) {
        if (pendingRequest) {
          await dispatch(deleteRequest(pendingRequest._id, true));
        }
        dispatch(goBack());
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {isEditing ? 'Editar Jogo (Gestor)' : 'Adicionar Novo Jogo'}
      </Text>

      {/* Pré-visualização da capa */}
      {hasValidPreviewUrl ? (
        <Image source={{ uri: trimmedUrl }} style={styles.previewImage} />
      ) : (
        <View style={styles.previewPlaceholder}>
          <Text style={styles.previewIcon}>🎮</Text>
          <Text style={styles.previewText}>Pré-visualização da capa</Text>
        </View>
      )}

      <Field label="Título" value={title} onChangeText={setTitle} />
      <Field
        label="Preço"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
      />
      <Field
        label="Stock"
        value={stock}
        onChangeText={setStock}
        keyboardType="number-pad"
      />
      <Field
        label="URL da capa"
        value={imageUrl}
        onChangeText={setImageUrl}
        placeholder="https://..."
        autoCapitalize="none"
      />

      <View style={styles.row}>
        <Text style={styles.label}>Em promoção</Text>
        <Switch value={onSale} onValueChange={setOnSale} />
      </View>

      {onSale ? (
        <Field
          label="Preço promocional"
          value={promo}
          onChangeText={setPromo}
          keyboardType="decimal-pad"
        />
      ) : null}

      <View style={styles.buttons}>
        <AppButton
          title={
            saving
              ? 'A guardar...'
              : isEditing
              ? 'Guardar Alterações'
              : 'Adicionar Jogo'
          }
          color={colors.accent}
          disabled={saving}
          onPress={save}
        />
        <AppButton
          title="Cancelar"
          color="#444"
          disabled={saving}
          onPress={() => dispatch(goBack())}
        />
      </View>
    </ScrollView>
  );
};

const Field = ({ label, ...props }) => (
  <View>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={styles.input}
      placeholderTextColor={colors.sub}
      {...props}
    />
  </View>
);

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: colors.bg },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  previewImage: {
    width: '100%',
    height: 170,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: colors.card,
  },
  previewPlaceholder: {
    width: '100%',
    height: 130,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: '#2C2C3E',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewIcon: { fontSize: 32, marginBottom: 4 },
  previewText: { color: colors.sub, fontSize: 13 },
  label: { color: colors.sub, marginTop: 10, marginBottom: 4 },
  input: {
    backgroundColor: '#2A2A3A',
    color: '#fff',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#3C3C52',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  buttons: {
    marginTop: 16,
  },
});

export default EditGameScreen;