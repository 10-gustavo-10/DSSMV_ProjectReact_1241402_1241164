import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';

export default function BarcodeScannerModal({ visible, onClose, onBarcodeScanned }) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (visible) {
      setScanned(false);
      if (!hasPermission) {
        requestPermission();
      }
    }
  }, [visible, hasPermission, requestPermission]);

  const codeScanner = useCodeScanner({
    codeTypes: ['ean-13', 'ean-8', 'upc-a', 'upc-e'],
    onCodeScanned: (codes) => {
      if (scanned || codes.length === 0) return;
      const value = codes[0]?.value;
      if (value) {
        setScanned(true);
        onBarcodeScanned(value);
      }
    },
  });

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {!hasPermission ? (
          <Text style={styles.text}>Sem permissão para aceder à câmara.</Text>
        ) : !device ? (
          <Text style={styles.text}>Câmara não encontrada no dispositivo.</Text>
        ) : (
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={visible && !scanned}
            codeScanner={codeScanner}
          />
        )}

        <View style={styles.overlay}>
          <Text style={styles.guideText}>Aponta para o código de barras do jogo</Text>
          <View style={styles.scanBox} />
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  text: { color: '#fff', fontSize: 16 },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'space-between', alignItems: 'center', paddingVertical: 60 },
  guideText: { color: '#fff', fontSize: 16, fontWeight: 'bold', backgroundColor: 'rgba(0,0,0,0.6)', padding: 10, borderRadius: 8 },
  scanBox: { width: 260, height: 140, borderWidth: 2, borderColor: '#00FF88', borderRadius: 12 },
  closeBtn: { backgroundColor: '#e63946', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  closeText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});