import React, { useState } from 'react';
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
import { ArrowLeft, MapPin, Clock, Calendar } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../../constants/colors';
import { Button } from '../../components/Button';
import { publicService } from '../../services/pemesananService';
import { BangkuTersedia } from '../../types/pemesanan';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Bangku } from '../../types/master';

type Props = NativeStackScreenProps<RootStackParamList, 'SelectBangku'>;

export const SelectBangkuScreen = ({ navigation, route }: Props) => {
  const { rute } = route.params;
  const [tanggal, setTanggal] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [bangkuData, setBangkuData] = useState<BangkuTersedia | null>(null);
  const [selectedBangku, setSelectedBangku] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const formatDisplayDate = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleDateChange = (_: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setTanggal(selectedDate);
      setBangkuData(null);
      setSelectedBangku(null);
    }
  };

  const handleCheckBangku = async () => {
    setLoading(true);
    try {
      const result = await publicService.getBangkuTersedia(
        rute.id,
        formatDate(tanggal),
      );
      if (!result || !result.bangku) {
        Alert.alert('Info', 'Rute ini belum tersedia.');
        setBangkuData(null);
        return;
      }
      setBangkuData(result);
      setSelectedBangku(null);
    } catch (error: any) {
      const message =
        error.response?.data?.message || 'Gagal memuat data bangku';
      if (message.includes('null') || message.includes('bangku')) {
        Alert.alert('Info', 'Rute ini belum tersedia.');
      } else {
        Alert.alert('Error', message);
      }
      setBangkuData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!selectedBangku || !bangkuData) return;
    const bangku = bangkuData.bangku.find(b => b.id === selectedBangku);
    if (!bangku) return;
    navigation.navigate('CreatePemesanan', {
      rute,
      bangku,
      tanggal: formatDate(tanggal),
    });
  };

  const formatPrice = (price: string) =>
    'Rp ' + parseInt(price, 10).toLocaleString('id-ID');

  const organizeSeatsByRow = (bangku: (Bangku & { tersedia: boolean })[]) => {
    if (!bangku || bangku.length === 0) return [];

    const rows: {
      seats: (Bangku & { tersedia: boolean })[];
      hasDriver: boolean;
    }[] = [];

    // Baris pertama: 1 kursi + supir
    if (bangku.length > 0) {
      rows.push({ seats: [bangku[0]], hasDriver: true });
    }

    // Baris selanjutnya: 3 kursi per baris
    let index = 1;
    while (index < bangku.length) {
      const rowSeats: (Bangku & { tersedia: boolean })[] = [];
      for (let i = 0; i < 3 && index < bangku.length; i++) {
        rowSeats.push(bangku[index]);
        index++;
      }
      if (rowSeats.length > 0) {
        rows.push({ seats: rowSeats, hasDriver: false });
      }
    }

    return rows;
  };

  const renderSeat = (
    item: Bangku & { tersedia: boolean },
    size: 'normal' | 'large' = 'normal',
  ) => {
    const isSelected = selectedBangku === item.id;
    const isAvailable = item.tersedia;
    const seatSize = size === 'large' ? styles.seatLarge : styles.seat;

    return (
      <TouchableOpacity
        key={item.id}
        style={seatSize}
        disabled={!isAvailable}
        onPress={() => setSelectedBangku(item.id)}
      >
        <View
          style={[
            styles.seatBox,
            !isAvailable && styles.seatBoxUnavailable,
            isSelected && styles.seatBoxSelected,
          ]}
        >
          <Text
            style={[
              styles.seatText,
              !isAvailable && styles.seatTextUnavailable,
              isSelected && styles.seatTextSelected,
            ]}
          >
            {item.kode_bangku}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderDriverSeat = () => (
    <View style={styles.driverSeat}>
      <View style={styles.seatBoxDriver}>
        <Text style={styles.driverText}>Supir</Text>
      </View>
    </View>
  );

  const seatRows = bangkuData?.bangku
    ? organizeSeatsByRow(bangkuData.bangku)
    : [];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pilih Kursi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Rute Info */}
        <View style={styles.ruteCard}>
          <View style={styles.ruteHeader}>
            <Text style={styles.ruteCode}>{rute.kode}</Text>
            <Text style={styles.rutePrice}>{formatPrice(rute.harga)}</Text>
          </View>
          <View style={styles.ruteRoute}>
            <View style={styles.ruteCity}>
              <MapPin size={16} color={Colors.primary} />
              <Text style={styles.ruteCityText}>{rute.kota_asal}</Text>
            </View>
            <Text style={styles.ruteArrow}>→</Text>
            <View style={styles.ruteCity}>
              <MapPin size={16} color={Colors.error} />
              <Text style={styles.ruteCityText}>{rute.kota_tujuan}</Text>
            </View>
          </View>
          <View style={styles.ruteMeta}>
            <Clock size={14} color={Colors.gray} />
            <Text style={styles.ruteMetaText}>
              Berangkat {rute.jam_berangkat?.slice(0, 5)}
            </Text>
          </View>
        </View>

        {/* Date Picker */}
        <View style={styles.dateSection}>
          <Text style={styles.sectionTitle}>Tanggal Keberangkatan</Text>
          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setShowDatePicker(true)}
          >
            <Calendar size={20} color={Colors.primary} />
            <Text style={styles.dateText}>{formatDisplayDate(tanggal)}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={tanggal}
              mode="date"
              display="default"
              minimumDate={new Date()}
              onChange={handleDateChange}
            />
          )}
          <Button
            title="Cek Ketersediaan"
            onPress={handleCheckBangku}
            loading={loading}
          />
        </View>

        {/* Seat Selection */}
        {bangkuData && (
          <View style={styles.carSection}>
            <Text style={styles.sectionTitle}>
              Pilih Kursi - {bangkuData.mobil?.nama_mobil || 'Mobil'}
            </Text>

            {!bangkuData.bangku || bangkuData.bangku.length === 0 ? (
              <View style={styles.emptySeats}>
                <Text style={styles.emptyText}>Tidak ada kursi tersedia</Text>
              </View>
            ) : (
              <View style={styles.carContainer}>
                <View style={styles.carBody}>
                  {seatRows.map((row, rowIndex) => (
                    <View key={rowIndex} style={styles.seatRow}>
                      {row.hasDriver ? (
                        // Baris depan: Kursi 1 + Supir
                        <View style={styles.frontRow}>
                          {row.seats.map(seat => renderSeat(seat, 'large'))}
                          {renderDriverSeat()}
                        </View>
                      ) : (
                        // Baris lainnya: 3 kursi
                        <View style={styles.normalRow}>
                          {row.seats.map(seat => renderSeat(seat))}
                        </View>
                      )}
                    </View>
                  ))}
                </View>

                {/* Legend */}
                <View style={styles.legend}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendBox, styles.legendAvailable]} />
                    <Text style={styles.legendText}>Tersedia</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View
                      style={[styles.legendBox, styles.legendUnavailable]}
                    />
                    <Text style={styles.legendText}>Terisi</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendBox, styles.legendSelected]} />
                    <Text style={styles.legendText}>Dipilih</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {selectedBangku && (
        <View style={styles.footer}>
          <View style={styles.footerInfo}>
            <Text style={styles.footerLabel}>Kursi dipilih</Text>
            <Text style={styles.footerValue}>
              {
                bangkuData?.bangku.find(b => b.id === selectedBangku)
                  ?.kode_bangku
              }
            </Text>
          </View>
          <Button
            title="Lanjut ke Pemesanan"
            onPress={handleContinue}
            style={{ flex: 1 }}
          />
        </View>
      )}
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
  ruteCard: {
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
  ruteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ruteCode: { fontSize: 12, fontWeight: '600', color: Colors.secondary },
  rutePrice: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  ruteRoute: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  ruteCity: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ruteCityText: { fontSize: 15, fontWeight: '600', color: Colors.primaryDark },
  ruteArrow: { marginHorizontal: 12, color: Colors.gray },
  ruteMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ruteMetaText: { fontSize: 13, color: Colors.gray },
  dateSection: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 12,
  },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  dateText: { fontSize: 15, color: Colors.primaryDark },
  carSection: { backgroundColor: Colors.white, borderRadius: 16, padding: 16 },
  emptySeats: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 14, color: Colors.gray, textAlign: 'center' },
  carContainer: { alignItems: 'center' },
  carBody: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  seatRow: { marginBottom: 16 },
  frontRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  normalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  seat: { width: 70, height: 70 },
  seatLarge: { width: 80, height: 80 },
  seatBox: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  seatBoxUnavailable: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
  seatBoxSelected: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  seatText: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  seatTextUnavailable: { color: Colors.white },
  seatTextSelected: { color: Colors.white },
  driverSeat: { width: 80, height: 80 },
  seatBoxDriver: {
    flex: 1,
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverText: { fontSize: 14, fontWeight: '700', color: Colors.white },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendBox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2 },
  legendAvailable: {
    backgroundColor: Colors.white,
    borderColor: Colors.primary,
  },
  legendUnavailable: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
  legendSelected: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  legendText: { fontSize: 12, color: Colors.gray },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: Colors.white,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  footerInfo: {},
  footerLabel: { fontSize: 12, color: Colors.gray },
  footerValue: { fontSize: 18, fontWeight: '700', color: Colors.primary },
});
