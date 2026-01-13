import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Download, Share2 } from 'lucide-react-native';
import ViewShot from 'react-native-view-shot';
import Share from 'react-native-share';
import { Colors } from '../../constants/colors';
import { pemesananService } from '../../services/pemesananService';
import { Tiket } from '../../types/pemesanan';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Tiket'>;

export const TiketScreen = ({ navigation, route }: Props) => {
  const { id } = route.params;
  const [data, setData] = useState<Tiket | null>(null);
  const [loading, setLoading] = useState(true);
  const viewShotRef = useRef<ViewShot>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const result = await pemesananService.getTiket(id);
      setData(result);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Gagal memuat tiket',
      );
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      const uri = await viewShotRef.current?.capture?.();
      if (uri) {
        await Share.open({
          url: Platform.OS === 'android' ? `file://${uri}` : uri,
          type: 'image/png',
          title: 'Tiket Perjalanan',
          message: `Tiket ${data?.tiket.kode_tiket}`,
        });
      }
    } catch (error: any) {
      if (error.message !== 'User did not share') {
        Alert.alert('Error', 'Gagal membagikan tiket');
      }
    }
  };

  const handleDownload = async () => {
    try {
      const uri = await viewShotRef.current?.capture?.();
      if (uri) {
        await Share.open({
          url: Platform.OS === 'android' ? `file://${uri}` : uri,
          type: 'image/png',
          title: 'Simpan Tiket',
          saveToFiles: true,
        });
        Alert.alert('Sukses', 'Tiket berhasil disimpan');
      }
    } catch (error: any) {
      if (error.message !== 'User did not share') {
        Alert.alert('Error', 'Gagal menyimpan tiket');
      }
    }
  };

  const formatPrice = (price: string | number) =>
    'Rp ' + parseInt(String(price), 10).toLocaleString('id-ID');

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
        <Text style={styles.loadingText}>Memuat tiket...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>E-Tiket</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleDownload}>
            <Download size={20} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
            <Share2 size={20} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1 }}>
          <View style={styles.receipt}>
            {/* Header Struk */}
            <View style={styles.receiptHeader}>
              <Text style={styles.companyName}>TRAVEL MOBIL</Text>
              <Text style={styles.companyTagline}>
                Perjalanan Nyaman & Aman
              </Text>
              <View style={styles.dashedLine} />
            </View>

            {/* Kode Tiket */}
            <View style={styles.ticketCodeSection}>
              <Text style={styles.ticketLabel}>KODE TIKET</Text>
              <Text style={styles.ticketCode}>{data.tiket.kode_tiket}</Text>
              <View
                style={[
                  styles.statusBadge,
                  data.tiket.status === 'confirmed'
                    ? styles.statusConfirmed
                    : styles.statusCompleted,
                ]}
              >
                <Text style={styles.statusText}>
                  {data.tiket.status === 'confirmed' ? 'AKTIF' : 'SELESAI'}
                </Text>
              </View>
            </View>

            <View style={styles.dashedLine} />

            {/* Rute */}
            <View style={styles.routeSection}>
              <View style={styles.routeItem}>
                <Text style={styles.routeLabel}>DARI</Text>
                <Text style={styles.routeCity}>
                  {data.perjalanan.kota_asal}
                </Text>
              </View>
              <View style={styles.routeArrow}>
                <Text style={styles.arrowText}>→</Text>
              </View>
              <View style={styles.routeItem}>
                <Text style={styles.routeLabel}>TUJUAN</Text>
                <Text style={styles.routeCity}>
                  {data.perjalanan.kota_tujuan}
                </Text>
              </View>
            </View>

            <View style={styles.dashedLine} />

            {/* Detail Perjalanan */}
            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle}>DETAIL PERJALANAN</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Tanggal</Text>
                <Text style={styles.detailValue}>
                  {formatDate(data.perjalanan.tanggal_berangkat)}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Jam Berangkat</Text>
                <Text style={styles.detailValue}>
                  {data.perjalanan.jam_berangkat.slice(0, 5)} WIB
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Estimasi</Text>
                <Text style={styles.detailValue}>
                  {data.perjalanan.estimasi_jam} Jam
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Kode Rute</Text>
                <Text style={styles.detailValue}>
                  {data.perjalanan.kode_rute}
                </Text>
              </View>
            </View>

            <View style={styles.dashedLine} />

            {/* Mobil & Kursi */}
            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle}>MOBIL & KURSI</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Mobil</Text>
                <Text style={styles.detailValue}>{data.mobil.nama_mobil}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Plat Nomor</Text>
                <Text style={styles.detailValue}>{data.mobil.nomor_plat}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Merek</Text>
                <Text style={styles.detailValue}>{data.mobil.merek}</Text>
              </View>
              <View style={styles.seatHighlight}>
                <Text style={styles.seatLabel}>KURSI</Text>
                <Text style={styles.seatNumber}>{data.bangku.kode_bangku}</Text>
                <Text style={styles.seatPosition}>{data.bangku.posisi}</Text>
              </View>
            </View>

            <View style={styles.dashedLine} />

            {/* Penumpang */}
            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle}>DATA PENUMPANG</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Nama</Text>
                <Text style={styles.detailValue}>{data.penumpang.nama}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>No. HP</Text>
                <Text style={styles.detailValue}>{data.penumpang.no_hp}</Text>
              </View>
            </View>

            <View style={styles.dashedLine} />

            {/* Pembayaran */}
            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle}>PEMBAYARAN</Text>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Harga Tiket</Text>
                <Text style={styles.detailValue}>
                  {formatPrice(data.pembayaran.harga_total)}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Jenis Bayar</Text>
                <Text style={styles.detailValue}>
                  {data.pembayaran.jenis_pembayaran === 'dp' ? 'DP' : 'LUNAS'}
                </Text>
              </View>
              {data.pembayaran.jenis_pembayaran === 'dp' &&
                data.pembayaran.jumlah_dp && (
                  <>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Jumlah DP</Text>
                      <Text style={styles.detailValue}>
                        {formatPrice(data.pembayaran.jumlah_dp)}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Sisa Bayar</Text>
                      <Text style={[styles.detailValue, styles.sisaBayar]}>
                        {formatPrice(data.pembayaran.sisa_pembayaran || 0)}
                      </Text>
                    </View>
                  </>
                )}
              <View style={styles.paymentStatus}>
                <Text
                  style={[
                    styles.paymentStatusText,
                    data.pembayaran.status_lunas === 'LUNAS'
                      ? styles.lunas
                      : styles.belumLunas,
                  ]}
                >
                  {data.pembayaran.status_lunas}
                </Text>
              </View>
            </View>

            <View style={styles.dashedLine} />

            {/* Footer */}
            <View style={styles.receiptFooter}>
              <Text style={styles.footerText}>
                Terima kasih telah menggunakan
              </Text>
              <Text style={styles.footerText}>layanan kami</Text>
              <Text style={styles.footerDate}>
                Dicetak: {new Date().toLocaleDateString('id-ID')}{' '}
                {new Date().toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          </View>
        </ViewShot>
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
  headerActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { padding: 16 },
  loadingText: { textAlign: 'center', marginTop: 40, color: Colors.gray },
  receipt: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingVertical: 24,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  receiptHeader: { alignItems: 'center', marginBottom: 16 },
  companyName: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primaryDark,
    letterSpacing: 2,
  },
  companyTagline: { fontSize: 12, color: Colors.gray, marginTop: 4 },
  dashedLine: {
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: Colors.border,
    marginVertical: 16,
  },
  ticketCodeSection: { alignItems: 'center', paddingVertical: 8 },
  ticketLabel: { fontSize: 11, color: Colors.gray, letterSpacing: 1 },
  ticketCode: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primaryDark,
    letterSpacing: 2,
    marginVertical: 8,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 4,
  },
  statusConfirmed: { backgroundColor: Colors.success },
  statusCompleted: { backgroundColor: Colors.secondary },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 1,
  },
  routeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  routeItem: { flex: 1, alignItems: 'center' },
  routeLabel: { fontSize: 10, color: Colors.gray, letterSpacing: 1 },
  routeCity: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginTop: 4,
  },
  routeArrow: { paddingHorizontal: 16 },
  arrowText: { fontSize: 24, color: Colors.gray },
  detailSection: { paddingVertical: 8 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 1,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  detailLabel: { fontSize: 13, color: Colors.gray },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  seatHighlight: {
    backgroundColor: Colors.primary + '10',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  seatLabel: { fontSize: 10, color: Colors.gray, letterSpacing: 1 },
  seatNumber: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.primary,
    marginVertical: 4,
  },
  seatPosition: {
    fontSize: 12,
    color: Colors.gray,
    textTransform: 'capitalize',
  },
  sisaBayar: { color: Colors.error },
  paymentStatus: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: Colors.lightGray,
  },
  paymentStatusText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
  },
  lunas: { color: Colors.success },
  belumLunas: { color: Colors.error },
  receiptFooter: { alignItems: 'center', paddingTop: 8 },
  footerText: { fontSize: 12, color: Colors.gray },
  footerDate: { fontSize: 10, color: Colors.gray, marginTop: 8 },
});
