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
      setAskPin(false); setPin('');
      dispatch(setProfile('manager'));
    } else {
      setPin(''); setAskPin(false);
      dispatch(setMessage('PIN incorreto. Tente novamente.', true));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>GameHub</Text>
      <Text style={styles.sub}>O teu catálogo definitivo de videojogos.</Text>
      <AppButton title="Entrar como Cliente" onPress={() => dispatch(setProfile('client'))} />
      <AppButton title="Entrar como Gestor" color="#444" onPress={() => setAskPin(true)} />
      <Modal transparent visible={askPin} animationType="fade" onRequestClose={() => setAskPin(false)}>
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Acesso Restrito</Text>
            <Text style={styles.sub}>Introduza o PIN de Administrador:</Text>
            <TextInput style={styles.input} value={pin} onChangeText={setPin} secureTextEntry keyboardType="number-pad" autoFocus />
            <AppButton title="Entrar" onPress={confirmPin} />
            <AppButton title="Cancelar" color="#444" onPress={() => { setAskPin(false); setPin(''); }} />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  logo: { color: colors.primary, fontSize: 40, fontWeight: 'bold', textAlign: 'center' },
  sub: { color: colors.sub, textAlign: 'center', marginBottom: 24 },
  overlay: { flex: 1, backgroundColor: '#000A', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: colors.card, padding: 20, borderRadius: 12 },
  dialogTitle: { color: colors.text, fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  input: { backgroundColor: '#2A2A3A', color: '#fff', borderRadius: 8, padding: 10, marginBottom: 8 },
});
export default WelcomeScreen;
