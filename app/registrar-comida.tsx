import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../src/constants/theme';
import { VoiceInputButton } from '../src/components/VoiceInputButton';
import { ProductPicker } from '../src/components/ProductPicker';
import { LoadingOverlay } from '../src/components/LoadingOverlay';
import { useVoiceInput } from '../src/hooks/useVoiceInput';
import { searchProducts } from '../src/db/queries/products';
import { createMeal } from '../src/db/queries/meals';
import { addMealItem } from '../src/db/queries/meal-items';
import { createProduct } from '../src/db/queries/products';
import { estimateFood } from '../src/services/openai';
import { getTodayString } from '../src/utils/date';
import { TIPO_COMIDA_LABELS, type TipoComida, type Product } from '../src/types';

type Step = 'buscar' | 'desambiguar' | 'cantidad' | 'estimando';

export default function RegistrarComidaScreen() {
  const router = useRouter();
  const voice = useVoiceInput();

  const [step, setStep] = useState<Step>('buscar');
  const [tipoComida, setTipoComida] = useState<TipoComida | null>(null);
  const [searchText, setSearchText] = useState('');
  const [foundProducts, setFoundProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cantidad, setCantidad] = useState('1');
  const [analyzing, setAnalyzing] = useState(false);

  const handleSearch = async (text: string) => {
    setSearchText(text);
    if (text.length < 2) {
      setFoundProducts([]);
      return;
    }
    const results = await searchProducts(text);
    setFoundProducts(results);
  };

  const handleVoiceResult = async () => {
    if (voice.transcript) {
      await handleSearch(voice.transcript);
    }
  };

  React.useEffect(() => {
    if (!voice.isListening && voice.transcript) {
      handleVoiceResult();
    }
  }, [voice.isListening, voice.transcript]);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setStep('cantidad');
  };

  const handleConfirmSearch = async () => {
    if (foundProducts.length === 1) {
      handleSelectProduct(foundProducts[0]);
    } else if (foundProducts.length > 1) {
      setStep('desambiguar');
    } else {
      // No match: estimate with AI
      setAnalyzing(true);
      setStep('estimando');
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

        setSelectedProduct({
          id: productId,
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
          notas: null,
          created_at: '',
          updated_at: '',
        });
        setStep('cantidad');
      } catch (e: any) {
        Alert.alert('Error', e.message);
        setStep('buscar');
      } finally {
        setAnalyzing(false);
      }
    }
  };

  const handleRegister = async () => {
    if (!selectedProduct) return;
    const porciones = parseFloat(cantidad) || 1;

    const mealId = await createMeal(getTodayString(), tipoComida);
    await addMealItem({
      meal_id: mealId,
      product_id: selectedProduct.id,
      nombre_custom: null,
      cantidad_porciones: porciones,
      calorias: selectedProduct.calorias_por_porcion * porciones,
      proteinas_g: selectedProduct.proteinas_g * porciones,
      carbohidratos_g: selectedProduct.carbohidratos_g * porciones,
      grasas_g: selectedProduct.grasas_g * porciones,
    });

    router.back();
  };

  if (analyzing) return <LoadingOverlay message="Estimando valores nutricionales..." />;

  if (step === 'desambiguar') {
    return (
      <View style={styles.container}>
        <ProductPicker
          products={foundProducts}
          onSelect={handleSelectProduct}
          title="Encontramos varios productos"
        />
      </View>
    );
  }

  if (step === 'cantidad' && selectedProduct) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.formContent}>
        <Text style={styles.title}>{selectedProduct.nombre}</Text>
        {selectedProduct.fuente === 'estimacion' && (
          <Text style={styles.estimatedTag}>Valores estimados por IA — guardado para futuras búsquedas</Text>
        )}
        <Text style={styles.subtitle}>Porción: {selectedProduct.porcion_referencia}</Text>
        <Text style={styles.subtitle}>
          {Math.round(selectedProduct.calorias_por_porcion)} kcal · {Math.round(selectedProduct.proteinas_g)}g P · {Math.round(selectedProduct.carbohidratos_g)}g C · {Math.round(selectedProduct.grasas_g)}g G
        </Text>

        <Text style={styles.label}>Cantidad de porciones</Text>
        <TextInput
          style={styles.input}
          value={cantidad}
          onChangeText={setCantidad}
          keyboardType="numeric"
          placeholder="1"
        />

        {parseFloat(cantidad) > 0 && (
          <View style={styles.totalCard}>
            <Text style={styles.totalTitle}>Total</Text>
            <Text style={styles.totalValue}>
              {Math.round(selectedProduct.calorias_por_porcion * (parseFloat(cantidad) || 1))} kcal
            </Text>
            <Text style={styles.totalMacros}>
              {Math.round(selectedProduct.proteinas_g * (parseFloat(cantidad) || 1))}g prot · {' '}
              {Math.round(selectedProduct.carbohidratos_g * (parseFloat(cantidad) || 1))}g carbs · {' '}
              {Math.round(selectedProduct.grasas_g * (parseFloat(cantidad) || 1))}g grasa
            </Text>
          </View>
        )}

        <Text style={styles.label}>Tipo de comida (opcional)</Text>
        <View style={styles.tipoRow}>
          {(Object.entries(TIPO_COMIDA_LABELS) as [TipoComida, string][]).map(([key, label]) => (
            <TouchableOpacity
              key={key}
              style={[styles.tipoChip, tipoComida === key && styles.tipoChipActive]}
              onPress={() => setTipoComida(tipoComida === key ? null : key)}
            >
              <Text style={[styles.tipoChipText, tipoComida === key && styles.tipoChipTextActive]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleRegister}>
          <Text style={styles.saveBtnText}>Registrar</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // step === 'buscar'
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.formContent}>
      <Text style={styles.title}>¿Qué comiste?</Text>

      <View style={styles.searchRow}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={voice.transcript || searchText}
          onChangeText={handleSearch}
          placeholder="Escribe o dicta el nombre..."
          placeholderTextColor={COLORS.textLight}
        />
        <VoiceInputButton
          isListening={voice.isListening}
          onPress={voice.isListening ? voice.stop : voice.start}
        />
      </View>

      {voice.isListening && (
        <Text style={styles.listeningText}>Escuchando...</Text>
      )}

      {foundProducts.length > 0 && (
        <View style={styles.results}>
          <Text style={styles.resultsTitle}>Productos guardados:</Text>
          {foundProducts.map((p) => (
            <TouchableOpacity key={p.id} style={styles.resultItem} onPress={() => handleSelectProduct(p)}>
              <Text style={styles.resultName}>{p.nombre}</Text>
              <Text style={styles.resultMacros}>
                {Math.round(p.calorias_por_porcion)} kcal por {p.porcion_referencia}
                {p.fuente === 'estimacion' ? ' (estimado)' : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {searchText.length >= 2 && foundProducts.length === 0 && (
        <View style={styles.noResultsBox}>
          <Text style={styles.noResultsText}>
            No encontré "{searchText}" en tus productos guardados.
          </Text>
          <Text style={styles.noResultsHint}>
            Voy a buscar los valores nutricionales con IA y guardarlo para futuras búsquedas.
          </Text>
        </View>
      )}

      {searchText.length >= 2 && (
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmSearch}>
          <Text style={styles.confirmBtnText}>
            {foundProducts.length === 0 ? 'Buscar valores nutricionales' : 'Usar seleccionado'}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  formContent: { padding: SPACING.lg, paddingBottom: SPACING.xxl * 2 },
  title: { fontSize: FONT_SIZES.title, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  subtitle: { fontSize: FONT_SIZES.lg, color: COLORS.textSecondary, marginBottom: SPACING.xs },
  estimatedTag: {
    fontSize: FONT_SIZES.sm, color: COLORS.success, fontWeight: '600',
    marginBottom: SPACING.xs, fontStyle: 'italic',
  },
  label: { fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.text, marginTop: SPACING.lg, marginBottom: SPACING.xs },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, fontSize: FONT_SIZES.lg, backgroundColor: COLORS.background,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center' },
  listeningText: { color: COLORS.accent, fontSize: FONT_SIZES.md, marginTop: SPACING.xs, fontWeight: '600' },
  results: { marginTop: SPACING.lg },
  resultsTitle: { fontSize: FONT_SIZES.lg, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.sm },
  resultItem: { padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  resultName: { fontSize: FONT_SIZES.lg, color: COLORS.text, fontWeight: '500' },
  resultMacros: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginTop: 2 },
  noResultsBox: {
    backgroundColor: COLORS.warning + '20', borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md, marginTop: SPACING.lg,
  },
  noResultsText: { fontSize: FONT_SIZES.md, color: COLORS.text, fontWeight: '600' },
  noResultsHint: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginTop: SPACING.xs },
  confirmBtn: { backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.xl },
  confirmBtnText: { color: COLORS.white, fontSize: FONT_SIZES.lg, fontWeight: '700' },
  tipoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  tipoChip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full, borderWidth: 1, borderColor: COLORS.border,
  },
  tipoChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '15' },
  tipoChipText: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary },
  tipoChipTextActive: { color: COLORS.primary, fontWeight: '600' },
  totalCard: { backgroundColor: COLORS.primary + '10', borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, marginTop: SPACING.lg, alignItems: 'center' },
  totalTitle: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary },
  totalValue: { fontSize: FONT_SIZES.xxxl, fontWeight: '700', color: COLORS.primary },
  totalMacros: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary, marginTop: SPACING.xs },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.xl },
  saveBtnText: { color: COLORS.white, fontSize: FONT_SIZES.xl, fontWeight: '700' },
});
