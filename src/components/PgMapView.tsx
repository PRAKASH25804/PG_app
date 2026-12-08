import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { useApp } from '../context/AppContext';
import { RADIUS } from '../theme/tokens';
import { PgHostel } from '../types/models';

interface PgMapViewProps {
  pgs: PgHostel[];
  centerLat: number;
  centerLng: number;
  height?: number;
  interactivePicker?: boolean;
  onSelectPg?: (pgId: string) => void;
  onPickCoordinate?: (lat: number, lng: number) => void;
}

export function PgMapView({
  pgs,
  centerLat,
  centerLng,
  height = 240,
  interactivePicker = false,
  onSelectPg,
  onPickCoordinate,
}: PgMapViewProps) {
  const { theme } = useApp();

  const html = useMemo(() => {
    const markersJson = JSON.stringify(
      pgs.map((pg) => ({
        id: pg.id,
        name: pg.name,
        area: pg.area,
        lat: pg.latitude,
        lng: pg.longitude,
        rent: `Rs. ${(pg.rentMin / 1000).toFixed(1).replace('.0', '')}k+`,
      }))
    );

    const tileUrl =
      theme.mode === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

    return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; background: ${theme.surfaceElevated}; font-family: -apple-system, sans-serif; }
  .pg-pill {
    background: #0D6E4F;
    color: #fff;
    padding: 4px 8px;
    border-radius: 14px;
    font-weight: 700;
    font-size: 11px;
    white-space: nowrap;
    border: 2px solid #fff;
    box-shadow: 0 2px 8px rgba(0,0,0,0.28);
  }
  .fallback {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: ${theme.textSecondary};
    font-size: 13px;
    text-align: center;
    padding: 16px;
  }
</style>
</head>
<body>
<div id="map"></div>
<script>
  try {
    if (typeof L === 'undefined') {
      document.getElementById('map').innerHTML = '<div class="fallback"><strong>Map Coordinates Ready</strong><br/>Lat: ${centerLat.toFixed(4)}, Lng: ${centerLng.toFixed(4)}</div>';
    } else {
      var map = L.map('map', { zoomControl: true }).setView([${centerLat}, ${centerLng}], ${pgs.length > 1 ? 12 : 14});
      L.tileLayer('${tileUrl}', { maxZoom: 19, attribution: '' }).addTo(map);
      var markers = ${markersJson};
      var pickerMarker = null;

      markers.forEach(function(m) {
        var icon = L.divIcon({
          className: '',
          html: '<div class="pg-pill">' + m.rent + '</div>',
          iconSize: [58, 26],
          iconAnchor: [29, 13]
        });
        var mk = L.marker([m.lat, m.lng], { icon: icon }).addTo(map);
        mk.bindPopup('<b>' + m.name + '</b><br/>' + m.area);
        mk.on('click', function() {
          window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'select_pg', id: m.id }));
        });
      });

      if (${interactivePicker ? 'true' : 'false'}) {
        pickerMarker = L.marker([${centerLat}, ${centerLng}]).addTo(map);
        map.on('click', function(e) {
          if (pickerMarker) {
            pickerMarker.setLatLng(e.latlng);
          }
          window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'pick_coord',
            lat: Number(e.latlng.lat.toFixed(5)),
            lng: Number(e.latlng.lng.toFixed(5))
          }));
        });
      }
    }
  } catch (err) {
    document.getElementById('map').innerHTML = '<div class="fallback">Map preview (' + ${centerLat.toFixed(4)} + ', ' + ${centerLng.toFixed(4)} + ')</div>';
  }
</script>
</body>
</html>`;
  }, [pgs, centerLat, centerLng, interactivePicker, theme.mode, theme.surfaceElevated, theme.textSecondary]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload.type === 'select_pg' && payload.id && onSelectPg) {
        onSelectPg(payload.id);
      } else if (payload.type === 'pick_coord' && onPickCoordinate) {
        onPickCoordinate(payload.lat, payload.lng);
      }
    } catch {
      // Ignore malformed messages
    }
  };

  return (
    <View style={[styles.container, { height, borderColor: theme.border }]}>
      <WebView
        source={{ html }}
        style={styles.webview}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        nestedScrollEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
