import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Armchair,
  User,
  Phone,
  Upload,
  X,
  Ticket,
} from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { Colors } from '../../constants/colors';
import { Button } from '../../components/Button';
import { pemesananService } from '../../services/pemesananService';
import { Pemesanan, PemesananStatus } from '../../types/pemesanan';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { STORAGE_URL } from '../../constants/api';

type Props = NativeStackScreenProps<RootStackParamList, 'PemesananDetail'>;

const statusColors: Record<PemesananStatus, { bg: string; text: string }> = {
  pending: { bg: '#FEF3C7', text: '#D97706' },
  paid: { bg: '#DBEAFE', text: '#2563EB' },
  confirmed: { bg: '#D1FAE5', text: '#059669' },
  cancelled: { bg: '#FEE2E2', text: '#DC2626' },
  completed: { bg: '#E0E7FF', text: '#4F46E5' },
};

const statusLabels: Record<PemesananStatus, string> = {
  pending: 'Menunggu Pembayaran',
  paid: 'Menunggu Konfirmasi',
  confirmed: 'Dikonfirmasi',
  cancelled: 'Dibatalkan',
  completed: 'Selesai',
};

export const PemesananDetailScreen = ({ navigation, route }: Props) => {
  const { id } = route.params;
  const [data, setData] = useState<Pemesanan | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const result = await pemesananService.getById(id);
      setData(result);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Gagal memuat data',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUploadBukti = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
    });
    if (!result.assets?.[0]) return;

    setUploading(true);
    try {
      await pemesananService.uploadBukti(id, result.assets[0]);
      Alert.alert('Sukses', 'Bukti pembayaran berhasil diupload');
      fetchData();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Gagal upload bukti',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Batalkan Pemesanan',
      'Yakin ingin membatalkan pemesanan ini?',
      [
        { text: 'Tidak', style: 'cancel' },
        {
          text: 'Ya, Batalkan',
          style: 'destructive',
          onPress: async () => {
            try {
              await pemesananService.cancel(id);
              Alert.alert('Sukses', 'Pemesanan berhasil dibatalkan');
              fetchData();
            } catch (error: any) {
              Alert.alert(
                'Error',
                error.response?.data?.message || 'Gagal membatalkan',
              );
            }
          },
        },
      ],
    );
  };

  const formatPrice = (price: string) => {
    return 'Rp ' + parseInt(price, 10).toLocaleString('id-ID');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading || !data) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Memuat...</Text>
      </SafeAreaView>
    );
  }

  const statusStyle = statusColors[data.status];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Pemesanan</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Status Card */}
        <View style={styles.statusCard}>
          <Text style={styles.kode}>{data.kode_pemesanan}</Text>
          <View
            style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}
          >
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {statusLabels[data.status]}
            </Text>
          </View>
        </View>

        {/* Perjalanan */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Detail Perjalanan</Text>
          {data.rute && (
            <>
              <View style={styles.infoRow}>
                <MapPin size={18} color={Colors.primary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Rute</Text>
                  <Text style={styles.infoValue}>
                    {data.rute.kota_asal} → {data.rute.kota_tujuan}
                  </Text>
                </View>
              </View>
            </>
          )}
          <View style={styles.infoRow}>
            <Calendar size={18} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Tanggal Berangkat</Text>
              <Text style={styles.infoValue}>
                {formatDate(data.tanggal_berangkat)}
              </Text>
            </View>
          </View>
          {data.bangku && (
            <View style={styles.infoRow}>
              <Armchair size={18} color={Colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Kursi</Text>
                <Text style={styles.infoValue}>
                  {data.bangku.kode_bangku} ({data.bangku.posisi || '-'})
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Penumpang */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Data Penumpang</Text>
          <View style={styles.infoRow}>
            <User size={18} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Nama</Text>
              <Text style={styles.infoValue}>{data.nama_penumpang}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Phone size={18} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>No. HP</Text>
              <Text style={styles.infoValue}>{data.no_hp}</Text>
            </View>
          </View>
        </View>

        {/* Pembayaran */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pembayaran</Text>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Total Harga</Text>
            <Text style={styles.paymentValue}>
              {formatPrice(data.harga_total)}
            </Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Jenis Pembayaran</Text>
            <Text style={styles.paymentValue}>
              {data.jenis_pembayaran === 'dp' ? 'DP' : 'Lunas'}
            </Text>
          </View>
          {data.jenis_pembayaran === 'dp' && data.jumlah_dp && (
            <>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Jumlah DP</Text>
                <Text style={styles.paymentValue}>
                  {formatPrice(data.jumlah_dp)}
                </Text>
              </View>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Sisa Pembayaran</Text>
                <Text style={[styles.paymentValue, { color: Colors.error }]}>
                  {formatPrice(data.sisa_pembayaran?.toString() || '0')}
                </Text>
              </View>
            </>
          )}

          {data.bukti_pembayaran && (
            <View style={styles.buktiContainer}>
              <Text style={styles.buktiLabel}>Bukti Pembayaran</Text>
              <Image
                source={{ uri: `${STORAGE_URL}/${data.bukti_pembayaran}` }}
                style={styles.buktiImage}
                resizeMode="cover"
              />
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {data.status === 'pending' && (
            <>
              <Button
                title="Upload Bukti Pembayaran"
                onPress={handleUploadBukti}
                loading={uploading}
              />
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                <X size={18} color={Colors.error} />
                <Text style={styles.cancelText}>Batalkan Pemesanan</Text>
              </TouchableOpacity>
            </>
          )}
          {data.status === 'paid' && (
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
              <X size={18} color={Colors.error} />
              <Text style={styles.cancelText}>Batalkan Pemesanan</Text>
            </TouchableOpacity>
          )}
          {(data.status === 'confirmed' || data.status === 'completed') && (
            <Button
              title="Lihat Tiket"
              onPress={() => navigation.navigate('Tiket', { id: data.id })}
            />
          )}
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
  content: { padding: 16 },
  loadingText: { textAlign: 'center', marginTop: 40, color: Colors.gray },
  statusCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kode: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 16,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  infoContent: { marginLeft: 12, flex: 1 },
  infoLabel: { fontSize: 12, color: Colors.gray },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginTop: 2,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  paymentLabel: { fontSize: 14, color: Colors.gray },
  paymentValue: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark },
  buktiContainer: { marginTop: 16 },
  buktiLabel: { fontSize: 12, color: Colors.gray, marginBottom: 8 },
  buktiImage: { width: '100%', height: 200, borderRadius: 12 },
  actions: { marginTop: 8, gap: 12 },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.error + '40',
  },
  cancelText: { fontSize: 15, fontWeight: '600', color: Colors.error },
});
