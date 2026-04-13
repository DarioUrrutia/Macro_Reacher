import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { useUserProfile } from '../../src/hooks/useUserProfile';
import { useTDEE } from '../../src/hooks/useTDEE';
import { useDailyLog } from '../../src/hooks/useDailyLog';
import { useProducts } from '../../src/hooks/useProducts';
import { CalorieRing } from '../../src/components/CalorieRing';
import { MacroBar } from '../../src/components/MacroBar';
import { RemainingBanner } from '../../src/components/RemainingBanner';
import { AlertBanner } from '../../src/components/AlertBanner';
import { SuggestionCard } from '../../src/components/SuggestionCard';
import { MealCard } from '../../src/components/MealCard';
import { BodyGoalCard } from '../../src/components/BodyGoalCard';
import { LoadingOverlay } from '../../src/components/LoadingOverlay';
import { getAlertLevel, generateSuggestions } from '../../src/services/suggestions';
import { calculateBodyCompGoal } from '../../src/services/bodycomp';
import { searchProducts } from '../../src/db/queries/products';
import { createMeal } from '../../src/db/queries/meals';
import { addMealItem } from '../../src/db/queries/meal-items';
import { createProduct } from '../../src/db/queries/products';
import { estimateFood } from '../../src/services/openai';
import { useAudioRecorder, RecordingPresets } from 'expo-audio';
import { setRecorderRef, startRecording, stopAndTranscribe } from '../../src/services/whisper';
import { getTodayString, formatDateDisplay } from '../../src/utils/date';
import type { TipoComida, Product } from '../../src/types';

