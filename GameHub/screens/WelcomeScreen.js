import React, { useState } from 'react';
import { View, Text, Modal, TextInput, StyleSheet } from 'react-native';
import { useDispatch } from '../context/hooks';
import config from '../config';
import { setProfile, setMessage } from '../context/Actions';
import AppButton from '../components/AppButton';
import { colors } from '../components/theme';

const WelcomeScreen = () => {
  const dispatch = useDispatch();
  const [askPin, setAskPin] = useState(false);
  const [pin, setPin] = useState('');

  const confirmPin = () => {
    if (pin === config.ADMIN_PIN) {
      setAskPin(false);
      setPin('');
      dispatch(setProfile('manager'));
    } else {
      setPin('');
      setAskPin(false);
      dispatch(setMessage('PIN incorreto. Tente novamente.', true));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.heroCard}>
        <View style={styles.iconCircle}>
          <Text style={styles.icon}>🎮</Text>
        </View>
        <Text style={styles.logo}>GameHub</Text>
        <Text style={styles.sub}>O teu catálogo definitivo de videojogos.</Text>

        <View style={styles.actions}>
          <AppButton
            title="Entrar como Cliente"
            color={colors.primary}
            onPress={() => dispatch(setProfile('client'))}
          />
          <AppButton
            title="Entrar como Gestor"
            color="#2E2E42"
            onPress={() => setAskPin(true)}
          />
        </View>
      </View>

      <Modal
        transparent
        visible={askPin}
        animationType="fade"
        onRequestClose={() => setAskPin(false)}>
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>🔐 Acesso Restrito</Text>
            <Text style={styles.dialogSub}>Introduza o PIN de Administrador:</Text>
            <TextInput
              style={styles.input}
              value={pin}
              onChangeText={setPin}
              secureTextEntry
              keyboardType="number-pad"
              placeholder="••••"
              placeholderTextColor={colors.sub}
              autoFocus
            />
            <AppButton title="Entrar" onPress={confirmPin} />
            <AppButton
              title="Cancelar"
              color="#444"
              onPress={() => {
                setAskPin(false);
                setPin('');
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.bg,
  },
  heroCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: '#2C2C3E',
    elevation: 6,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#2A2248',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  icon: {
    fontSize: 36,
  },
  logo: {
    color: colors.text,
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
  },
  sub: {
    color: colors.sub,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
    fontSize: 14,
  },
  actions: {
    marginTop: 4,
  },
  overlay: {
    flex: 1,
    backgroundColor: '#000B',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2C2C3E',
  },
  dialogTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  dialogSub: {
    color: colors.sub,
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#2A2A3A',
    color: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    fontSize: 18,
    textAlign: 'center',
    letterSpacing: 4,
  },
});

export default WelcomeScreen;