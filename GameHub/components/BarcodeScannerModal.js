import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';

function ActiveScannerView({ active, onBarcodeScanned }) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');

  useEffect(() => {
    if (active && !hasPermission) {
      requestPermission();
    }
  }, [active, hasPermission, requestPermission]);

  const codeScanner = useCodeScanner({
    codeTypes: ['ean-13', 'ean-8', 'upc-a', 'upc-e', 'code-128'],
    onCodeScanned: (codes) => {
      if (!active || codes.length === 0) return;
      const value = codes[0]?.value;
      if (value) {
        onBarcodeScanned(value);
      }
    },
  });

  if (!hasPermission) {
    return <Text style={styles.text}>Sem permissão para aceder à câmara.</Text>;
  }
  if (!device) {
    return <Text style={styles.text}>Câmara não encontrada no dispositivo.</Text>;
  }

  return (
    <Camera
      style={StyleSheet.absoluteFill}
      device={device}
      isActive={active}
      codeScanner={codeScanner}
    />
  );
}

export default function BarcodeScannerModal({ visible, onClose, onBarcodeScanned }) {
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (visible) setScanned(false);
  }, [visible]);

  if (!visible) return null;

  const handleCode = (value) => {
    if (scanned) return;
    setScanned(true);
    onBarcodeScanned(value);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <ActiveScannerView active={visible && !scanned} onBarcodeScanned={handleCode} />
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