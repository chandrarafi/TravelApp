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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Plus,
  Car,
  Edit,
  Trash2,
  ArrowLeft,
  Users,
  Armchair,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Mobil } from '../../types/master';
import { mobilService } from '../../services/masterService';
import { STORAGE_URL } from '../../constants/api';

type Props = { navigation: NativeStackNavigationProp<any> };

export const MobilListScreen = ({ navigation }: Props) => {
  const [data, setData] = useState<Mobil[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const result = await mobilService.getAll();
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

  const handleDelete = (item: Mobil) => {
    Alert.alert('Hapus Mobil', `Yakin ingin menghapus ${item.nama_mobil}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await mobilService.delete(item.id);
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

  const renderItem = ({ item }: { item: Mobil }) => (
    <View style={styles.card}>
      {item.foto ? (
        <Image
          source={{
            uri: `${STORAGE_URL}/${item.foto}`,
          }}
          style={styles.cardImage}
        />
      ) : (
        <View style={styles.cardImagePlaceholder}>
          <Car size={32} color={Colors.gray} />
        </View>
      )}
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.nama_mobil}</Text>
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
        <Text style={styles.cardCode}>{item.kode}</Text>
        <Text style={styles.cardSubtitle}>
          {item.merek} - {item.nomor_plat}
        </Text>
        <View style={styles.cardMeta}>
          <Users size={14} color={Colors.gray} />
          <Text style={styles.cardMetaText}>{item.kapasitas} kursi</Text>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('BangkuList', { mobil: item })}
          >
            <Armchair size={18} color={Colors.secondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('MobilForm', { mobil: item })}
          >
            <Edit size={18} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => handleDelete(item)}
          >
            <Trash2 size={18} color={Colors.error} />
          </TouchableOpacity>
        </View>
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
        <Text style={styles.headerTitle}>Master Mobil</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('MobilForm')}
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
            <Text style={styles.emptyText}>Belum ada data mobil</Text>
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
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImage: { width: 100, height: 120 },
  cardImagePlaceholder: {
    width: 100,
    height: 120,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: { flex: 1, padding: 12 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primaryDark,
    flex: 1,
  },
  cardCode: {
    fontSize: 12,
    color: Colors.secondary,
    fontWeight: '600',
    marginTop: 2,
  },
  cardSubtitle: { fontSize: 13, color: Colors.gray, marginTop: 4 },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  cardMetaText: { fontSize: 12, color: Colors.gray },
  statusBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusInactive: { backgroundColor: Colors.error + '20' },
  statusText: { fontSize: 10, fontWeight: '600', color: Colors.success },
  statusTextInactive: { color: Colors.error },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: { textAlign: 'center', color: Colors.gray, marginTop: 40 },
});
