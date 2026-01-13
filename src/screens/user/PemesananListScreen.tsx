import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MapPin, Calendar, ChevronRight } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Pemesanan, PemesananStatus } from '../../types/pemesanan';
import { pemesananService } from '../../services/pemesananService';

type Props = { navigation: NativeStackNavigationProp<any> };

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

export const PemesananListScreen = ({ navigation }: Props) => {
  const [data, setData] = useState<Pemesanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const result = await pemesananService.getAll();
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
      fetchData();
    }, []),
  );

  const formatPrice = (price: string) => {
    return 'Rp ' + parseInt(price, 10).toLocaleString('id-ID');
  };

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
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('PemesananDetail', { id: item.id })}
      >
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

        {item.rute && (
          <View style={styles.routeRow}>
            <MapPin size={16} color={Colors.primary} />
            <Text style={styles.routeText}>
              {item.rute.kota_asal} → {item.rute.kota_tujuan}
            </Text>
          </View>
        )}

        <View style={styles.routeRow}>
          <Calendar size={16} color={Colors.gray} />
          <Text style={styles.dateText}>
            {formatDate(item.tanggal_berangkat)}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.price}>{formatPrice(item.harga_total)}</Text>
          <ChevronRight size={20} color={Colors.gray} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pemesanan Saya</Text>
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
              fetchData();
            }}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>Belum ada pemesanan</Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.white },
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
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  routeText: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark },
  dateText: { fontSize: 13, color: Colors.gray },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  price: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  emptyText: { textAlign: 'center', color: Colors.gray, marginTop: 40 },
});
