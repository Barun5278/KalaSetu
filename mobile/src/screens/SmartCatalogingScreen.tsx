import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../theme/colors';
import { Header } from '../components/Header';
import { CRAFT_CATEGORIES, DEMO_LANGUAGES } from '../data/demoData';
import {
  SmartCatalogingFormState,
  Artisan,
  ImageUploadResult,
  ImageEnhanceResult,
  CatalogDraftResult,
  PriceSuggestionResult,
} from '../types';
import { apiService } from '../services/api';
import { API_CONFIG } from '../config/api';
import { MagneticButton } from '../components/motion/MagneticButton';

interface SmartCatalogingScreenProps {
  onSuccess: () => void;
}

export const SmartCatalogingScreen: React.FC<SmartCatalogingScreenProps> = ({ onSuccess }) => {
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [selectedArtisanId, setSelectedArtisanId] = useState<number>(1);
  const [loadingArtisans, setLoadingArtisans] = useState<boolean>(true);

  // Form state
  const [form, setForm] = useState<SmartCatalogingFormState>({
    name: '',
    description: '',
    category: 'Handloom textiles',
    material: '',
    dimensions: '',
    material_cost: '',
    labour_cost: '',
    packaging_cost: '',
    quantity: '1',
    location: '',
    language: 'Hindi',
    tags: '',
    image_uri: undefined,
    artisan_id: 1,
  });

  const [marginPercent, setMarginPercent] = useState<string>('35');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Phase 6 Smart Features state
  const [localPickedUri, setLocalPickedUri] = useState<string | null>(null);
  const [uploadResult, setUploadResult] = useState<ImageUploadResult | null>(null);
  const [enhanceResult, setEnhanceResult] = useState<ImageEnhanceResult | null>(null);
  const [previewMode, setPreviewMode] = useState<'original' | 'enhanced'>('original');

  const [isUploading, setIsUploading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);

  const [draftMetadata, setDraftMetadata] = useState<{
    modelUsed: string;
    isAi: boolean;
    providerStatus: string;
  } | null>(null);

  const [priceDetails, setPriceDetails] = useState<PriceSuggestionResult | null>(null);
  const [translationStatusMessage, setTranslationStatusMessage] = useState<string | null>(null);
  const [originalDescriptionBackup, setOriginalDescriptionBackup] = useState<string | null>(null);

  useEffect(() => {
    loadArtisans();
  }, []);

  const loadArtisans = async () => {
    setLoadingArtisans(true);
    try {
      const list = await apiService.getArtisans();
      if (list && list.length > 0) {
        setArtisans(list);
        setSelectedArtisanId(list[0].id);
        if (!form.location && list[0].location) {
          setForm(prev => ({ ...prev, location: list[0].location }));
        }
      }
    } catch (err) {
      console.error('Error fetching artisans for selector:', err);
    } finally {
      setLoadingArtisans(false);
    }
  };

  // =========================================================================
  // 1. Image Pick, Upload & Enhancement
  // =========================================================================

  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Media library permission is required to select photos of your craft.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedAsset = result.assets[0];
        setLocalPickedUri(pickedAsset.uri);
        setUploadResult(null);
        setEnhanceResult(null);
        setPreviewMode('original');
      }
    } catch (err: any) {
      Alert.alert('Image Selection Error', err.message || 'Unable to open photo picker.');
    }
  };

  const handleUploadImage = async () => {
    if (!localPickedUri) {
      Alert.alert('No Photo Selected', 'Please choose a craft photo before uploading.');
      return;
    }

    setIsUploading(true);
    try {
      const res = await apiService.uploadProductImage(localPickedUri);
      setUploadResult(res);
      setForm(prev => ({ ...prev, image_uri: res.relative_path }));
      Alert.alert('Upload Successful! ✅', `Image saved to server: ${res.filename}`);
    } catch (err: any) {
      Alert.alert('Upload Failed', err.message || 'Failed to upload photo to backend.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleEnhanceImage = async () => {
    if (!uploadResult) {
      Alert.alert('Upload First', 'Please upload your photo to the server before enhancing.');
      return;
    }

    setIsEnhancing(true);
    try {
      const res = await apiService.enhanceProductImage(uploadResult.relative_path);
      setEnhanceResult(res);
      setPreviewMode('enhanced');
      setForm(prev => ({ ...prev, image_uri: res.enhanced_path }));
      Alert.alert(
        'Enhancement Complete! ✨',
        `Pillow operations applied: ${res.operations_performed.join(', ')}`
      );
    } catch (err: any) {
      Alert.alert('Enhancement Failed', err.message || 'Failed to enhance image.');
    } finally {
      setIsEnhancing(false);
    }
  };

  // =========================================================================
  // 2. Smart Draft Text Generator
  // =========================================================================

  const handleGenerateDraft = async () => {
    setIsGeneratingDraft(true);
    try {
      const draft: CatalogDraftResult = await apiService.generateCatalogDraft({
        name: form.name.trim() || undefined,
        category: form.category,
        material: form.material.trim() || undefined,
        dimensions: form.dimensions.trim() || undefined,
        location: form.location.trim() || undefined,
        artisan_notes: form.description.trim() || undefined,
        language: form.language,
        image_path: form.image_uri,
      });

      setForm(prev => ({
        ...prev,
        name: draft.suggested_title,
        description: draft.suggested_description,
        tags: draft.suggested_tags.join(', '),
      }));

      setDraftMetadata({
        modelUsed: draft.model_used,
        isAi: draft.is_ai_generated,
        providerStatus: draft.provider_status,
      });

      Alert.alert(
        draft.is_ai_generated ? 'AI Draft Generated ✨' : 'Rules-Based Draft Created 📋',
        `Suggestions populated from entered details (${draft.model_used}). You can freely review and edit.`
      );
    } catch (err: any) {
      Alert.alert('Draft Generation Failed', err.message || 'Unable to generate catalog draft.');
    } finally {
      setIsGeneratingDraft(false);
    }
  };

  // =========================================================================
  // 3. Multilingual Translation
  // =========================================================================

  const handleTranslateDescription = async (targetLangCode: string) => {
    if (!form.description.trim()) {
      Alert.alert('Empty Description', 'Please provide or generate a description first.');
      return;
    }

    setIsTranslating(true);
    setTranslationStatusMessage(null);
    const sourceText = originalDescriptionBackup || form.description;
    if (!originalDescriptionBackup) {
      setOriginalDescriptionBackup(form.description);
    }

    try {
      const res = await apiService.translateCatalogText(
        sourceText,
        'auto',
        targetLangCode,
        [form.name, form.material, form.location].filter(Boolean)
      );
      if ((res.provider_status === 'offline_nmt_ready' || res.provider_status === 'configured') && res.translated_text) {
        setForm(prev => ({ ...prev, description: res.translated_text! }));
        const detectedLabel = res.detected_source_language ? `${res.detected_source_language.toUpperCase()} → ` : '';
        setTranslationStatusMessage(
          `✓ ${detectedLabel}${res.target_language.toUpperCase()} (${res.engine || 'offline-nmt'}${res.cached ? ' · cached' : ''}). Original preserved.`
        );
      } else {
        setTranslationStatusMessage(`⚠️ ${res.message}`);
        Alert.alert('Translation Notice', res.message);
      }
    } catch (err: any) {
      Alert.alert('Translation Error', err.message || 'Failed to communicate with translation service.');
    } finally {
      setIsTranslating(false);
    }
  };

  // =========================================================================
  // 4. Transparent Price Suggestion
  // =========================================================================

  const handleCalculatePrice = async () => {
    const mat = parseFloat(form.material_cost);
    const lab = parseFloat(form.labour_cost);
    const pack = parseFloat(form.packaging_cost) || 0;
    const margin = parseFloat(marginPercent) || 35.0;

    if (isNaN(mat) || mat < 0 || isNaN(lab) || lab < 0) {
      Alert.alert('Invalid Cost Values', 'Please enter valid non-negative numbers for Material and Labour costs.');
      return;
    }

    setIsCalculatingPrice(true);
    try {
      const res = await apiService.suggestFairPrice({
        material_cost: mat,
        labour_cost: lab,
        packaging_cost: pack,
        margin_percentage: margin,
      });
      setPriceDetails(res);
    } catch (err: any) {
      Alert.alert('Price Calculation Error', err.message || 'Failed to compute price suggestion.');
    } finally {
      setIsCalculatingPrice(false);
    }
  };

  // =========================================================================
  // 5. Validation & Final Submission
  // =========================================================================

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = 'Product name must be at least 2 characters.';
    }
    if (!form.description.trim() || form.description.trim().length < 5) {
      errs.description = 'Please provide a descriptive explanation (min 5 characters).';
    }
    if (!form.material.trim() || form.material.trim().length < 2) {
      errs.material = 'Primary craft material is required.';
    }
    if (!form.dimensions.trim()) {
      errs.dimensions = 'Dimensions required (e.g. 20x15 cm or 5.5m).';
    }
    const mat = parseFloat(form.material_cost);
    const lab = parseFloat(form.labour_cost);
    const pack = parseFloat(form.packaging_cost) || 0;
    if (mat < 0 || isNaN(mat) || !form.material_cost.trim()) {
      errs.material_cost = 'Valid non-negative material cost required.';
    }
    if (lab < 0 || isNaN(lab) || !form.labour_cost.trim()) {
      errs.labour_cost = 'Valid non-negative labour cost required.';
    }
    if (pack < 0 || isNaN(pack)) {
      errs.packaging_cost = 'Valid packaging cost required (enter 0 if none).';
    }
    if (!form.location.trim() || form.location.trim().length < 2) {
      errs.location = 'Craft cluster location is required.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (!validate()) {
      Alert.alert('Incomplete Form', 'Please correct the highlighted fields before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiService.createProduct({
        ...form,
        artisan_id: selectedArtisanId,
      });

      Alert.alert(
        'Cataloging Successful! 🎉',
        `"${form.name}" has been recorded in the database.`,
        [
          {
            text: 'View Catalog',
            onPress: () => {
              onSuccess();
            },
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Cataloging Error', err.message || 'Failed to submit product to backend.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeImageUri =
    previewMode === 'enhanced' && enhanceResult
      ? `${API_CONFIG.BASE_URL}${enhanceResult.enhanced_url}`
      : uploadResult
      ? `${API_CONFIG.BASE_URL}${uploadResult.url}`
      : localPickedUri;

  return (
    <View style={styles.container}>
      <Header
        title="Smart Cataloging"
        subtitle="Assisted Product Registration with AI & Image Processing"
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner */}
        <View style={styles.aiHelperCard}>
          <View style={styles.pillBadge}>
            <Text style={styles.pillBadgeDot}>✦</Text>
            <Text style={styles.pillBadgeText}>AI & COMPUTER VISION STUDIO</Text>
          </View>
          <Text style={styles.aiHelperTitle}>Smart Craft Digitization Suite</Text>
          <Text style={styles.aiHelperBody}>
            Upload craft photos, apply classical Pillow enhancement, auto-generate structured descriptions, translate regional languages, and compute transparent cost-plus pricing.
          </Text>
        </View>

        {/* 1. Artisan Selection */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>1. Registering Artisan</Text>
          {loadingArtisans ? (
            <ActivityIndicator size="small" color={Colors.primary} style={{ marginVertical: 8 }} />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
              {artisans.slice(0, 12).map(art => (
                <TouchableOpacity
                  key={art.id}
                  style={[styles.artisanChip, selectedArtisanId === art.id && styles.artisanChipSelected]}
                  onPress={() => {
                    setSelectedArtisanId(art.id);
                    if (!form.location) {
                      setForm(prev => ({ ...prev, location: art.location }));
                    }
                  }}
                >
                  <Text style={[styles.artisanChipName, selectedArtisanId === art.id && styles.artisanChipTextSelected]}>
                    {art.name}
                  </Text>
                  <Text style={[styles.artisanChipSub, selectedArtisanId === art.id && styles.artisanChipSubSelected]}>
                    {art.location}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* 2. Photo Capture, Upload & Pillow Enhancement */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>2. Product Photo & Image Processing</Text>

          {activeImageUri ? (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: activeImageUri }} style={styles.previewImage} resizeMode="contain" />

              {enhanceResult && (
                <View style={styles.toggleRow}>
                  <TouchableOpacity
                    style={[styles.toggleBtn, previewMode === 'original' && styles.toggleBtnActive]}
                    onPress={() => setPreviewMode('original')}
                  >
                    <Text style={[styles.toggleBtnText, previewMode === 'original' && styles.toggleBtnTextActive]}>
                      Original
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.toggleBtn, previewMode === 'enhanced' && styles.toggleBtnActive]}
                    onPress={() => setPreviewMode('enhanced')}
                  >
                    <Text style={[styles.toggleBtnText, previewMode === 'enhanced' && styles.toggleBtnTextActive]}>
                      Enhanced (Pillow)
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.imageActionRow}>
                <TouchableOpacity style={styles.changePhotoBtn} onPress={handlePickImage}>
                  <Text style={styles.changePhotoBtnText}>📷 Change Photo</Text>
                </TouchableOpacity>

                {!uploadResult && (
                  <TouchableOpacity
                    style={styles.uploadBtn}
                    onPress={handleUploadImage}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.uploadBtnText}>⬆ Upload to Backend</Text>
                    )}
                  </TouchableOpacity>
                )}

                {uploadResult && !enhanceResult && (
                  <TouchableOpacity
                    style={styles.enhanceBtn}
                    onPress={handleEnhanceImage}
                    disabled={isEnhancing}
                  >
                    {isEnhancing ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.enhanceBtnText}>✨ Enhance Image (Pillow)</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>

              {enhanceResult && (
                <View style={styles.enhancementBadgeBox}>
                  <Text style={styles.enhancementBadgeTitle}>✅ Pillow Operations Applied:</Text>
                  <Text style={styles.enhancementBadgeText}>
                    {enhanceResult.operations_performed.join(' • ')}
                  </Text>
                  <Text style={styles.classicalNotice}>
                    * Classical image enhancement (orientation, scaling, sharpness/contrast). Not generative AI.
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <TouchableOpacity style={styles.imagePicker} onPress={handlePickImage} activeOpacity={0.7}>
              <Text style={styles.cameraIcon}>📷</Text>
              <Text style={styles.imagePickerText}>Select or Capture Craft Photo</Text>
              <Text style={styles.imagePickerSub}>Supports JPG, PNG, and WebP (up to 5 MB)</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 3. Basic Craft Information */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>3. Product Facts & Specifications</Text>

          <Text style={styles.label}>Handicraft Name / Rough Title *</Text>
          <TextInput
            style={[styles.input, Boolean(errors.name) && styles.inputError]}
            value={form.name}
            onChangeText={t => setForm({ ...form, name: t })}
            placeholder="e.g. Pure Banarasi Silk Dupatta"
            placeholderTextColor={Colors.textMuted}
          />
          {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

          <Text style={styles.label}>Craft Category *</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {CRAFT_CATEGORIES.filter(c => c !== 'All').map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.catOption, form.category === cat && styles.catOptionSelected]}
                onPress={() => setForm({ ...form, category: cat })}
              >
                <Text style={[styles.catText, form.category === cat && styles.catTextSelected]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Primary Material *</Text>
          <TextInput
            style={[styles.input, Boolean(errors.material) && styles.inputError]}
            value={form.material}
            onChangeText={t => setForm({ ...form, material: t })}
            placeholder="e.g. Mulberry Silk & Gold Zari"
            placeholderTextColor={Colors.textMuted}
          />
          {errors.material && <Text style={styles.errorText}>{errors.material}</Text>}

          <Text style={styles.label}>Dimensions / Size *</Text>
          <TextInput
            style={[styles.input, Boolean(errors.dimensions) && styles.inputError]}
            value={form.dimensions}
            onChangeText={t => setForm({ ...form, dimensions: t })}
            placeholder="e.g. 2.5m x 0.9m or 25x15x10 cm"
            placeholderTextColor={Colors.textMuted}
          />
          {errors.dimensions && <Text style={styles.errorText}>{errors.dimensions}</Text>}

          <Text style={styles.label}>Craft Cluster / Location *</Text>
          <TextInput
            style={[styles.input, Boolean(errors.location) && styles.inputError]}
            value={form.location}
            onChangeText={t => setForm({ ...form, location: t })}
            placeholder="e.g. Varanasi, Uttar Pradesh"
            placeholderTextColor={Colors.textMuted}
          />
          {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}

          {/* Smart Draft Button */}
          <MagneticButton
            style={styles.aiDraftBtn}
            onPress={handleGenerateDraft}
          >
            {isGeneratingDraft ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.aiDraftBtnText}>✨ Generate Catalog Draft (Title, Story, Tags)</Text>
            )}
          </MagneticButton>

          {draftMetadata && (
            <View style={styles.draftPill}>
              <Text style={styles.draftPillText}>
                {draftMetadata.isAi ? '⚡ Generated via AI' : '📋 Generated via Rules Engine'}:{' '}
                {draftMetadata.modelUsed}
              </Text>
            </View>
          )}
        </View>

        {/* 4. Description, Translation & Tags */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>4. Description, Story & Languages</Text>

          <Text style={styles.label}>Craft Story / Description *</Text>
          <TextInput
            style={[styles.textArea, Boolean(errors.description) && styles.inputError]}
            value={form.description}
            onChangeText={t => setForm({ ...form, description: t })}
            placeholder="Describe the motifs, tradition, weave or carving technique, and heritage of this item..."
            placeholderTextColor={Colors.textMuted}
            multiline
            numberOfLines={4}
          />
          {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}

          {/* Translation Action */}
          <Text style={styles.subLabel}>Translate description offline (auto-detects source · zero API keys):</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {DEMO_LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang.code}
                style={styles.langTranslateBtn}
                onPress={() => handleTranslateDescription(lang.code)}
                disabled={isTranslating}
              >
                <Text style={styles.langTranslateText}>→ {lang.label}</Text>
              </TouchableOpacity>
            ))}
            {originalDescriptionBackup && (
              <TouchableOpacity
                style={[styles.langTranslateBtn, { borderColor: Colors.terracotta, backgroundColor: '#FDF0EF' }]}
                onPress={() => {
                  setForm(prev => ({ ...prev, description: originalDescriptionBackup }));
                  setTranslationStatusMessage('Restored original description.');
                }}
              >
                <Text style={[styles.langTranslateText, { color: Colors.terracotta }]}>↺ Restore Original</Text>
              </TouchableOpacity>
            )}
          </View>

          {isTranslating && (
            <View style={styles.translatingRow}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.translatingText}>Translating...</Text>
            </View>
          )}

          {translationStatusMessage && (
            <Text style={styles.transStatusNotice}>{translationStatusMessage}</Text>
          )}

          <Text style={styles.label}>Tags (comma separated)</Text>
          <TextInput
            style={styles.input}
            value={form.tags}
            onChangeText={t => setForm({ ...form, tags: t })}
            placeholder="e.g. handwoven, festive, pure-silk, wedding"
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        {/* 5. Cost Breakdown & Transparent Price Suggestion */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>5. Transparent Cost & Pricing</Text>

          <View style={styles.costGrid}>
            <View style={styles.costCol}>
              <Text style={styles.label}>Raw Material (₹) *</Text>
              <TextInput
                style={[styles.input, Boolean(errors.material_cost) && styles.inputError]}
                value={form.material_cost}
                onChangeText={t => setForm({ ...form, material_cost: t })}
                placeholder="0.00"
                keyboardType="numeric"
                placeholderTextColor={Colors.textMuted}
              />
              {errors.material_cost && <Text style={styles.errorText}>{errors.material_cost}</Text>}
            </View>
            <View style={styles.costCol}>
              <Text style={styles.label}>Labour / Time (₹) *</Text>
              <TextInput
                style={[styles.input, Boolean(errors.labour_cost) && styles.inputError]}
                value={form.labour_cost}
                onChangeText={t => setForm({ ...form, labour_cost: t })}
                placeholder="0.00"
                keyboardType="numeric"
                placeholderTextColor={Colors.textMuted}
              />
              {errors.labour_cost && <Text style={styles.errorText}>{errors.labour_cost}</Text>}
            </View>
          </View>

          <View style={styles.costGrid}>
            <View style={styles.costCol}>
              <Text style={styles.label}>Packaging (₹)</Text>
              <TextInput
                style={styles.input}
                value={form.packaging_cost}
                onChangeText={t => setForm({ ...form, packaging_cost: t })}
                placeholder="0.00"
                keyboardType="numeric"
                placeholderTextColor={Colors.textMuted}
              />
            </View>
            <View style={styles.costCol}>
              <Text style={styles.label}>Artisan Margin (%)</Text>
              <TextInput
                style={styles.input}
                value={marginPercent}
                onChangeText={setMarginPercent}
                placeholder="35"
                keyboardType="numeric"
                placeholderTextColor={Colors.textMuted}
              />
            </View>
          </View>

          {/* Calculate Price Button */}
          <MagneticButton
            style={styles.priceCalcBtn}
            onPress={handleCalculatePrice}
          >
            {isCalculatingPrice ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.priceCalcBtnText}>⚡ Calculate Fair Suggested Price</Text>
            )}
          </MagneticButton>

          {/* Pricing Estimation Preview */}
          {priceDetails && (
            <View style={styles.pricingPreviewBox}>
              <Text style={styles.pricingPreviewLabel}>Calculated Fair Selling Price:</Text>
              <Text style={styles.pricingPreviewVal}>
                ₹{priceDetails.suggested_price.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.pricingExplanation}>{priceDetails.calculation_explanation}</Text>
              <Text style={styles.pricingPreviewNote}>* {priceDetails.disclaimer}</Text>
            </View>
          )}
        </View>

        {/* Review & Submit Actions */}
        <View style={styles.actionContainer}>
          <MagneticButton
            style={styles.submitButton}
            onPress={handleSubmit}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Publishing to Database...' : 'Review & Publish to Backend →'}
            </Text>
          </MagneticButton>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  aiHelperCard: {
    backgroundColor: '#FAF8FD',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECE7F6',
    marginBottom: 20,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 24px rgba(84, 38, 168, 0.05)',
        }
      : {
          elevation: 2,
        }),
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  pillBadgeDot: {
    color: Colors.violetElectric,
    fontSize: 10,
  },
  pillBadgeText: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.purpleDeep,
    letterSpacing: 0.8,
  },
  aiHelperTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.navyDark,
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  aiHelperBody: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECE7F6',
    marginBottom: 20,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 24px rgba(84, 38, 168, 0.05)',
        }
      : {
          elevation: 2,
        }),
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.navyDark,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EEFF',
    paddingBottom: 8,
  },
  artisanScroll: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  artisanChip: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  artisanChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  artisanChipName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  artisanChipSub: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  artisanChipTextSelected: {
    color: '#FFFFFF',
  },
  artisanChipSubSelected: {
    color: '#E0E7FF',
  },
  imagePreviewContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  previewImage: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    backgroundColor: '#000000',
  },
  toggleRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toggleBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  toggleBtnTextActive: {
    color: '#FFFFFF',
  },
  imageActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    width: '100%',
  },
  changePhotoBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  changePhotoBtnText: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  uploadBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  uploadBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  enhanceBtn: {
    flex: 1,
    backgroundColor: '#0F766E',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  enhanceBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  enhancementBadgeBox: {
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    width: '100%',
  },
  enhancementBadgeTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F766E',
    marginBottom: 2,
  },
  enhancementBadgeText: {
    fontSize: 11,
    color: '#115E59',
  },
  classicalNotice: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
    fontStyle: 'italic',
  },
  imagePicker: {
    backgroundColor: '#FAF5EF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2D9CF',
    borderStyle: 'dashed',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  imagePickerText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  imagePickerSub: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginTop: 10,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  subLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: '#FFF5F5',
  },
  errorText: {
    color: Colors.error,
    fontSize: 11,
    marginTop: 3,
  },
  textArea: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    fontSize: 14,
    color: Colors.textPrimary,
    height: 90,
    textAlignVertical: 'top',
  },
  categoryScroll: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  catOption: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catOptionSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  catText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  catTextSelected: {
    color: '#FFFFFF',
  },
  aiDraftBtn: {
    backgroundColor: Colors.purpleDeep,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #5426A8, #8054E8)',
          boxShadow: '0 4px 14px rgba(84, 38, 168, 0.25)',
        }
      : {}),
  },
  aiDraftBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  draftPill: {
    backgroundColor: '#F3EEFF',
    borderRadius: 8,
    padding: 8,
    marginTop: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E4F0',
  },
  draftPillText: {
    fontSize: 11,
    color: Colors.purpleDeep,
    fontWeight: '700',
  },
  langScroll: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  langTranslateBtn: {
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#E8E4F0',
  },
  langTranslateText: {
    fontSize: 11,
    color: Colors.purpleDeep,
    fontWeight: '700',
  },
  translatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 4,
  },
  translatingText: {
    fontSize: 12,
    color: Colors.purpleDeep,
  },
  transStatusNotice: {
    fontSize: 11,
    color: Colors.navyDark,
    marginVertical: 4,
  },
  costGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  costCol: {
    flex: 0.48,
  },
  priceCalcBtn: {
    backgroundColor: Colors.turquoise,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #0B846D, #39C6B0)',
          boxShadow: '0 4px 14px rgba(57, 198, 176, 0.3)',
        }
      : {}),
  },
  priceCalcBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  pricingPreviewBox: {
    backgroundColor: '#FFFDF9',
    borderRadius: 14,
    padding: 16,
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: '#FFE28A',
  },
  pricingPreviewLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.navyDark,
    textTransform: 'uppercase',
  },
  pricingPreviewVal: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.purpleDeep,
    marginTop: 4,
  },
  pricingExplanation: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 6,
    lineHeight: 16,
  },
  pricingPreviewNote: {
    fontSize: 10,
    color: Colors.coral,
    marginTop: 6,
    fontStyle: 'italic',
  },
  actionContainer: {
    marginTop: 10,
    marginBottom: 30,
  },
  submitButton: {
    backgroundColor: Colors.purpleDeep,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #5426A8 0%, #8054E8 50%, #FF7468 100%)',
          boxShadow: '0 8px 24px rgba(84, 38, 168, 0.35)',
        }
      : {
          elevation: 4,
        }),
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
