import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, ChevronDown } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { ruteService, mobilService } from '../../services/masterService';
import { Mobil } from '../../types/master';
import { Picker } from '@react-native-picker/picker';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'RuteForm'>;

export const RuteFormScreen = ({ navigation, route }: Props) => {
  const editData = route.params?.rute;
  const isEdit = !!editData;

  const [kode, setKode] = useState(editData?.kode || '');
  const [kotaAsal, setKotaAsal] = useState(editData?.kota_asal || '');
  const [kotaTujuan, setKotaTujuan] = useState(editData?.kota_tujuan || '');
  const [jamBerangkat, setJamBerangkat] = useState(
    editData?.jam_berangkat?.slice(0, 5) || '',
  );
  const [mobilId, setMobilId] = useState<number | null>(
    editData?.mobil_id || null,
  );
  const [jarakKm, setJarakKm] = useState(editData?.jarak_km?.toString() || '');
  const [estimasiJam, setEstimasiJam] = useState(
    editData?.estimasi_jam?.toString() || '',
  );
  const [harga, setHarga] = useState(editData?.harga?.replace('.00', '') || '');
  const [aktif, setAktif] = useState(editData?.aktif ?? true);
  const [loading, setLoading] = useState(false);
  const [mobilList, setMobilList] = useState<Mobil[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchMobil();
  }, []);

  const fetchMobil = async () => {
    try {
      const result = await mobilService.getAll();
      setMobilList(result.filter(m => m.aktif));
    } catch (error) {
      console.log('Error fetching mobil:', error);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!kode) newErrors.kode = 'Kode wajib diisi';
    if (!kotaAsal) newErrors.kotaAsal = 'Kota asal wajib diisi';
    if (!kotaTujuan) newErrors.kotaTujuan = 'Kota tujuan wajib diisi';
    if (!jamBerangkat) newErrors.jamBerangkat = 'Jam berangkat wajib diisi';
    if (!mobilId) newErrors.mobilId = 'Mobil wajib dipilih';
    if (!harga) newErrors.harga = 'Harga wajib diisi';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = {
        kode,
        kota_asal: kotaAsal,
        kota_tujuan: kotaTujuan,
        jam_berangkat: jamBerangkat,
        mobil_id: mobilId!,
        jarak_km: jarakKm ? parseInt(jarakKm, 10) : undefined,
        estimasi_jam: estimasiJam ? parseInt(estimasiJam, 10) : undefined,
        harga,
        aktif,
      };
      if (isEdit) {
        await ruteService.update(editData.id, data);
        Alert.alert('Sukses', 'Rute berhasil diupdate');
      } else {
        await ruteService.create(data);
        Alert.alert('Sukses', 'Rute berhasil ditambahkan');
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
          {isEdit ? 'Edit Rute' : 'Tambah Rute'}
        </Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          <Input
            label="Kode Rute"
            placeholder="Contoh: PDG-PKU-08"
            value={kode}
            onChangeText={setKode}
            autoCapitalize="characters"
            error={errors.kode}
          />
          <Input
            label="Kota Asal"
            placeholder="Contoh: Padang"
            value={kotaAsal}
            onChangeText={setKotaAsal}
            error={errors.kotaAsal}
          />
          <Input
            label="Kota Tujuan"
            placeholder="Contoh: Pekanbaru"
            value={kotaTujuan}
            onChangeText={setKotaTujuan}
            error={errors.kotaTujuan}
          />
          <Input
            label="Jam Berangkat"
            placeholder="Contoh: 08:00"
            value={jamBerangkat}
            onChangeText={setJamBerangkat}
            error={errors.jamBerangkat}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.pickerLabel}>Mobil</Text>
            <View
              style={[
                styles.pickerWrapper,
                errors.mobilId && styles.pickerError,
              ]}
            >
              <Picker
                selectedValue={mobilId}
                onValueChange={val => setMobilId(val)}
                style={styles.picker}
              >
                <Picker.Item label="Pilih Mobil" value={null} />
                {mobilList.map(m => (
                  <Picker.Item
                    key={m.id}
                    label={`${m.nama_mobil} (${m.nomor_plat})`}
                    value={m.id}
                  />
                ))}
              </Picker>
              <ChevronDown
                size={20}
                color={Colors.gray}
                style={styles.pickerIcon}
              />
            </View>
            {errors.mobilId && (
              <Text style={styles.errorText}>{errors.mobilId}</Text>
            )}
          </View>

          <Input
            label="Jarak (km)"
            placeholder="Opsional"
            value={jarakKm}
            onChangeText={setJarakKm}
            keyboardType="number-pad"
          />
          <Input
            label="Estimasi Waktu (jam)"
            placeholder="Opsional"
            value={estimasiJam}
            onChangeText={setEstimasiJam}
            keyboardType="number-pad"
          />
          <Input
            label="Harga"
            placeholder="Contoh: 150000"
            value={harga}
            onChangeText={setHarga}
            keyboardType="number-pad"
            error={errors.harga}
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
  pickerContainer: { marginBottom: 16 },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginBottom: 8,
  },
  pickerWrapper: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    position: 'relative',
  },
  pickerError: { borderColor: Colors.error },
  picker: { height: 52 },
  pickerIcon: { position: 'absolute', right: 16, top: 16 },
  errorText: { color: Colors.error, fontSize: 12, marginTop: 4 },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 8,
  },
  switchLabel: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark },
});
