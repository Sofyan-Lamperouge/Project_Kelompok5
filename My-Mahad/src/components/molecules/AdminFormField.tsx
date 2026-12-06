import React from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { C } from '../../constants/kelola-tutor-theme';

interface Props extends TextInputProps {
  label: string;
  error?: string;
  required?: boolean;
}

export function AdminFormField({ label, error, required, style, ...rest }: Props) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={s.label}>
        {label}
        {required ? <Text style={{ color: C.danger }}> *</Text> : ''}
      </Text>
      <TextInput
        placeholderTextColor={C.muted}
        {...rest}
        style={[
          s.input, 
          rest.multiline && { height: 100, textAlignVertical: 'top' }, 
          !!error && { borderColor: C.danger }, 
          style
        ]}
      />
      {!!error && <Text style={s.error}>{error}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', color: C.text, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: C.text,
    backgroundColor: C.card,
  },
  error: { color: C.danger, fontSize: 12, marginTop: 6 },
});