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
import {
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  MapPin,
  Clock,
  Car,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Rute } from '../../types/master';
import { ruteService } from '../../services/masterService';

type Props = { navigation: NativeStackNavigationProp<any> };

export const RuteListScreen = ({ navigation }: Props) => {
  const [data, setData] = useState<Rute[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const result = await ruteService.getAll();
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

  const handleDelete = (item: Rute) => {
    Alert.alert('Hapus Rute', `Yakin ingin menghapus rute ${item.kode}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await ruteService.delete(item.id);
            fetchData();
          } catch (error: any) {
            Alert.alert(
              'Error',
              error.response?.data?.message || 'Gagal menghapus',
            );
          }
        },
      },
    ]);
  };

  const formatPrice = (price: string) => {
    return 'Rp ' + parseInt(price, 10).toLocaleString('id-ID');
  };

  const renderItem = ({ item }: { item: Rute }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.routeInfo}>
          <Text style={styles.routeCode}>{item.kode}</Text>
          <View
            style={[styles.statusBadge, !item.aktif && styles.statusInactive]}
          >
            <Text
              style={[
                styles.statusText,
                !item.aktif && styles.statusTextInactive,
              ]}
            >
              {item.aktif ? 'Aktif' : 'Nonaktif'}
            </Text>
          </View>
        </View>
        <Text style={styles.price}>{formatPrice(item.harga)}</Text>
      </View>

      <View style={styles.routePath}>
        <View style={styles.cityContainer}>
          <MapPin size={16} color={Colors.primary} />
          <Text style={styles.cityText}>{item.kota_asal}</Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.cityContainer}>
          <MapPin size={16} color={Colors.error} />
          <Text style={styles.cityText}>{item.kota_tujuan}</Text>
        </View>
      </View>

      <View style={styles.cardMeta}>
        <View style={styles.metaItem}>
          <Clock size={14} color={Colors.gray} />
          <Text style={styles.metaText}>{item.jam_berangkat?.slice(0, 5)}</Text>
        </View>
        {item.estimasi_jam && (
          <View style={styles.metaItem}>
            <Text style={styles.metaText}>{item.estimasi_jam} jam</Text>
          </View>
        )}
        {item.jarak_km && (
          <View style={styles.metaItem}>
            <Text style={styles.metaText}>{item.jarak_km} km</Text>
          </View>
        )}
        {item.mobil && (
          <View style={styles.metaItem}>
            <Car size={14} color={Colors.gray} />
            <Text style={styles.metaText}>{item.mobil.nama_mobil}</Text>
          </View>
        )}
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate('RuteForm', { rute: item })}
        >
          <Edit size={18} color={Colors.primary} />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteAction]}
          onPress={() => handleDelete(item)}
        >
          <Trash2 size={18} color={Colors.error} />
          <Text style={[styles.actionText, styles.deleteText]}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Master Rute</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('RuteForm')}
        >
          <Plus size={24} color={Colors.white} />
        </TouchableOpacity>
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
            <Text style={styles.emptyText}>Belum ada data rute</Text>
          ) : null
        }
      />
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
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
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
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  routeInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  routeCode: { fontSize: 14, fontWeight: '700', color: Colors.secondary },
  statusBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusInactive: { backgroundColor: Colors.error + '20' },
  statusText: { fontSize: 10, fontWeight: '600', color: Colors.success },
  statusTextInactive: { color: Colors.error },
  price: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  routePath: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  cityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  cityText: { fontSize: 14, fontWeight: '600', color: Colors.primaryDark },
  routeLine: {
    flex: 0.5,
    height: 2,
    backgroundColor: Colors.border,
    marginHorizontal: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: Colors.gray },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
    paddingTop: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.primary + '10',
  },
  deleteAction: { backgroundColor: Colors.error + '10' },
  actionText: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  deleteText: { color: Colors.error },
  emptyText: { textAlign: 'center', color: Colors.gray, marginTop: 40 },
});
