import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Car,
  Route,
  ClipboardList,
  ChevronRight,
  Database,
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';

type Props = { navigation: NativeStackNavigationProp<any> };

export const DataMasterScreen = ({ navigation }: Props) => {
  const menuItems = [
    {
      icon: Car,
      label: 'Master Mobil',
      description: 'Kelola data mobil dan kursi',
      screen: 'MobilList',
      color: '#3B82F6',
    },
    {
      icon: Route,
      label: 'Master Rute',
      description: 'Kelola rute perjalanan',
      screen: 'RuteList',
      color: '#10B981',
    },
    {
      icon: ClipboardList,
      label: 'Kelola Pemesanan',
      description: 'Approve, reject, dan selesaikan pemesanan',
      screen: 'AdminPemesanan',
      color: '#F59E0B',
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Database size={24} color={Colors.white} />
        <Text style={styles.headerTitle}>Data Master</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>Kelola semua data aplikasi</Text>

        <View style={styles.menuList}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuCard}
              onPress={() => navigation.navigate(item.screen)}
            >
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: item.color + '15' },
                ]}
              >
                <item.icon size={28} color={item.color} />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuDescription}>{item.description}</Text>
              </View>
              <ChevronRight size={20} color={Colors.gray} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: Colors.white },
  content: { padding: 20 },
  subtitle: { fontSize: 14, color: Colors.gray, marginBottom: 20 },
  menuList: { gap: 12 },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  menuIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: { flex: 1, marginLeft: 14 },
  menuLabel: { fontSize: 16, fontWeight: '700', color: Colors.primaryDark },
  menuDescription: { fontSize: 12, color: Colors.gray, marginTop: 4 },
});