export default function DashboardScreen() {
  const router = useRouter();
  const { profile, reload: reloadProfile } = useUserProfile();
  const targets = useTDEE(profile);
  const today = getTodayString();
  const { meals, totals, remaining, loading, reload } = useDailyLog(today, targets);
  const { products } = useProducts();

  // Audio recorder
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  React.useEffect(() => { setRecorderRef(recorder); }, [recorder]);

  // Quick-add state
  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [foundProducts, setFoundProducts] = useState<Product[]>([]);
  const [estimating, setEstimating] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);

  const lastMealType = meals.length > 0 ? meals[meals.length - 1].tipo_comida as TipoComida | null : null;
  const alert = targets ? getAlertLevel(remaining, lastMealType) : null;
  const suggestions = targets ? generateSuggestions(products, remaining) : [];
  const bodyGoal = profile && targets ? calculateBodyCompGoal(profile, targets.tdee) : null;

  useFocusEffect(
    useCallback(() => {
      reload();
      reloadProfile();
      setShowSearch(false);
      setSearchText('');
      setFoundProducts([]);
    }, [])
  );

  const handleVoiceStart = async () => {
    try {
      const granted = await startRecording();
      if (!granted) {
        Alert.alert('Error', 'Necesito permiso para usar el micrófono');
        return;
      }
      setRecording(true);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const handleVoiceStop = async () => {
    setRecording(false);
    setTranscribing(true);
    try {
      const text = await stopAndTranscribe();
      if (text.trim()) {
        setShowSearch(true);
        await handleSearch(text.trim());
      }
    } catch (e: any) {
      Alert.alert('Error al transcribir', e.message);
    } finally {
      setTranscribing(false);
    }
  };

  const handleSearch = async (text: string) => {
    setSearchText(text);
    if (text.length < 2) {
      setFoundProducts([]);
      return;
    }
    const results = await searchProducts(text);
    setFoundProducts(results);
  };

  const handleQuickAdd = async (product: Product) => {
    const mealId = await createMeal(today, null);
    await addMealItem({
      meal_id: mealId,
      product_id: product.id,
      nombre_custom: null,
      cantidad_porciones: 1,
      calorias: product.calorias_por_porcion,
      proteinas_g: product.proteinas_g,
      carbohidratos_g: product.carbohidratos_g,
      grasas_g: product.grasas_g,
    });
    setShowSearch(false);
    setSearchText('');
    setFoundProducts([]);
    reload();
  };

  const handleEstimate = async () => {
    if (!searchText.trim()) return;
    setEstimating(true);
    try {
      const estimation = await estimateFood(searchText);
      const productId = await createProduct({
        nombre: estimation.nombre,
        marca: null,
        categoria: null,
        porcion_referencia: estimation.porcion_referencia,
        calorias_por_porcion: estimation.calorias,
        proteinas_g: estimation.proteinas_g,
        carbohidratos_g: estimation.carbohidratos_g,
        grasas_g: estimation.grasas_g,
        fibra_g: null,
        sodio_mg: null,
        foto_etiqueta_uri: null,
        foto_empaque_uri: null,
        fuente: 'estimacion',
        notas: `Confianza: ${estimation.confianza}`,
      });

      const mealId = await createMeal(today, null);
      await addMealItem({
        meal_id: mealId,
        product_id: productId,
        nombre_custom: null,
        cantidad_porciones: 1,
        calorias: estimation.calorias,
        proteinas_g: estimation.proteinas_g,
        carbohidratos_g: estimation.carbohidratos_g,
        grasas_g: estimation.grasas_g,
      });

      setShowSearch(false);
      setSearchText('');
      setFoundProducts([]);
      reload();
      Alert.alert(
        'Registrado',
        `${estimation.nombre}: ${estimation.calorias} kcal (${estimation.proteinas_g}g P · ${estimation.carbohidratos_g}g C · ${estimation.grasas_g}g G)\nGuardado para futuras búsquedas.`
      );
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setEstimating(false);
    }
  };

  if (!profile || !targets) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Configura tu perfil primero</Text>
      </View>
    );
  }

  if (transcribing) return <LoadingOverlay message="Transcribiendo audio..." />;
  if (estimating) return <LoadingOverlay message="Buscando valores nutricionales..." />;

  const pctConsumed = targets.calorias > 0 ? Math.round((totals.calorias / targets.calorias) * 100) : 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} colors={[COLORS.primary]} />}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.dateLabel}>{formatDateDisplay(today)}</Text>

        {/* Daily objectives section */}
        <View style={styles.objectivesCard}>
          <Text style={styles.objectivesTitle}>Objetivos del día</Text>
          <View style={styles.objectivesRow}>
            <View style={styles.objectiveStat}>
              <Text style={styles.objectiveValue}>{Math.round(totals.calorias)}</Text>
              <Text style={styles.objectiveLabel}>consumidas</Text>
            </View>
            <View style={styles.ringContainer}>
              <CalorieRing consumed={totals.calorias} target={targets.calorias} />
            </View>
            <View style={styles.objectiveStat}>
              <Text style={[styles.objectiveValue, remaining.calorias < 0 && { color: COLORS.error }]}>
                {Math.round(remaining.calorias)}
              </Text>
              <Text style={styles.objectiveLabel}>restantes</Text>
            </View>
          </View>
          <Text style={styles.pctText}>{pctConsumed}% de tu objetivo ({Math.round(targets.calorias)} kcal)</Text>
        </View>

        {/* CTA Buttons */}
        {!showSearch && !recording && (
          <View style={styles.ctaRow}>
            <TouchableOpacity
              style={styles.ctaBtn}
              onPress={() => setShowSearch(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.ctaIcon}>+</Text>
              <Text style={styles.ctaText}>Escribir comida</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.ctaBtn, styles.ctaBtnVoice]}
              onPress={handleVoiceStart}
              activeOpacity={0.8}
            >
              <Text style={styles.ctaIcon}>🎙️</Text>
              <Text style={[styles.ctaText, styles.ctaTextVoice]}>Dictar por voz</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Recording state */}
        {recording && (
          <TouchableOpacity
            style={styles.recordingCard}
            onPress={handleVoiceStop}
            activeOpacity={0.8}
          >
            <Text style={styles.recordingDot}>●</Text>
            <Text style={styles.recordingText}>Escuchando... toca para terminar</Text>
          </TouchableOpacity>
        )}

        {/* Inline search panel */}
        {showSearch && (
          <View style={styles.searchPanel}>

            <Text style={styles.searchLabel}>¿Qué comiste?</Text>
            <TextInput
              style={styles.searchInput}
              value={searchText}
              onChangeText={handleSearch}
              placeholder="Escribe o toca 🎙️ en tu teclado para dictar"
              placeholderTextColor={COLORS.textLight}
              autoFocus
              returnKeyType="search"
              onSubmitEditing={() => {
                if (foundProducts.length === 1) handleQuickAdd(foundProducts[0]);
                else if (foundProducts.length === 0 && searchText.length >= 2) handleEstimate();
              }}
            />

            {foundProducts.length > 0 && (
              <View style={styles.quickResults}>
                {foundProducts.slice(0, 5).map((p) => (
                  <TouchableOpacity key={p.id} style={styles.quickResultItem} onPress={() => handleQuickAdd(p)}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.quickResultName}>{p.nombre}</Text>
                      <Text style={styles.quickResultMacros}>
                        {Math.round(p.calorias_por_porcion)} kcal · {p.porcion_referencia}
                        {p.fuente === 'estimacion' ? ' (est.)' : ''}
                      </Text>
                    </View>
                    <Text style={styles.quickAddPlus}>+</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {searchText.length >= 2 && foundProducts.length === 0 && (
              <TouchableOpacity style={styles.estimateBtn} onPress={handleEstimate}>
                <Text style={styles.estimateBtnText}>Buscar valores de "{searchText}"</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.cancelSearch} onPress={() => { setShowSearch(false); setSearchText(''); setFoundProducts([]); }}>
              <Text style={styles.cancelSearchText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.macrosContainer}>
          <MacroBar label="Proteína" current={totals.proteinas_g} target={targets.proteinas_g} color={COLORS.proteinBar} />
          <MacroBar label="Carbohidratos" current={totals.carbohidratos_g} target={targets.carbohidratos_g} color={COLORS.carbsBar} />
          <MacroBar label="Grasa" current={totals.grasas_g} target={targets.grasas_g} color={COLORS.fatBar} />
        </View>

        <RemainingBanner remaining={remaining} />

        {alert && <AlertBanner alert={alert} />}

        {bodyGoal && <BodyGoalCard goal={bodyGoal} />}

        {suggestions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sugerencias</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {suggestions.map((s, i) => (
                <SuggestionCard key={i} suggestion={s} />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Registro de hoy</Text>
          {meals.length === 0 ? (
            <Text style={styles.emptyText}>No has registrado comidas hoy</Text>
          ) : (
            meals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                onPress={() => router.push({ pathname: '/detalle-comida', params: { id: meal.id.toString() } })}
              />
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl * 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dateLabel: { fontSize: FONT_SIZES.xl, fontWeight: '600', color: COLORS.text, textAlign: 'center', marginBottom: SPACING.md },

  // Objectives
  objectivesCard: {
    backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.md,
    borderWidth: 1, borderColor: COLORS.border,
  },
  objectivesTitle: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: COLORS.text, textAlign: 'center', marginBottom: SPACING.sm },
  objectivesRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  objectiveStat: { alignItems: 'center', flex: 1 },
  objectiveValue: { fontSize: FONT_SIZES.xxl, fontWeight: '700', color: COLORS.primary },
  objectiveLabel: { fontSize: FONT_SIZES.xs, color: COLORS.textSecondary, marginTop: 2 },
  ringContainer: { alignItems: 'center' },
  pctText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm },

  // CTA buttons
  ctaRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  ctaBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  ctaBtnVoice: {
    backgroundColor: COLORS.accent,
    shadowColor: COLORS.accent,
  },
  ctaIcon: {
    fontSize: 28,
    color: COLORS.white,
    fontWeight: '700',
    marginBottom: 4,
  },
  ctaText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
  ctaTextVoice: {
    color: COLORS.white,
  },

  // Recording
  recordingCard: {
    backgroundColor: COLORS.accent,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  recordingDot: {
    fontSize: 40,
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  recordingText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
  },

  // Search panel
  searchPanel: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  searchLabel: { fontSize: FONT_SIZES.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
  searchInput: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, fontSize: FONT_SIZES.lg, backgroundColor: COLORS.background,
  },
  quickResults: { marginTop: SPACING.sm },
  quickResultItem: {
    flexDirection: 'row', alignItems: 'center',
    padding: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  quickResultName: { fontSize: FONT_SIZES.md, color: COLORS.text, fontWeight: '500' },
  quickResultMacros: { fontSize: FONT_SIZES.xs, color: COLORS.textSecondary, marginTop: 1 },
  quickAddPlus: { fontSize: FONT_SIZES.xxl, color: COLORS.primary, fontWeight: '700', paddingHorizontal: SPACING.sm },
  estimateBtn: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, alignItems: 'center', marginTop: SPACING.sm,
  },
  estimateBtnText: { color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.md },
  cancelSearch: { padding: SPACING.sm, alignItems: 'center', marginTop: SPACING.xs },
  cancelSearchText: { color: COLORS.textSecondary, fontSize: FONT_SIZES.md },

  macrosContainer: { marginBottom: SPACING.md },
  section: { marginTop: SPACING.lg },
  sectionTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  emptyText: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.lg },
});
