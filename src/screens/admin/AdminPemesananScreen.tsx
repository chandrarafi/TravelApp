import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Image,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Check,
  X,
  CheckCircle,
  Eye,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Pemesanan, PemesananStatus } from '../../types/pemesanan';
import { adminPemesananService } from '../../services/pemesananService';
import { STORAGE_URL } from '../../constants/api';
import { Button } from '../../components/Button';

type Props = { navigation: NativeStackNavigationProp<any> };

const statusColors: Record<PemesananStatus, { bg: string; text: string }> = {
  pending: { bg: '#FEF3C7', text: '#D97706' },
  paid: { bg: '#DBEAFE', text: '#2563EB' },
  confirmed: { bg: '#D1FAE5', text: '#059669' },
  cancelled: { bg: '#FEE2E2', text: '#DC2626' },
  completed: { bg: '#E0E7FF', text: '#4F46E5' },
};

const statusLabels: Record<PemesananStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

const statusFilters: PemesananStatus[] = [
  'paid',
  'confirmed',
  'pending',
  'completed',
  'cancelled',
];

export const AdminPemesananScreen = ({ navigation }: Props) => {
  const [data, setData] = useState<Pemesanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<Pemesanan | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchData = async (status?: string) => {
    try {
      const result = await adminPemesananService.getAll(status);
      setData(result);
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

  useFocusEffect(
    useCallback(() => {
      fetchData(selectedStatus);
    }, [selectedStatus]),
  );

  const handleApprove = async (item: Pemesanan) => {
    Alert.alert(
      'Approve Pembayaran',
      `Approve pembayaran ${item.kode_pemesanan}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              await adminPemesananService.approve(item.id);
              Alert.alert('Sukses', 'Pembayaran berhasil diapprove');
              fetchData(selectedStatus);
            } catch (error: any) {
              Alert.alert(
                'Error',
                error.response?.data?.message || 'Gagal approve',
              );
            }
          },
        },
      ],
    );
  };

  const handleReject = async (item: Pemesanan) => {
    Alert.alert(
      'Reject Pembayaran',
      `Reject pembayaran ${item.kode_pemesanan}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminPemesananService.reject(item.id);
              Alert.alert('Sukses', 'Pembayaran berhasil direject');
              fetchData(selectedStatus);
            } catch (error: any) {
              Alert.alert(
                'Error',
                error.response?.data?.message || 'Gagal reject',
              );
            }
          },
        },
      ],
    );
  };

  const handleComplete = async (item: Pemesanan) => {
    Alert.alert(
      'Selesaikan Pemesanan',
      `Selesaikan pemesanan ${item.kode_pemesanan}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Selesaikan',
          onPress: async () => {
            try {
              await adminPemesananService.complete(item.id);
              Alert.alert('Sukses', 'Pemesanan berhasil diselesaikan');
              fetchData(selectedStatus);
            } catch (error: any) {
              Alert.alert(
                'Error',
                error.response?.data?.message || 'Gagal menyelesaikan',
              );
            }
          },
        },
      ],
    );
  };

  const formatPrice = (price: string) =>
    'Rp ' + parseInt(price, 10).toLocaleString('id-ID');

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const renderItem = ({ item }: { item: Pemesanan }) => {
    const statusStyle = statusColors[item.status];
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.kode}>{item.kode_pemesanan}</Text>
          <View
            style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}
          >
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {statusLabels[item.status]}
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <User size={14} color={Colors.gray} />
            <Text style={styles.infoText}>{item.nama_penumpang}</Text>
          </View>
          {item.rute && (
            <View style={styles.infoRow}>
              <MapPin size={14} color={Colors.gray} />
              <Text style={styles.infoText}>
                {item.rute.kota_asal} → {item.rute.kota_tujuan}
              </Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Calendar size={14} color={Colors.gray} />
            <Text style={styles.infoText}>
              {formatDate(item.tanggal_berangkat)}
            </Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.price}>{formatPrice(item.harga_total)}</Text>
          <View style={styles.actions}>
            {item.bukti_pembayaran && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => {
                  setSelectedItem(item);
                  setModalVisible(true);
                }}
              >
                <Eye size={18} color={Colors.secondary} />
              </TouchableOpacity>
            )}
            {item.status === 'paid' && (
              <>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.approveBtn]}
                  onPress={() => handleApprove(item)}
                >
                  <Check size={18} color={Colors.success} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.rejectBtn]}
                  onPress={() => handleReject(item)}
                >
                  <X size={18} color={Colors.error} />
                </TouchableOpacity>
              </>
            )}
            {item.status === 'confirmed' && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.completeBtn]}
                onPress={() => handleComplete(item)}
              >
                <CheckCircle size={18} color={Colors.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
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
        <Text style={styles.headerTitle}>Kelola Pemesanan</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filter */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterBtn, !selectedStatus && styles.filterActive]}
          onPress={() => setSelectedStatus('')}
        >
          <Text
            style={[
              styles.filterText,
              !selectedStatus && styles.filterTextActive,
            ]}
          >
            Semua
          </Text>
        </TouchableOpacity>
        {statusFilters.map(status => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterBtn,
              selectedStatus === status && styles.filterActive,
            ]}
            onPress={() => setSelectedStatus(status)}
          >
            <Text
              style={[
                styles.filterText,
                selectedStatus === status && styles.filterTextActive,
              ]}
            >
              {statusLabels[status]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchData(selectedStatus);
            }}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          !loading ? <Text style={styles.emptyText}>Tidak ada data</Text> : null
        }
      />

      {/* Modal Bukti */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Bukti Pembayaran</Text>
            {selectedItem?.bukti_pembayaran && (
              <Image
                source={{
                  uri: `${STORAGE_URL}/${selectedItem.bukti_pembayaran}`,
                }}
                style={styles.buktiImage}
                resizeMode="contain"
              />
            )}
            <Button
              title="Tutup"
              onPress={() => setModalVisible(false)}
              variant="outline"
            />
          </View>
        </View>
      </Modal>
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
    flexWrap: 'wrap',
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: { fontSize: 12, fontWeight: '600', color: Colors.gray },
  filterTextActive: { color: Colors.white },
  list: { padding: 16 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  kode: { fontSize: 14, fontWeight: '700', color: Colors.primaryDark },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 11, fontWeight: '600' },
  cardBody: { marginBottom: 12 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  infoText: { fontSize: 13, color: Colors.gray },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  price: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approveBtn: { backgroundColor: Colors.success + '20' },
  rejectBtn: { backgroundColor: Colors.error + '20' },
  completeBtn: { backgroundColor: Colors.primary + '20' },
  emptyText: { textAlign: 'center', color: Colors.gray, marginTop: 40 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 16,
    textAlign: 'center',
  },
  buktiImage: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 16,
  },
});
