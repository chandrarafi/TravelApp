import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Download, FileText } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { Colors } from '../../constants/colors';
import { pemesananService } from '../../services/pemesananService';
import { Tiket } from '../../types/pemesanan';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Tiket'>;

export const TiketScreen = ({ navigation, route }: Props) => {
  const { id } = route.params;
  const [data, setData] = useState<Tiket | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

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

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Izin Penyimpanan',
            message: 'Aplikasi membutuhkan izin untuk menyimpan file',
            buttonNeutral: 'Tanya Nanti',
            buttonNegative: 'Batal',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        return false;
      }
    }
    return true;
  };

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);

      // Request permission for Android
      if (Platform.OS === 'android') {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert('Error', 'Izin penyimpanan diperlukan untuk download');
          setDownloading(false);
          return;
        }
      }

      const token = await AsyncStorage.getItem('token');
      const pdfUrl = pemesananService.getTiketPdfUrl(id);
      const fileName = `Tiket_${data?.tiket.kode_tiket || id}.pdf`;

      const { dirs } = ReactNativeBlobUtil.fs;
      const downloadDir =
        Platform.OS === 'ios' ? dirs.DocumentDir : dirs.DownloadDir;
      const filePath = `${downloadDir}/${fileName}`;

      const response = await ReactNativeBlobUtil.config({
        fileCache: true,
        path: filePath,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          title: fileName,
          description: 'Downloading tiket...',
          mime: 'application/pdf',
          mediaScannable: true,
        },
      }).fetch('GET', pdfUrl, {
        Authorization: `Bearer ${token}`,
        Accept: 'application/pdf',
      });

      if (Platform.OS === 'ios') {
        ReactNativeBlobUtil.ios.openDocument(response.path());
      } else {
        Alert.alert('Sukses', `Tiket berhasil didownload ke folder Download`);
      }
    } catch (error: any) {
      console.log('Download error:', error);
      Alert.alert('Error', 'Gagal download tiket PDF');
    } finally {
      setDownloading(false);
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
        <TouchableOpacity
          style={[
            styles.downloadBtn,
            downloading && styles.downloadBtnDisabled,
          ]}
          onPress={handleDownloadPdf}
          disabled={downloading}
        >
          <Download size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.receipt}>
          {/* Header Struk */}
          <View style={styles.receiptHeader}>
            <FileText size={32} color={Colors.primary} />
            <Text style={styles.companyName}>TRAVEL MOBIL</Text>
            <Text style={styles.companyTagline}>Perjalanan Nyaman & Aman</Text>
          </View>

          <View style={styles.dashedLine} />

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
              <Text style={styles.routeCity}>{data.perjalanan.kota_asal}</Text>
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
              Terima kasih telah menggunakan layanan kami
            </Text>
          </View>
        </View>

        {/* Download Button */}
        <TouchableOpacity
          style={[styles.pdfButton, downloading && styles.pdfButtonDisabled]}
          onPress={handleDownloadPdf}
          disabled={downloading}
        >
          <Download size={20} color={Colors.white} />
          <Text style={styles.pdfButtonText}>
            {downloading ? 'Downloading...' : 'Download Tiket PDF'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  downloadBtn: {
    padding: 8,
    backgroundColor: Colors.primaryDark,
    borderRadius: 8,
  },
  downloadBtnDisabled: {
    opacity: 0.5,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 50,
    color: Colors.textSecondary,
  },
  receipt: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  receiptHeader: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
    marginTop: 8,
  },
  companyTagline: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  dashedLine: {
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: Colors.border,
    marginVertical: 12,
  },
  ticketCodeSection: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  ticketLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  ticketCode: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 4,
    letterSpacing: 2,
  },
  statusBadge: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusConfirmed: {
    backgroundColor: Colors.success + '20',
  },
  statusCompleted: {
    backgroundColor: Colors.info + '20',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.success,
  },
  routeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  routeItem: {
    flex: 1,
    alignItems: 'center',
  },
  routeLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  routeCity: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 4,
    textAlign: 'center',
  },
  routeArrow: {
    paddingHorizontal: 16,
  },
  arrowText: {
    fontSize: 24,
    color: Colors.primary,
  },
  detailSection: {
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.text,
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  seatHighlight: {
    backgroundColor: Colors.primary + '10',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  seatLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  seatNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  seatPosition: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  paymentStatus: {
    alignItems: 'center',
    marginTop: 8,
  },
  paymentStatusText: {
    fontSize: 14,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  lunas: {
    backgroundColor: Colors.success + '20',
    color: Colors.success,
  },
  belumLunas: {
    backgroundColor: Colors.warning + '20',
    color: Colors.warning,
  },
  receiptFooter: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  footerText: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  pdfButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 16,
    gap: 8,
  },
  pdfButtonDisabled: {
    opacity: 0.6,
  },
  pdfButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
