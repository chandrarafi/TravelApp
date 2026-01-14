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
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Armchair,
  CreditCard,
  User,
  Users,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { pemesananService } from '../../services/pemesananService';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useAuth } from '../../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatePemesanan'>;

export const CreatePemesananScreen = ({ navigation, route }: Props) => {
  const { rute, bangku, tanggal } = route.params;
  const { user } = useAuth();

  const [pesanUntukOrangLain, setPesanUntukOrangLain] = useState(false);
  const [namaPenumpang, setNamaPenumpang] = useState('');
  const [noHp, setNoHp] = useState('');
  const [isDP, setIsDP] = useState(false);
  const [jumlahDp, setJumlahDp] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const harga = parseInt(rute.harga, 10);
  const minDp = Math.ceil(harga * 0.3);

  // Set data user jika pesan untuk diri sendiri
  useEffect(() => {
    if (!pesanUntukOrangLain && user) {
      setNamaPenumpang(user.name || '');
      setNoHp(user.phone || '');
    } else {
      setNamaPenumpang('');
      setNoHp('');
    }
  }, [pesanUntukOrangLain, user]);

  const formatPrice = (price: number) => {
    return 'Rp ' + price.toLocaleString('id-ID');
  };

  const formatDisplayDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!namaPenumpang) newErrors.namaPenumpang = 'Nama penumpang wajib diisi';
    if (!noHp) newErrors.noHp = 'Nomor HP wajib diisi';
    if (isDP) {
      if (!jumlahDp) newErrors.jumlahDp = 'Jumlah DP wajib diisi';
      else if (parseInt(jumlahDp, 10) < minDp) {
        newErrors.jumlahDp = `Minimal DP ${formatPrice(minDp)} (30%)`;
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = {
        rute_id: rute.id,
        bangku_id: bangku.id,
        tanggal_berangkat: tanggal,
        nama_penumpang: namaPenumpang,
        no_hp: noHp,
        jenis_pembayaran: isDP ? ('dp' as const) : ('lunas' as const),
        jumlah_dp: isDP ? parseInt(jumlahDp, 10) : undefined,
      };
      const result = await pemesananService.create(data);
      Alert.alert(
        'Sukses',
        'Pemesanan berhasil dibuat. Silakan upload bukti pembayaran.',
        [
          {
            text: 'OK',
            onPress: () =>
              navigation.navigate('PemesananDetail', { id: result.id }),
          },
        ],
      );
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Gagal membuat pemesanan',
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
        <Text style={styles.headerTitle}>Form Pemesanan</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Ringkasan Perjalanan</Text>
          <View style={styles.summaryRow}>
            <MapPin size={16} color={Colors.primary} />
            <Text style={styles.summaryText}>
              {rute.kota_asal} → {rute.kota_tujuan}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Calendar size={16} color={Colors.primary} />
            <Text style={styles.summaryText}>{formatDisplayDate(tanggal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Armchair size={16} color={Colors.primary} />
            <Text style={styles.summaryText}>
              Kursi {bangku.kode_bangku} ({bangku.posisi || '-'})
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Total Harga</Text>
            <Text style={styles.priceValue}>{formatPrice(harga)}</Text>
          </View>
        </View>

        {/* Pesan Untuk */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Pesan Untuk</Text>
          <View style={styles.optionContainer}>
            <TouchableOpacity
              style={[
                styles.optionBtn,
                !pesanUntukOrangLain && styles.optionBtnActive,
              ]}
              onPress={() => setPesanUntukOrangLain(false)}
            >
              <User
                size={20}
                color={!pesanUntukOrangLain ? Colors.white : Colors.primary}
              />
              <Text
                style={[
                  styles.optionText,
                  !pesanUntukOrangLain && styles.optionTextActive,
                ]}
              >
                Diri Sendiri
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.optionBtn,
                pesanUntukOrangLain && styles.optionBtnActive,
              ]}
              onPress={() => setPesanUntukOrangLain(true)}
            >
              <Users
                size={20}
                color={pesanUntukOrangLain ? Colors.white : Colors.primary}
              />
              <Text
                style={[
                  styles.optionText,
                  pesanUntukOrangLain && styles.optionTextActive,
                ]}
              >
                Orang Lain
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Form Data Penumpang */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Data Penumpang</Text>
          {!pesanUntukOrangLain && (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>Data diambil dari akun Anda</Text>
            </View>
          )}
          <Input
            label="Nama Penumpang"
            placeholder="Masukkan nama lengkap"
            value={namaPenumpang}
            onChangeText={setNamaPenumpang}
            error={errors.namaPenumpang}
            editable={pesanUntukOrangLain}
          />
          <Input
            label="Nomor HP"
            placeholder="Contoh: 081234567890"
            value={noHp}
            onChangeText={setNoHp}
            keyboardType="phone-pad"
            error={errors.noHp}
            editable={pesanUntukOrangLain}
          />

          <View style={styles.paymentSection}>
            <View style={styles.paymentHeader}>
              <CreditCard size={20} color={Colors.primaryDark} />
              <Text style={styles.paymentTitle}>Metode Pembayaran</Text>
            </View>
            <View style={styles.paymentOption}>
              <Text style={styles.paymentLabel}>Bayar DP (min 30%)</Text>
              <Switch
                value={isDP}
                onValueChange={setIsDP}
                trackColor={{ true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
            {isDP && (
              <Input
                label={`Jumlah DP (min ${formatPrice(minDp)})`}
                placeholder="Masukkan jumlah DP"
                value={jumlahDp}
                onChangeText={setJumlahDp}
                keyboardType="number-pad"
                error={errors.jumlahDp}
              />
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerPrice}>
          <Text style={styles.footerLabel}>Total Bayar</Text>
          <Text style={styles.footerValue}>
            {isDP && jumlahDp
              ? formatPrice(parseInt(jumlahDp, 10))
              : formatPrice(harga)}
          </Text>
        </View>
        <Button
          title="Buat Pemesanan"
          onPress={handleSubmit}
          loading={loading}
          style={{ flex: 1 }}
        />
      </View>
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
  content: { padding: 16 },
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  summaryText: { fontSize: 14, color: Colors.gray },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  priceLabel: { fontSize: 14, color: Colors.gray },
  priceValue: { fontSize: 20, fontWeight: '700', color: Colors.primary },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 16,
  },
  optionContainer: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  optionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  optionBtnActive: { backgroundColor: Colors.primary },
  optionText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  optionTextActive: { color: Colors.white },
  infoBox: {
    backgroundColor: Colors.secondary + '15',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  infoText: { fontSize: 13, color: Colors.secondary, textAlign: 'center' },
  paymentSection: { marginTop: 8 },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  paymentTitle: { fontSize: 15, fontWeight: '600', color: Colors.primaryDark },
  paymentOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  paymentLabel: { fontSize: 14, color: Colors.primaryDark },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: Colors.white,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  footerPrice: {},
  footerLabel: { fontSize: 12, color: Colors.gray },
  footerValue: { fontSize: 18, fontWeight: '700', color: Colors.primary },
});
