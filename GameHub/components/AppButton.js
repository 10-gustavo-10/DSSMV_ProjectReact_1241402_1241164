import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from './theme';

const AppButton = ({ title, onPress, color = colors.primary, disabled }) => (
  <TouchableOpacity
    style={[styles.btn, { backgroundColor: color, opacity: disabled ? 0.5 : 1 }]}
    onPress={onPress}
    disabled={disabled}>
    <Text style={styles.text}>{title}</Text>
  </TouchableOpacity>
);
const styles = StyleSheet.create({
  btn: { padding: 14, borderRadius: 8, alignItems: 'center', marginVertical: 6 },
  text: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
export default AppButton;
