import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Colors } from '../../styles/colors';
import { Radius } from '../../styles/tokens';
import { AppText } from '../atoms/AppText';

interface Option<T extends string | number> {
  key: T;
  label: string;
  disabled?: boolean;
}

interface ChoiceChipsProps<T extends string | number> {
  options: readonly Option<T>[];
  value: T | null;
  onChange: (key: T) => void;
}

/** Pilihan tunggal berbentuk chip yang membungkus ke baris berikutnya. */
export function ChoiceChips<T extends string | number>({ options, value, onChange }: ChoiceChipsProps<T>) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={String(o.key)}
            disabled={o.disabled}
            onPress={() => onChange(o.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: active, disabled: !!o.disabled }}
            style={[styles.chip, active && styles.chipActive, o.disabled && styles.chipDisabled]}
          >
            <AppText weight="bold" style={[styles.text, active && styles.textActive]}>{o.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipDisabled: { opacity: 0.45 },
  text: { fontSize: 12, color: Colors.textPrimary },
  textActive: { color: Colors.textLight },
});
