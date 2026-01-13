import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Camera } from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { Colors } from '../../constants/colors';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { mobilService } from '../../services/masterService';
import { STORAGE_URL } from '../../constants/api';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'MobilForm'>;

export const MobilFormScreen = ({ navigation, route }: Props) => {
  const editData = route.params?.mobil;
  const isEdit = !!editData;

  const [kode, setKode] = useState(editData?.kode || '');
  const [namaMobil, setNamaMobil] = useState(editData?.nama_mobil || '');
  const [nomorPlat, setNomorPlat] = useState(editData?.nomor_plat || '');
  const [merek, setMerek] = useState(editData?.merek || '');
  const [tipe, setTipe] = useState(editData?.tipe || '');
  const [kapasitas, setKapasitas] = useState(
    editData?.kapasitas?.toString() || '',
  );
  const [aktif, setAktif] = useState(editData?.aktif ?? true);
  const [foto, setFoto] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
    });
    if (result.assets?.[0]) {
      setFoto(result.assets[0]);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!kode) newErrors.kode = 'Kode wajib diisi';
    if (!namaMobil) newErrors.namaMobil = 'Nama mobil wajib diisi';
    if (!nomorPlat) newErrors.nomorPlat = 'Nomor plat wajib diisi';
    if (!merek) newErrors.merek = 'Merek wajib diisi';
    if (!kapasitas) newErrors.kapasitas = 'Kapasitas wajib diisi';
    if (!isEdit && !foto) newErrors.foto = 'Foto wajib diupload';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = {
        kode,
        nama_mobil: namaMobil,
        nomor_plat: nomorPlat,
        merek,
        tipe,
        kapasitas: parseInt(kapasitas, 10),
        foto,
        aktif,
      };
      if (isEdit) {
        await mobilService.update(editData.id, data);
        Alert.alert('Sukses', 'Mobil berhasil diupdate');
      } else {
        await mobilService.create(data);
        Alert.alert('Sukses', 'Mobil berhasil ditambahkan');
      }
      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Gagal menyimpan data',
      );
    } finally {
      setLoading(false);
    }
  };

  const imageUri =
    foto?.uri || (editData?.foto ? `${STORAGE_URL}/${editData.foto}` : null);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEdit ? 'Edit Mobil' : 'Tambah Mobil'}
        </Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.imageContainer} onPress={pickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Camera size={32} color={Colors.gray} />
              <Text style={styles.imagePlaceholderText}>Upload Foto</Text>
            </View>
          )}
        </TouchableOpacity>
        {errors.foto && <Text style={styles.errorText}>{errors.foto}</Text>}

        <View style={styles.form}>
          <Input
            label="Kode"
            placeholder="Contoh: AVZ-001"
            value={kode}
            onChangeText={setKode}
            error={errors.kode}
          />
          <Input
            label="Nama Mobil"
            placeholder="Contoh: Avanza Veloz"
            value={namaMobil}
            onChangeText={setNamaMobil}
            error={errors.namaMobil}
          />
          <Input
            label="Nomor Plat"
            placeholder="Contoh: BA 1234 AB"
            value={nomorPlat}
            onChangeText={setNomorPlat}
            autoCapitalize="characters"
            error={errors.nomorPlat}
          />
          <Input
            label="Merek"
            placeholder="Contoh: Toyota"
            value={merek}
            onChangeText={setMerek}
            error={errors.merek}
          />
          <Input
            label="Tipe (Opsional)"
            placeholder="Contoh: MPV"
            value={tipe}
            onChangeText={setTipe}
          />
          <Input
            label="Kapasitas"
            placeholder="Jumlah kursi"
            value={kapasitas}
            onChangeText={setKapasitas}
            keyboardType="number-pad"
            error={errors.kapasitas}
          />

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Status Aktif</Text>
            <Switch
              value={aktif}
              onValueChange={setAktif}
              trackColor={{ true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>

          <Button
            title={isEdit ? 'Update' : 'Simpan'}
            onPress={handleSubmit}
            loading={loading}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.white },
  content: { padding: 20 },
  imageContainer: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 8,
  },
  image: { width: '100%', height: '100%' },
  imagePlaceholder: {
    flex: 1,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: 16,
  },
  imagePlaceholderText: { fontSize: 14, color: Colors.gray, marginTop: 8 },
  errorText: { color: Colors.error, fontSize: 12, marginBottom: 8 },
  form: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 8,
  },
  switchLabel: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark },
});
