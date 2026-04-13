import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';

interface Props {
  isListening: boolean;
  onPress: () => void;
}

export function VoiceInputButton({ isListening, onPress }: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, isListening && styles.listening]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {isListening ? (
        <ActivityIndicator color={COLORS.white} size="small" />
      ) : (
        <Text style={styles.icon}>🎙️</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  listening: {
    backgroundColor: COLORS.error,
  },
  icon: {
    fontSize: 22,
  },
});
