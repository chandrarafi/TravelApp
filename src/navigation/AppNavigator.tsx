import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import {
  Home,
  Car,
  Route,
  ClipboardList,
  Search,
  Ticket,
  BarChart3,
} from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { MobilListScreen } from '../screens/admin/MobilListScreen';
import { MobilFormScreen } from '../screens/admin/MobilFormScreen';
import { BangkuListScreen } from '../screens/admin/BangkuListScreen';
import { RuteListScreen } from '../screens/admin/RuteListScreen';
import { RuteFormScreen } from '../screens/admin/RuteFormScreen';
import { AdminPemesananScreen } from '../screens/admin/AdminPemesananScreen';
import { LaporanScreen } from '../screens/admin/LaporanScreen';
import { SearchRuteScreen } from '../screens/user/SearchRuteScreen';
import { SelectBangkuScreen } from '../screens/user/SelectBangkuScreen';
import { CreatePemesananScreen } from '../screens/user/CreatePemesananScreen';
import { PemesananListScreen } from '../screens/user/PemesananListScreen';
import { PemesananDetailScreen } from '../screens/user/PemesananDetailScreen';
import { TiketScreen } from '../screens/user/TiketScreen';
import { Colors } from '../constants/colors';
import { Mobil, Rute, Bangku } from '../types/master';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  Home: undefined;
  MobilList: undefined;
  MobilForm: { mobil?: Mobil } | undefined;
  BangkuList: { mobil: Mobil };
  RuteList: undefined;
  RuteForm: { rute?: Rute } | undefined;
  AdminPemesanan: undefined;
  Laporan: undefined;
  SearchRute: undefined;
  SelectBangku: { rute: Rute };
  CreatePemesanan: { rute: Rute; bangku: Bangku; tanggal: string };
  PemesananList: undefined;
  PemesananDetail: { id: number };
  Tiket: { id: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.gray,
      tabBarStyle: { paddingBottom: 8, paddingTop: 8, height: 60 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    }}
  >
    <Tab.Screen
      name="HomeTab"
      component={HomeScreen}
      options={{
        tabBarLabel: 'Beranda',
        tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="MobilTab"
      component={MobilListScreen}
      options={{
        tabBarLabel: 'Mobil',
        tabBarIcon: ({ color, size }) => <Car size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="RuteTab"
      component={RuteListScreen}
      options={{
        tabBarLabel: 'Rute',
        tabBarIcon: ({ color, size }) => <Route size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="PemesananTab"
      component={AdminPemesananScreen}
      options={{
        tabBarLabel: 'Pesanan',
        tabBarIcon: ({ color, size }) => (
          <ClipboardList size={size} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="LaporanTab"
      component={LaporanScreen}
      options={{
        tabBarLabel: 'Laporan',
        tabBarIcon: ({ color, size }) => (
          <BarChart3 size={size} color={color} />
        ),
      }}
    />
  </Tab.Navigator>
);

const UserTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.gray,
      tabBarStyle: { paddingBottom: 8, paddingTop: 8, height: 60 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    }}
  >
    <Tab.Screen
      name="HomeTab"
      component={HomeScreen}
      options={{
        tabBarLabel: 'Beranda',
        tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="SearchTab"
      component={SearchRuteScreen}
      options={{
        tabBarLabel: 'Cari Rute',
        tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="PemesananTab"
      component={PemesananListScreen}
      options={{
        tabBarLabel: 'Pemesanan',
        tabBarIcon: ({ color, size }) => <Ticket size={size} color={color} />,
      }}
    />
  </Tab.Navigator>
);

const MainTabs = () => {
  const { user } = useAuth();
  return user?.role === 'admin' ? <AdminTabs /> : <UserTabs />;
};

export const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="MobilForm" component={MobilFormScreen} />
            <Stack.Screen name="BangkuList" component={BangkuListScreen} />
            <Stack.Screen name="RuteForm" component={RuteFormScreen} />
            <Stack.Screen name="SelectBangku" component={SelectBangkuScreen} />
            <Stack.Screen
              name="CreatePemesanan"
              component={CreatePemesananScreen}
            />
            <Stack.Screen
              name="PemesananDetail"
              component={PemesananDetailScreen}
            />
            <Stack.Screen name="Tiket" component={TiketScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});
