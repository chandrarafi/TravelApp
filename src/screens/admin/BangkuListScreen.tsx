import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Plus, Trash2, Armchair, X } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Bangku } from '../../types/master';
import { mobilService } from '../../services/masterService';
import { Button } from '../../components/Button';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'BangkuList'>;

export const BangkuListScreen = ({ navigation, route }: Props) => {
  const { mobil } = route.params;
  const [data, setData] = useState<Bangku[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [jumlahBangku, setJumlahBangku] = useState('');
  const [prefix, setPrefix] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const result = await mobilService.getBangku(mobil.id);
      setData(result.bangku);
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

  const handleDelete = (item: Bangku) => {
    Alert.alert(
      'Hapus Bangku',
      `Yakin ingin menghapus bangku ${item.kode_bangku}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await mobilService.deleteBangku(mobil.id, item.id);
              fetchData();
            } catch (error: any) {
              Alert.alert(
                'Error',
                error.response?.data?.message || 'Gagal menghapus',
              );
            }
          },
        },
      ],
    );
  };

  const handleBulkCreate = async () => {
    if (!jumlahBangku || parseInt(jumlahBangku, 10) < 1) {
      Alert.alert('Error', 'Jumlah bangku harus minimal 1');
      return;
    }
    setSubmitting(true);
    try {
      await mobilService.bulkCreateBangku(
        mobil.id,
        parseInt(jumlahBangku, 10),
        prefix || undefined,
      );
      setModalVisible(false);
      setJumlahBangku('');
      setPrefix('');
      fetchData();
      Alert.alert('Sukses', 'Bangku berhasil ditambahkan');
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Gagal menambah bangku',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderItem = ({ item }: { item: Bangku }) => (
    <View style={styles.card}>
      <View style={[styles.seatIcon, !item.tersedia && styles.seatUnavailable]}>
        <Armchair
          size={24}
          color={item.tersedia ? Colors.primary : Colors.gray}
        />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>Bangku {item.kode_bangku}</Text>
        <Text style={styles.cardSubtitle}>
          {item.posisi || '-'} {item.baris ? `• Baris ${item.baris}` : ''}
        </Text>
      </View>
      <View
        style={[styles.statusBadge, !item.tersedia && styles.statusUnavailable]}
      >
        <Text
          style={[
            styles.statusText,
            !item.tersedia && styles.statusTextUnavailable,
          ]}
        >
          {item.tersedia ? 'Tersedia' : 'Tidak Tersedia'}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => handleDelete(item)}
      >
        <Trash2 size={18} color={Colors.error} />
      </TouchableOpacity>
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
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Daftar Bangku</Text>
          <Text style={styles.headerSubtitle}>{mobil.nama_mobil}</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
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
            <Text style={styles.emptyText}>Belum ada bangku</Text>
          ) : null
        }
      />

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tambah Bangku</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={24} color={Colors.gray} />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>Jumlah Bangku</Text>
            <TextInput
              style={styles.input}
              value={jumlahBangku}
              onChangeText={setJumlahBangku}
              keyboardType="number-pad"
              placeholder="Contoh: 7"
            />
            <Text style={styles.inputLabel}>Prefix (Opsional)</Text>
            <TextInput
              style={styles.input}
              value={prefix}
              onChangeText={setPrefix}
              placeholder="Contoh: A untuk A1, A2, ..."
              autoCapitalize="characters"
            />
            <Button
              title="Tambah"
              onPress={handleBulkCreate}
              loading={submitting}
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
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.white },
  headerSubtitle: { fontSize: 12, color: Colors.background, marginTop: 2 },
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
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  seatIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  seatUnavailable: { backgroundColor: Colors.lightGray },
  cardContent: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: Colors.primaryDark },
  cardSubtitle: { fontSize: 12, color: Colors.gray, marginTop: 2 },
  statusBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 10,
  },
  statusUnavailable: { backgroundColor: Colors.error + '20' },
  statusText: { fontSize: 10, fontWeight: '600', color: Colors.success },
  statusTextUnavailable: { color: Colors.error },
  deleteBtn: { padding: 8 },
  emptyText: { textAlign: 'center', color: Colors.gray, marginTop: 40 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.primaryDark },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 16,
    marginBottom: 16,
  },
});
