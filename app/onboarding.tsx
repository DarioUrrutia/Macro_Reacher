import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../src/constants/theme';
import { useUserProfile } from '../src/hooks/useUserProfile';
import { ACTIVIDAD_LABELS, OBJETIVO_LABELS } from '../src/types';

export default function OnboardingScreen() {
  const router = useRouter();
  const { save } = useUserProfile();

  const [nombre, setNombre] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [edad, setEdad] = useState('');
  const [sexo, setSexo] = useState<'M' | 'F'>('M');
  const [actividad, setActividad] = useState(1.55);
  const [objetivo, setObjetivo] = useState(-15);
  const [grasaActual, setGrasaActual] = useState('');
  const [grasaObjetivo, setGrasaObjetivo] = useState('');
  const [error, setError] = useState('');

  const handleSave = async () => {
    const pesoNum = parseFloat(peso);
    const alturaNum = parseFloat(altura);
    const edadNum = parseInt(edad, 10);

    if (!pesoNum || !alturaNum || !edadNum) {
      setError('Completa peso, altura y edad');
      return;
    }

    await save({
      nombre: nombre || null,
      peso_kg: pesoNum,
      altura_cm: alturaNum,
      edad: edadNum,
      sexo,
      nivel_actividad: actividad,
      objetivo_deficit: objetivo,
      pct_proteina: 0.30,
      pct_carbos: 0.45,
      pct_grasa: 0.25,
      grasa_corporal_actual: parseFloat(grasaActual) || null,
      grasa_corporal_objetivo: parseFloat(grasaObjetivo) || null,
    });

    router.replace('/(tabs)/dashboard');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Bienvenido a Macro Reacher</Text>
        <Text style={styles.subtitle}>Configura tus datos para calcular tu objetivo calórico</Text>

        <Text style={styles.label}>Nombre (opcional)</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} placeholder="Tu nombre" />

        <Text style={styles.label}>Peso (kg)</Text>
        <TextInput style={styles.input} value={peso} onChangeText={setPeso} keyboardType="numeric" placeholder="Ej: 75" />

        <Text style={styles.label}>Altura (cm)</Text>
        <TextInput style={styles.input} value={altura} onChangeText={setAltura} keyboardType="numeric" placeholder="Ej: 175" />

        <Text style={styles.label}>Edad</Text>
        <TextInput style={styles.input} value={edad} onChangeText={setEdad} keyboardType="numeric" placeholder="Ej: 28" />

        <Text style={styles.label}>Sexo</Text>
        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.sexBtn, sexo === 'M' && styles.sexBtnActive]}
            onPress={() => setSexo('M')}
          >
            <Text style={[styles.sexBtnText, sexo === 'M' && styles.sexBtnTextActive]}>Masculino</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.sexBtn, sexo === 'F' && styles.sexBtnActive]}
            onPress={() => setSexo('F')}
          >
            <Text style={[styles.sexBtnText, sexo === 'F' && styles.sexBtnTextActive]}>Femenino</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Nivel de actividad</Text>
        {ACTIVIDAD_LABELS.map((a) => (
          <TouchableOpacity
            key={a.value}
            style={[styles.activityBtn, actividad === a.value && styles.activityBtnActive]}
            onPress={() => setActividad(a.value)}
          >
            <Text style={[styles.activityText, actividad === a.value && styles.activityTextActive]}>
              {a.label}
            </Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.label}>Objetivo</Text>
        {OBJETIVO_LABELS.map((o) => (
          <TouchableOpacity
            key={o.value}
            style={[styles.activityBtn, objetivo === o.value && styles.activityBtnActive]}
            onPress={() => setObjetivo(o.value)}
          >
            <Text style={[styles.objTitle, objetivo === o.value && styles.activityTextActive]}>
              {o.label}
            </Text>
            <Text style={[styles.objDesc, objetivo === o.value && styles.objDescActive]}>
              {o.desc}
            </Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.label}>Grasa corporal actual % (opcional)</Text>
        <TextInput style={styles.input} value={grasaActual} onChangeText={setGrasaActual} keyboardType="numeric" placeholder="Ej: 25" />
        <Text style={styles.hint}>Si no la sabes, puedes estimarla después</Text>

        <Text style={styles.label}>Grasa corporal objetivo %</Text>
        <TextInput style={styles.input} value={grasaObjetivo} onChangeText={setGrasaObjetivo} keyboardType="numeric" placeholder="Ej: 15" />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Comenzar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl * 2 },
  title: { fontSize: FONT_SIZES.title, fontWeight: '700', color: COLORS.primary, marginBottom: SPACING.xs },
  subtitle: { fontSize: FONT_SIZES.lg, color: COLORS.textSecondary, marginBottom: SPACING.xl },
  label: { fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.text, marginTop: SPACING.lg, marginBottom: SPACING.xs },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, fontSize: FONT_SIZES.lg, backgroundColor: COLORS.background,
  },
  row: { flexDirection: 'row', gap: SPACING.sm },
  sexBtn: {
    flex: 1, padding: SPACING.md, borderRadius: BORDER_RADIUS.sm,
    borderWidth: 2, borderColor: COLORS.border, alignItems: 'center',
  },
  sexBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  sexBtnText: { fontSize: FONT_SIZES.lg, color: COLORS.textSecondary, fontWeight: '600' },
  sexBtnTextActive: { color: COLORS.primary },
  activityBtn: {
    padding: SPACING.md, borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.xs,
  },
  activityBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  activityText: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary },
  activityTextActive: { color: COLORS.primary, fontWeight: '600' },
  objTitle: { fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.textSecondary },
  objDesc: { fontSize: FONT_SIZES.sm, color: COLORS.textLight, marginTop: 2 },
  objDescActive: { color: COLORS.primary, opacity: 0.8 },
  error: { color: COLORS.error, fontSize: FONT_SIZES.md, marginTop: SPACING.md, textAlign: 'center' },
  saveBtn: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.xl,
  },
  saveBtnText: { color: COLORS.white, fontSize: FONT_SIZES.xl, fontWeight: '700' },
});
