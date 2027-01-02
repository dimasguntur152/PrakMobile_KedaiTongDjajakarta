import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { WebView } from 'react-native-webview';

import { lokasiStyles as styles } from '../styles';

// Koordinat lokasi Kedai (Contoh: Area UMM)
const KEDAI_LATITUDE = -7.921234;
const KEDAI_LONGITUDE = 112.598765;

function buildOpenStreetMapHtml(userLat: number, userLng: number) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; }
    .kedai-pin {
      width: 22px;
      height: 22px;
      background: #B51F1F;
      border: 3px solid #FFFFFF;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 2px 6px rgba(0,0,0,0.35);
    }
    .user-dot {
      width: 16px;
      height: 16px;
      background: #2563EB;
      border: 3px solid #FFFFFF;
      border-radius: 50%;
      box-shadow: 0 0 8px rgba(37,99,235,0.6);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: true }).setView([${userLat}, ${userLng}], 14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    var userIcon = L.divIcon({ className: '', html: '<div class="user-dot"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });
    L.marker([${userLat}, ${userLng}], { icon: userIcon }).addTo(map).bindPopup('Lokasi Kamu Saat Ini');

    var kedaiIcon = L.divIcon({ className: '', html: '<div class="kedai-pin"></div>', iconSize: [22, 22], iconAnchor: [11, 22] });
    L.marker([${KEDAI_LATITUDE}, ${KEDAI_LONGITUDE}], { icon: kedaiIcon }).addTo(map).bindPopup('<b>Kedai Tong Djajakarta</b><br/>Lokasi utama kedai kita');
  </script>
</body>
</html>`;
}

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
      } catch {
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

      {Platform.OS === 'android' ? (
        <View style={styles.map}>
          <WebView
            originWhitelist={['*']}
            source={{ html: buildOpenStreetMapHtml(location.latitude, location.longitude) }}
            style={{ flex: 1 }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
          />
        </View>
      ) : (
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
      )}

      <View style={styles.infoBox}>
        <Text style={styles.title}>Lokasi Kamu Saat Ini:</Text>
        <Text>Latitude: {location.latitude.toFixed(5)}</Text>
        <Text>Longitude: {location.longitude.toFixed(5)}</Text>
        <Text>Accuracy: {location.accuracy?.toFixed(1)} meter</Text>
      </View>
    </View>
  );
}
