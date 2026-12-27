import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

// Koordinat lokasi Kedai (Contoh: Area UMM)
const KEDAI_LATITUDE = -7.921234; 
const KEDAI_LONGITUDE = 112.598765;

export default function LokasiKedaiScreen() {
  const [location, setLocation] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      // 1. Minta izin lokasi (Sesuai Modul 5)
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Izin akses lokasi ditolak. Buka pengaturan HP untuk mengizinkan.');
        return;
      }

      // 2. Ambil lokasi saat ini
      try {
        let currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation.coords);
      } catch (error) {
        setErrorMsg('Gagal mengambil lokasi. Pastikan GPS HP menyala.');
      }
    })();
  }, []);

  if (errorMsg) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{errorMsg}</Text>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#B51F1F" />
        <Text style={{ marginTop: 10 }}>Mencari lokasi kamu...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerDivider} />
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation={true}
      >
        {/* Marker Lokasi Kedai */}
        <Marker
          coordinate={{ latitude: KEDAI_LATITUDE, longitude: KEDAI_LONGITUDE }}
          title="Kedai Tong Djajakarta"
          description="Lokasi utama kedai kita"
          pinColor="#B51F1F"
        />
      </MapView>
      
      <View style={styles.infoBox}>
        <Text style={styles.title}>Lokasi Kamu Saat Ini:</Text>
        <Text>Latitude: {location.latitude.toFixed(5)}</Text>
        <Text>Longitude: {location.longitude.toFixed(5)}</Text>
        <Text>Accuracy: {location.accuracy?.toFixed(1)} meter</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  headerDivider: { height: 1.5, backgroundColor: "#B51F1F", width: "100%" },
  map: { width: '100%', height: '65%' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#FFFFFF' },
  errorText: { color: 'red', textAlign: 'center', fontSize: 16 },
  infoBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: '#B51F1F',
    marginTop: -20,
    elevation: 5,
  },
  title: { fontWeight: 'bold', fontSize: 16, marginBottom: 5, color: '#B51F1F' },
});