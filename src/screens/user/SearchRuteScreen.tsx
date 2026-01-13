import React, { useState, useEffect } from 'react';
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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MapPin, Clock, Car, Search, ArrowRight } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Rute } from '../../types/master';
import { publicService } from '../../services/pemesananService';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

type Props = { navigation: NativeStackNavigationProp<any> };

export const SearchRuteScreen = ({ navigation }: Props) => {
  const [data, setData] = useState<Rute[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [kotaAsal, setKotaAsal] = useState('');
  const [kotaTujuan, setKotaTujuan] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (asal?: string, tujuan?: string) => {
    setLoading(true);
    try {
      const result = await publicService.searchRute(asal, tujuan);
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

  const handleSearch = () => {
    fetchData(kotaAsal, kotaTujuan);
  };

  const formatPrice = (price: string) => {
    return 'Rp ' + parseInt(price, 10).toLocaleString('id-ID');
  };

  const renderItem = ({ item }: { item: Rute }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('SelectBangku', { rute: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.routeCode}>{item.kode}</Text>
        <Text style={styles.price}>{formatPrice(item.harga)}</Text>
      </View>

      <View style={styles.routePath}>
        <View style={styles.cityContainer}>
          <View style={styles.cityDot} />
          <Text style={styles.cityText}>{item.kota_asal}</Text>
        </View>
        <View style={styles.routeLine}>
          <ArrowRight size={16} color={Colors.gray} />
        </View>
        <View style={styles.cityContainer}>
          <View style={[styles.cityDot, styles.cityDotEnd]} />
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
            <Text style={styles.metaText}>
              {item.estimasi_jam} jam perjalanan
            </Text>
          </View>
        )}
        {item.mobil && (
          <View style={styles.metaItem}>
            <Car size={14} color={Colors.gray} />
            <Text style={styles.metaText}>{item.mobil.nama_mobil}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cari Rute</Text>
        <Text style={styles.headerSubtitle}>Temukan perjalanan terbaik</Text>
      </View>

      <View style={styles.searchBox}>
        <Input
          label="Kota Asal"
          placeholder="Contoh: Padang"
          value={kotaAsal}
          onChangeText={setKotaAsal}
        />
        <Input
          label="Kota Tujuan"
          placeholder="Contoh: Pekanbaru"
          value={kotaTujuan}
          onChangeText={setKotaTujuan}
        />
        <Button title="Cari Rute" onPress={handleSearch} loading={loading} />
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
              fetchData(kotaAsal, kotaTujuan);
            }}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>Tidak ada rute ditemukan</Text>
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
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerTitle: { fontSize: 24, fontWeight: '700', color: Colors.white },
  headerSubtitle: { fontSize: 14, color: Colors.background, marginTop: 4 },
  searchBox: {
    backgroundColor: Colors.white,
    margin: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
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
  routeCode: { fontSize: 12, fontWeight: '600', color: Colors.secondary },
  price: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  routePath: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  cityContainer: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    marginRight: 8,
  },
  cityDotEnd: { backgroundColor: Colors.error },
  cityText: { fontSize: 15, fontWeight: '600', color: Colors.primaryDark },
  routeLine: { paddingHorizontal: 8 },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: Colors.gray },
  emptyText: { textAlign: 'center', color: Colors.gray, marginTop: 40 },
});
