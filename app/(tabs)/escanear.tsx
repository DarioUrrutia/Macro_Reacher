import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert, Image,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { LoadingOverlay } from '../../src/components/LoadingOverlay';
import { compressAndEncode, savePhoto } from '../../src/services/image';
import { scanLabel } from '../../src/services/openai';
import { createProduct } from '../../src/db/queries/products';
import { addAlias } from '../../src/db/queries/product-aliases';
import type { LabelScanResult } from '../../src/types';

type Step = 'etiqueta' | 'empaque' | 'resultado' | 'guardar';

export default function EscanearScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [step, setStep] = useState<Step>('etiqueta');
  const [analyzing, setAnalyzing] = useState(false);
  const [etiquetaUri, setEtiquetaUri] = useState<string | null>(null);
  const [empaqueUri, setEmpaqueUri] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<LabelScanResult | null>(null);

  // Editable fields
  const [nombre, setNombre] = useState('');
  const [marca, setMarca] = useState('');
  const [categoria, setCategoria] = useState('');
  const [porcion, setPorcion] = useState('');
  const [calorias, setCalorias] = useState('');
  const [proteinas, setProteinas] = useState('');
  const [carbos, setCarbos] = useState('');
  const [grasas, setGrasas] = useState('');
  const [alias, setAlias] = useState('');

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.permText}>Necesitamos acceso a la cámara para escanear etiquetas</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Dar permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
    if (!photo) return;
    return photo.uri;
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return null;
    return result.assets[0].uri;
  };

  const analyzeEtiqueta = async (uri: string) => {
    setEtiquetaUri(uri);
    setAnalyzing(true);
    try {
      const base64 = await compressAndEncode(uri);
      const result = await scanLabel(base64);
      setScanResult(result);
      setNombre(result.nombre_producto || '');
      setMarca(result.marca || '');
      setPorcion(result.porcion_referencia || '');
      setCalorias(result.calorias?.toString() || '');
      setProteinas(result.proteinas_g?.toString() || '');
      setCarbos(result.carbohidratos_g?.toString() || '');
      setGrasas(result.grasas_g?.toString() || '');
      setStep('empaque');
    } catch (e: any) {
      Alert.alert('Error al analizar', e.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleEtiquetaPhoto = async () => {
    const uri = await takePhoto();
    if (!uri) return;
    await analyzeEtiqueta(uri);
  };

  const handleEtiquetaGallery = async () => {
    const uri = await pickFromGallery();
    if (!uri) return;
    await analyzeEtiqueta(uri);
  };

  const handleEmpaquePhoto = async () => {
    const uri = await takePhoto();
    if (!uri) return;
    setEmpaqueUri(uri);
    setStep('resultado');
  };

  const handleEmpaqueGallery = async () => {
    const uri = await pickFromGallery();
    if (!uri) return;
    setEmpaqueUri(uri);
    setStep('resultado');
  };

  const skipEmpaque = () => setStep('resultado');

  const handleSave = async () => {
    const cal = parseFloat(calorias);
    const prot = parseFloat(proteinas);
    const carb = parseFloat(carbos);
    const gras = parseFloat(grasas);

    if (!nombre.trim() || !porcion.trim() || isNaN(cal)) {
      Alert.alert('Error', 'Nombre, porción y calorías son obligatorios');
      return;
    }

    const timestamp = Date.now();
    const savedEtiqueta = etiquetaUri ? await savePhoto(etiquetaUri, `etiqueta_${timestamp}.jpg`) : null;
    const savedEmpaque = empaqueUri ? await savePhoto(empaqueUri, `empaque_${timestamp}.jpg`) : null;

    const productId = await createProduct({
      nombre: nombre.trim(),
      marca: marca.trim() || null,
      categoria: categoria.trim() || null,
      porcion_referencia: porcion.trim(),
      calorias_por_porcion: cal || 0,
      proteinas_g: prot || 0,
      carbohidratos_g: carb || 0,
      grasas_g: gras || 0,
      fibra_g: null,
      sodio_mg: null,
      foto_etiqueta_uri: savedEtiqueta,
      foto_empaque_uri: savedEmpaque,
      fuente: 'etiqueta',
      notas: null,
    });

    if (alias.trim()) {
      const aliases = alias.split(',').map((a) => a.trim()).filter(Boolean);
      for (const a of aliases) {
        await addAlias(productId, a);
      }
    }

    Alert.alert('Guardado', `${nombre} se guardó en tu memoria de productos`, [
      { text: 'OK', onPress: () => resetForm() },
    ]);
  };

  const resetForm = () => {
    setStep('etiqueta');
    setEtiquetaUri(null);
    setEmpaqueUri(null);
    setScanResult(null);
    setNombre('');
    setMarca('');
    setCategoria('');
    setPorcion('');
    setCalorias('');
    setProteinas('');
    setCarbos('');
    setGrasas('');
    setAlias('');
  };

  if (analyzing) return <LoadingOverlay message="Analizando etiqueta..." />;

  if (step === 'etiqueta' || step === 'empaque') {
    return (
      <View style={styles.container}>
        <CameraView ref={cameraRef} style={styles.camera} facing="back">
          <View style={styles.cameraOverlay}>
            <Text style={styles.cameraLabel}>
              {step === 'etiqueta'
                ? 'Apunta a la tabla nutricional'
                : 'Ahora toma foto del empaque'}
            </Text>
            <View style={styles.captureRow}>
              <TouchableOpacity
                style={styles.galleryBtn}
                onPress={step === 'etiqueta' ? handleEtiquetaGallery : handleEmpaqueGallery}
              >
                <Text style={styles.galleryBtnText}>Galería</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.captureBtn}
                onPress={step === 'etiqueta' ? handleEtiquetaPhoto : handleEmpaquePhoto}
              >
                <View style={styles.captureInner} />
              </TouchableOpacity>
              <View style={{ width: 64 }} />
            </View>
            {step === 'empaque' && (
              <TouchableOpacity style={styles.skipBtn} onPress={skipEmpaque}>
                <Text style={styles.skipBtnText}>Omitir foto de empaque</Text>
              </TouchableOpacity>
            )}
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <ScrollView style={styles.formContainer} contentContainerStyle={styles.formContent}>
      <Text style={styles.formTitle}>Confirma los datos del producto</Text>

      {empaqueUri && (
        <Image source={{ uri: empaqueUri }} style={styles.previewImage} />
      )}

      <Text style={styles.label}>Nombre del producto *</Text>
      <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />

      <Text style={styles.label}>Marca</Text>
      <TextInput style={styles.input} value={marca} onChangeText={setMarca} />

      <Text style={styles.label}>Categoría (ej: pasta, salsa, queso)</Text>
      <TextInput style={styles.input} value={categoria} onChangeText={setCategoria} />

      <Text style={styles.label}>Porción de referencia *</Text>
      <TextInput style={styles.input} value={porcion} onChangeText={setPorcion} />

      <Text style={styles.label}>Calorías (kcal) *</Text>
      <TextInput style={styles.input} value={calorias} onChangeText={setCalorias} keyboardType="numeric" />

      <Text style={styles.label}>Proteínas (g)</Text>
      <TextInput style={styles.input} value={proteinas} onChangeText={setProteinas} keyboardType="numeric" />

      <Text style={styles.label}>Carbohidratos (g)</Text>
      <TextInput style={styles.input} value={carbos} onChangeText={setCarbos} keyboardType="numeric" />

      <Text style={styles.label}>Grasas (g)</Text>
      <TextInput style={styles.input} value={grasas} onChangeText={setGrasas} keyboardType="numeric" />

      <Text style={styles.label}>Alias (separados por coma)</Text>
      <TextInput
        style={styles.input}
        value={alias}
        onChangeText={setAlias}
        placeholder='Ej: "quinua de caja, la quinua grande"'
      />
      <Text style={styles.hint}>Nombres alternativos para encontrar este producto rápido</Text>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Guardar Producto</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
        <Text style={styles.cancelBtnText}>Cancelar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  permText: { fontSize: FONT_SIZES.lg, color: COLORS.textSecondary, textAlign: 'center', marginBottom: SPACING.lg },
  permBtn: { backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, paddingHorizontal: SPACING.xl },
  permBtnText: { color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZES.lg },
  camera: { flex: 1 },
  cameraOverlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: SPACING.xxl },
  captureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%', paddingHorizontal: SPACING.xl },
  galleryBtn: {
    width: 64, height: 64, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center', marginRight: SPACING.lg,
  },
  galleryBtnText: { color: COLORS.white, fontSize: FONT_SIZES.sm, fontWeight: '600' },
  cameraLabel: {
    backgroundColor: 'rgba(0,0,0,0.6)', color: COLORS.white, fontSize: FONT_SIZES.lg,
    fontWeight: '600', padding: SPACING.md, borderRadius: BORDER_RADIUS.sm, marginBottom: SPACING.lg,
  },
  captureBtn: {
    width: 72, height: 72, borderRadius: 36, borderWidth: 4, borderColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
  },
  captureInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.white },
  skipBtn: { marginTop: SPACING.md },
  skipBtnText: { color: COLORS.white, fontSize: FONT_SIZES.md, textDecorationLine: 'underline' },
  formContainer: { flex: 1, backgroundColor: COLORS.white },
  formContent: { padding: SPACING.lg, paddingBottom: SPACING.xxl * 2 },
  formTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.lg },
  previewImage: { width: '100%', height: 150, borderRadius: BORDER_RADIUS.md, marginBottom: SPACING.lg, resizeMode: 'cover' },
  label: { fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.text, marginTop: SPACING.md, marginBottom: SPACING.xs },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md, fontSize: FONT_SIZES.lg, backgroundColor: COLORS.background,
  },
  hint: { fontSize: FONT_SIZES.sm, color: COLORS.textLight, marginTop: SPACING.xs },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.md, padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.xl },
  saveBtnText: { color: COLORS.white, fontSize: FONT_SIZES.xl, fontWeight: '700' },
  cancelBtn: { padding: SPACING.lg, alignItems: 'center', marginTop: SPACING.sm },
  cancelBtnText: { color: COLORS.accent, fontSize: FONT_SIZES.lg },
});
