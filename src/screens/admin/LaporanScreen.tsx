import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  TrendingUp,
  Calendar,
  DollarSign,
  FileText,
  Route,
  Download,
  Filter,
  X,
} from 'lucide-react-native';
import DatePicker from 'react-native-date-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { Colors } from '../../constants/colors';
import { API_BASE_URL } from '../../constants/api';
import { laporanService } from '../../services/pemesananService';
import {
  LaporanPemesanan,
  LaporanBulanan,
  LaporanPerRute,
} from '../../types/laporan';

type Props = { navigation: NativeStackNavigationProp<any> };

export const LaporanScreen = ({ navigation }: Props) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'bulanan' | 'rute'>(
    'summary',
  );
  const [summaryData, setSummaryData] = useState<LaporanPemesanan | null>(null);
  const [bulananData, setBulananData] = useState<LaporanBulanan | null>(null);
  const [ruteData, setRuteData] = useState<LaporanPerRute[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Filter states
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [tanggalAwal, setTanggalAwal] = useState<Date | null>(null);
  const [tanggalAkhir, setTanggalAkhir] = useState<Date | null>(null);
  const [showDatePickerAwal, setShowDatePickerAwal] = useState(false);
  const [showDatePickerAkhir, setShowDatePickerAkhir] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const formatDateParam = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'summary') {
        const params: any = {};
        if (tanggalAwal) params.tanggal_awal = formatDateParam(tanggalAwal);
        if (tanggalAkhir) params.tanggal_akhir = formatDateParam(tanggalAkhir);
        const result = await laporanService.getPemesanan(params);
        setSummaryData(result);
      } else if (activeTab === 'bulanan') {
        const result = await laporanService.getBulanan(selectedYear);
        setBulananData(result);
      } else {
        const params: any = {};
        if (tanggalAwal) params.tanggal_awal = formatDateParam(tanggalAwal);
        if (tanggalAkhir) params.tanggal_akhir = formatDateParam(tanggalAkhir);
        const result = await laporanService.getPerRute(params);
        setRuteData(result);
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Gagal memuat data',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilter = () => {
    setShowFilterModal(false);
    fetchData();
  };

  const resetFilter = () => {
    setTanggalAwal(null);
    setTanggalAkhir(null);
    setSelectedYear(new Date().getFullYear());
    setShowFilterModal(false);
    setTimeout(() => fetchData(), 100);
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

      if (Platform.OS === 'android') {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert('Error', 'Izin penyimpanan diperlukan untuk download');
          setDownloading(false);
          return;
        }
      }

      const token = await AsyncStorage.getItem('token');
      let pdfUrl = '';
      let fileName = '';
      const timestamp = new Date().getTime();

      if (activeTab === 'summary') {
        let queryParams = '';
        if (tanggalAwal)
          queryParams += `tanggal_awal=${formatDateParam(tanggalAwal)}&`;
        if (tanggalAkhir)
          queryParams += `tanggal_akhir=${formatDateParam(tanggalAkhir)}&`;
        pdfUrl = `${API_BASE_URL}/laporan/pemesanan/pdf?${queryParams}`;
        fileName = `Laporan_Pemesanan_${timestamp}.pdf`;
      } else if (activeTab === 'bulanan') {
        pdfUrl = `${API_BASE_URL}/laporan/pemesanan-bulanan/pdf?tahun=${selectedYear}`;
        fileName = `Laporan_Bulanan_${selectedYear}_${timestamp}.pdf`;
      } else {
        let queryParams = '';
        if (tanggalAwal)
          queryParams += `tanggal_awal=${formatDateParam(tanggalAwal)}&`;
        if (tanggalAkhir)
          queryParams += `tanggal_akhir=${formatDateParam(tanggalAkhir)}&`;
        pdfUrl = `${API_BASE_URL}/laporan/per-rute/pdf?${queryParams}`;
        fileName = `Laporan_PerRute_${timestamp}.pdf`;
      }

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
          description: 'Downloading laporan...',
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
        Alert.alert('Sukses', `Laporan berhasil didownload ke folder Download`);
      }
    } catch (error: any) {
      console.log('Download error:', error);
      Alert.alert('Error', 'Gagal download laporan PDF');
    } finally {
      setDownloading(false);
    }
  };

  const formatPrice = (price: number) => 'Rp ' + price.toLocaleString('id-ID');

  const formatDisplayDate = (date: Date | null) => {
    if (!date) return 'Pilih Tanggal';
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const hasActiveFilter = tanggalAwal || tanggalAkhir;

  const renderFilterModal = () => (
    <Modal visible={showFilterModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter Laporan</Text>
            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
              <X size={24} color={Colors.gray} />
            </TouchableOpacity>
          </View>

          {activeTab === 'bulanan' ? (
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Tahun</Text>
              <View style={styles.yearSelector}>
                {[2024, 2025, 2026, 2027].map(year => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.yearBtn,
                      selectedYear === year && styles.yearBtnActive,
                    ]}
                    onPress={() => setSelectedYear(year)}
                  >
                    <Text
                      style={[
                        styles.yearBtnText,
                        selectedYear === year && styles.yearBtnTextActive,
                      ]}
                    >
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            <>
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Tanggal Awal</Text>
                <TouchableOpacity
                  style={styles.dateInput}
                  onPress={() => setShowDatePickerAwal(true)}
                >
                  <Calendar size={18} color={Colors.gray} />
                  <Text style={styles.dateInputText}>
                    {formatDisplayDate(tanggalAwal)}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Tanggal Akhir</Text>
                <TouchableOpacity
                  style={styles.dateInput}
                  onPress={() => setShowDatePickerAkhir(true)}
                >
                  <Calendar size={18} color={Colors.gray} />
                  <Text style={styles.dateInputText}>
                    {formatDisplayDate(tanggalAkhir)}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.resetBtn} onPress={resetFilter}>
              <Text style={styles.resetBtnText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyBtn} onPress={applyFilter}>
              <Text style={styles.applyBtnText}>Terapkan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <DatePicker
        modal
        open={showDatePickerAwal}
        date={tanggalAwal || new Date()}
        mode="date"
        title="Pilih Tanggal Awal"
        confirmText="Pilih"
        cancelText="Batal"
        onConfirm={(date: Date) => {
          setShowDatePickerAwal(false);
          setTanggalAwal(date);
        }}
        onCancel={() => setShowDatePickerAwal(false)}
      />

      <DatePicker
        modal
        open={showDatePickerAkhir}
        date={tanggalAkhir || new Date()}
        mode="date"
        title="Pilih Tanggal Akhir"
        confirmText="Pilih"
        cancelText="Batal"
        onConfirm={(date: Date) => {
          setShowDatePickerAkhir(false);
          setTanggalAkhir(date);
        }}
        onCancel={() => setShowDatePickerAkhir(false)}
      />
    </Modal>
  );

  const renderSummary = () => {
    if (!summaryData) return null;
    const { summary } = summaryData;

    return (
      <View>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: Colors.primary }]}>
            <FileText size={24} color={Colors.white} />
            <Text style={styles.statValue}>{summary.total_pemesanan}</Text>
            <Text style={styles.statLabel}>Total Pesanan</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.success }]}>
            <DollarSign size={24} color={Colors.white} />
            <Text style={styles.statValue}>
              {formatPrice(summary.total_pendapatan)}
            </Text>
            <Text style={styles.statLabel}>Pendapatan</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Status Pemesanan</Text>
          <View style={styles.statusGrid}>
            {Object.entries(summary.by_status).map(([status, count]) => (
              <View key={status} style={styles.statusItem}>
                <Text style={styles.statusCount}>{count}</Text>
                <Text style={styles.statusLabel}>{status}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Jenis Pembayaran</Text>
          <View style={styles.paymentGrid}>
            <View style={styles.paymentItem}>
              <Text style={styles.paymentCount}>
                {summary.by_jenis_pembayaran.dp}
              </Text>
              <Text style={styles.paymentLabel}>DP</Text>
            </View>
            <View style={styles.paymentItem}>
              <Text style={styles.paymentCount}>
                {summary.by_jenis_pembayaran.lunas}
              </Text>
              <Text style={styles.paymentLabel}>Lunas</Text>
            </View>
          </View>
          <View style={styles.dpInfo}>
            <Text style={styles.dpLabel}>Total DP Terkumpul</Text>
            <Text style={styles.dpValue}>{formatPrice(summary.total_dp)}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderBulanan = () => {
    if (!bulananData) return null;

    return (
      <View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Ringkasan Tahun {bulananData.tahun}
          </Text>
          <View style={styles.yearSummary}>
            <View style={styles.yearItem}>
              <Text style={styles.yearValue}>
                {bulananData.total_tahun.total_pemesanan}
              </Text>
              <Text style={styles.yearLabel}>Total Pesanan</Text>
            </View>
            <View style={styles.yearItem}>
              <Text style={styles.yearValue}>
                {formatPrice(bulananData.total_tahun.total_pendapatan)}
              </Text>
              <Text style={styles.yearLabel}>Total Pendapatan</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Per Bulan</Text>
          {bulananData.per_bulan.map(item => (
            <View key={item.bulan} style={styles.monthItem}>
              <View style={styles.monthInfo}>
                <Text style={styles.monthName}>{item.nama_bulan}</Text>
                <Text style={styles.monthCount}>
                  {item.total_pemesanan} pesanan
                </Text>
              </View>
              <Text style={styles.monthRevenue}>
                {formatPrice(item.pendapatan)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderPerRute = () => {
    if (ruteData.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Tidak ada data</Text>
        </View>
      );
    }

    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Laporan Per Rute</Text>
        {ruteData.map(item => (
          <View key={item.rute_id} style={styles.ruteItem}>
            <View style={styles.ruteHeader}>
              <Route size={18} color={Colors.primary} />
              <Text style={styles.ruteCode}>{item.kode_rute}</Text>
            </View>
            <Text style={styles.ruteRoute}>
              {item.kota_asal} → {item.kota_tujuan}
            </Text>
            <View style={styles.ruteStats}>
              <View style={styles.ruteStat}>
                <Text style={styles.ruteStatValue}>{item.total_pemesanan}</Text>
                <Text style={styles.ruteStatLabel}>Pesanan</Text>
              </View>
              <View style={styles.ruteStat}>
                <Text style={styles.ruteStatValue}>{item.selesai}</Text>
                <Text style={styles.ruteStatLabel}>Selesai</Text>
              </View>
              <View style={styles.ruteStat}>
                <Text style={[styles.ruteStatValue, { color: Colors.success }]}>
                  {formatPrice(item.pendapatan)}
                </Text>
                <Text style={styles.ruteStatLabel}>Pendapatan</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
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
        <Text style={styles.headerTitle}>Laporan</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.headerBtn,
              hasActiveFilter && styles.headerBtnActive,
            ]}
            onPress={() => setShowFilterModal(true)}
          >
            <Filter size={20} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerBtn, downloading && styles.headerBtnDisabled]}
            onPress={handleDownloadPdf}
            disabled={downloading}
          >
            <Download size={20} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Active Filter Info */}
      {hasActiveFilter && (
        <View style={styles.filterInfo}>
          <Text style={styles.filterInfoText}>
            Filter: {tanggalAwal ? formatDisplayDate(tanggalAwal) : ''}
            {tanggalAwal && tanggalAkhir ? ' - ' : ''}
            {tanggalAkhir ? formatDisplayDate(tanggalAkhir) : ''}
          </Text>
          <TouchableOpacity onPress={resetFilter}>
            <X size={16} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'summary' && styles.tabActive]}
          onPress={() => setActiveTab('summary')}
        >
          <TrendingUp
            size={18}
            color={activeTab === 'summary' ? Colors.white : Colors.primary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'summary' && styles.tabTextActive,
            ]}
          >
            Ringkasan
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'bulanan' && styles.tabActive]}
          onPress={() => setActiveTab('bulanan')}
        >
          <Calendar
            size={18}
            color={activeTab === 'bulanan' ? Colors.white : Colors.primary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'bulanan' && styles.tabTextActive,
            ]}
          >
            Bulanan
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'rute' && styles.tabActive]}
          onPress={() => setActiveTab('rute')}
        >
          <Route
            size={18}
            color={activeTab === 'rute' ? Colors.white : Colors.primary}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'rute' && styles.tabTextActive,
            ]}
          >
            Per Rute
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchData();
            }}
            colors={[Colors.primary]}
          />
        }
      >
        {loading ? (
          <Text style={styles.loadingText}>Memuat data...</Text>
        ) : (
          <>
            {activeTab === 'summary' && renderSummary()}
            {activeTab === 'bulanan' && renderBulanan()}
            {activeTab === 'rute' && renderPerRute()}
          </>
        )}
      </ScrollView>

      {renderFilterModal()}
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
  headerBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.primaryDark,
    borderRadius: 10,
  },
  headerBtnActive: { backgroundColor: Colors.success },
  headerBtnDisabled: { opacity: 0.5 },
  filterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  filterInfoText: { fontSize: 13, color: Colors.primary, fontWeight: '500' },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: 8,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.lightGray,
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  tabTextActive: { color: Colors.white },
  content: { padding: 16 },
  loadingText: { textAlign: 'center', color: Colors.gray, marginTop: 40 },
  statsGrid: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.white,
    marginTop: 8,
  },
  statLabel: { fontSize: 12, color: Colors.white, opacity: 0.9, marginTop: 4 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 16,
  },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statusItem: {
    width: '30%',
    backgroundColor: Colors.lightGray,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  statusCount: { fontSize: 20, fontWeight: '700', color: Colors.primaryDark },
  statusLabel: {
    fontSize: 11,
    color: Colors.gray,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  paymentGrid: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  paymentItem: {
    flex: 1,
    backgroundColor: Colors.lightGray,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  paymentCount: { fontSize: 24, fontWeight: '700', color: Colors.primaryDark },
  paymentLabel: { fontSize: 12, color: Colors.gray, marginTop: 4 },
  dpInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.secondary + '15',
    borderRadius: 10,
    padding: 14,
  },
  dpLabel: { fontSize: 14, color: Colors.secondary },
  dpValue: { fontSize: 16, fontWeight: '700', color: Colors.secondary },
  yearSummary: { flexDirection: 'row', gap: 12 },
  yearItem: {
    flex: 1,
    backgroundColor: Colors.primary + '10',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  yearValue: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  yearLabel: { fontSize: 11, color: Colors.gray, marginTop: 4 },
  monthItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  monthInfo: {},
  monthName: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark },
  monthCount: { fontSize: 12, color: Colors.gray, marginTop: 2 },
  monthRevenue: { fontSize: 14, fontWeight: '700', color: Colors.success },
  ruteItem: {
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  ruteHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ruteCode: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  ruteRoute: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginTop: 6,
  },
  ruteStats: { flexDirection: 'row', marginTop: 12, gap: 12 },
  ruteStat: { flex: 1, alignItems: 'center' },
  ruteStatValue: { fontSize: 14, fontWeight: '700', color: Colors.primaryDark },
  ruteStatLabel: { fontSize: 10, color: Colors.gray, marginTop: 2 },
  emptyState: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 14, color: Colors.gray },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark },
  filterSection: { marginBottom: 20 },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginBottom: 10,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 14,
  },
  dateInputText: { fontSize: 14, color: Colors.text },
  yearSelector: { flexDirection: 'row', gap: 10 },
  yearBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.lightGray,
    alignItems: 'center',
  },
  yearBtnActive: { backgroundColor: Colors.primary },
  yearBtnText: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark },
  yearBtnTextActive: { color: Colors.white },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 10 },
  resetBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.lightGray,
    alignItems: 'center',
  },
  resetBtnText: { fontSize: 14, fontWeight: '600', color: Colors.gray },
  applyBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  applyBtnText: { fontSize: 14, fontWeight: '600', color: Colors.white },
});
