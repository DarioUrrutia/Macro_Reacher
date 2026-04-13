import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { useUserProfile } from '../../src/hooks/useUserProfile';
import { useTDEE } from '../../src/hooks/useTDEE';
import { ACTIVIDAD_LABELS, OBJETIVO_LABELS } from '../../src/types';
import { formatKcal } from '../../src/utils/format';

export default function PerfilScreen() {
  const { profile, update, loading } = useUserProfile();
  const targets = useTDEE(profile);

  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [edad, setEdad] = useState('');
  const [sexo, setSexo] = useState<'M' | 'F'>('M');
  const [actividad, setActividad] = useState(1.55);
  const [objetivo, setObjetivo] = useState(-15);
  const [grasaActual, setGrasaActual] = useState('');
  const [grasaObjetivo, setGrasaObjetivo] = useState('');

  useEffect(() => {
    if (profile) {
      setPeso(profile.peso_kg.toString());
      setAltura(profile.altura_cm.toString());
      setEdad(profile.edad.toString());
      setSexo(profile.sexo);
      setActividad(profile.nivel_actividad);
      setObjetivo(profile.objetivo_deficit);
      setGrasaActual(profile.grasa_corporal_actual?.toString() || '');
      setGrasaObjetivo(profile.grasa_corporal_objetivo?.toString() || '');
    }
  }, [profile]);

  const handleSave = async () => {
    await update({
      peso_kg: parseFloat(peso) || profile?.peso_kg,
      altura_cm: parseFloat(altura) || profile?.altura_cm,
      edad: parseInt(edad, 10) || profile?.edad,
      sexo,
      nivel_actividad: actividad,
      objetivo_deficit: objetivo,
      grasa_corporal_actual: parseFloat(grasaActual) || null,
      grasa_corporal_objetivo: parseFloat(grasaObjetivo) || null,
    });

    Alert.alert('Guardado', 'Tu perfil se actualizó correctamente');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {targets && (
        <View style={styles.tdeeCard}>
          <Text style={styles.tdeeTitle}>Tu TDEE</Text>
          <Text style={styles.tdeeValue}>{formatKcal(targets.tdee)}</Text>
          <Text style={styles.tdeeSubtitle}>Objetivo diario: {formatKcal(targets.calorias)}</Text>
          <View style={styles.tdeeRow}>
            <Text style={styles.tdeeLabel}>Proteína: {targets.proteinas_g}g</Text>
            <Text style={styles.tdeeLabel}>Carbos: {targets.carbohidratos_g}g</Text>
            <Text style={styles.tdeeLabel}>Grasa: {targets.grasas_g}g</Text>
          </View>
        </View>
      )}

      <Text style={styles.label}>Peso (kg)</Text>
      <TextInput style={styles.input} value={peso} onChangeText={setPeso} keyboardType="numeric" />

      <Text style={styles.label}>Altura (cm)</Text>
      <TextInput style={styles.input} value={altura} onChangeText={setAltura} keyboardType="numeric" />

      <Text style={styles.label}>Edad</Text>
      <TextInput style={styles.input} value={edad} onChangeText={setEdad} keyboardType="numeric" />

      <Text style={styles.label}>Sexo</Text>
      <View style={styles.row}>
        <TouchableOpacity style={[styles.sexBtn, sexo === 'M' && styles.sexBtnActive]} onPress={() => setSexo('M')}>
          <Text style={[styles.sexBtnText, sexo === 'M' && styles.sexBtnTextActive]}>M</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.sexBtn, sexo === 'F' && styles.sexBtnActive]} onPress={() => setSexo('F')}>
          <Text style={[styles.sexBtnText, sexo === 'F' && styles.sexBtnTextActive]}>F</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Nivel de actividad</Text>
      {ACTIVIDAD_LABELS.map((a) => (
        <TouchableOpacity
          key={a.value}
          style={[styles.actBtn, actividad === a.value && styles.actBtnActive]}
          onPress={() => setActividad(a.value)}
        >
          <Text style={[styles.actText, actividad === a.value && styles.actTextActive]}>{a.label}</Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.label}>Objetivo</Text>
      {OBJETIVO_LABELS.map((o) => (
        <TouchableOpacity
          key={o.value}
          style={[styles.actBtn, objetivo === o.value && styles.actBtnActive]}
          onPress={() => setObjetivo(o.value)}
        >
          <Text style={[styles.objTitle, objetivo === o.value && styles.actTextActive]}>{o.label}</Text>
          <Text style={[styles.objDesc, objetivo === o.value && styles.objDescActive]}>{o.desc}</Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.label}>Grasa corporal actual (%)</Text>
      <TextInput style={styles.input} value={grasaActual} onChangeText={setGrasaActual} keyboardType="numeric" placeholder="Ej: 25" />

      <Text style={styles.label}>Grasa corporal objetivo (%)</Text>
      <TextInput style={styles.input} value={grasaObjetivo} onChangeText={setGrasaObjetivo} keyboardType="numeric" placeholder="Ej: 15" />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Guardar cambios</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl * 2 },
  tdeeCard: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.xl,
  },
  tdeeTitle: { color: COLORS.white, fontSize: FONT_SIZES.md, opacity: 0.8 },
  tdeeValue: { color: COLORS.white, fontSize: FONT_SIZES.xxxl, fontWeight: '700', marginVertical: SPACING.xs },
  tdeeSubtitle: { color: COLORS.white, fontSize: FONT_SIZES.lg, opacity: 0.9 },
  tdeeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.md },
  tdeeLabel: { color: COLORS.white, fontSize: FONT_SIZES.sm, opacity: 0.8 },
  label: { fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.text, marginTop: SPACING.lg, marginBottom: SPACING.xs },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, fontSize: FONT_SIZES.lg, backgroundColor: COLORS.white,
  },
  row: { flexDirection: 'row', gap: SPACING.sm },
  sexBtn: { flex: 1, padding: SPACING.md, borderRadius: BORDER_RADIUS.sm, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center' },
  sexBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  sexBtnText: { fontSize: FONT_SIZES.lg, color: COLORS.textSecondary, fontWeight: '600' },
  sexBtnTextActive: { color: COLORS.primary },
  actBtn: { padding: SPACING.md, borderRadius: BORDER_RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.xs, backgroundColor: COLORS.white },
  actBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '10' },
  actText: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary },
  actTextActive: { color: COLORS.primary, fontWeight: '600' },
  objTitle: { fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.textSecondary },
  objDesc: { fontSize: FONT_SIZES.sm, color: COLORS.textLight, marginTop: 2 },
  objDescActive: { color: COLORS.primary, opacity: 0.8 },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.xl },
  saveBtnText: { color: COLORS.white, fontSize: FONT_SIZES.xl, fontWeight: '700' },
});
