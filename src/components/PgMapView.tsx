import React, { useMemo, useState } from 'react';
import {
  GestureResponderEvent,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { hapticSelect, hapticTap } from '../services/haptics';
import { RADIUS } from '../theme/tokens';
import { PgHostel } from '../types/models';
import { formatRentRange } from '../utils/validation';

interface PgMapViewProps {
  pgs: PgHostel[];
  centerLat: number;
  centerLng: number;
  height?: number;
  interactivePicker?: boolean;
  onSelectPg?: (pgId: string) => void;
  onPickCoordinate?: (lat: number, lng: number) => void;
}

const VIEW_W = 360;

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
  const [zoom, setZoom] = useState(1);
  const [focusedPgId, setFocusedPgId] = useState<string | null>(pgs[0]?.id ?? null);
  const [containerWidth, setContainerWidth] = useState(VIEW_W);

  const bounds = useMemo(() => {
    const lats = [centerLat, ...pgs.map((p) => p.latitude)].filter((v) => v !== 0);
    const lngs = [centerLng, ...pgs.map((p) => p.longitude)].filter((v) => v !== 0);
    const baseLat = lats.length ? lats.reduce((a, b) => a + b, 0) / lats.length : 12.98;
    const baseLng = lngs.length ? lngs.reduce((a, b) => a + b, 0) / lngs.length : 80.2;

    const maxLatDiff = Math.max(0.04, ...lats.map((v) => Math.abs(v - baseLat) * 1.45));
    const maxLngDiff = Math.max(0.04, ...lngs.map((v) => Math.abs(v - baseLng) * 1.45));
    const span = Math.max(maxLatDiff, maxLngDiff) / zoom;

    return {
      minLat: baseLat - span,
      maxLat: baseLat + span,
      minLng: baseLng - span,
      maxLng: baseLng + span,
      centerLat: baseLat,
      centerLng: baseLng,
    };
  }, [pgs, centerLat, centerLng, zoom]);

  const project = (lat: number, lng: number) => {
    const xPct = (lng - bounds.minLng) / Math.max(0.0001, bounds.maxLng - bounds.minLng);
    const yPct = 1 - (lat - bounds.minLat) / Math.max(0.0001, bounds.maxLat - bounds.minLat);
    return {
      x: Math.max(24, Math.min(containerWidth - 24, xPct * containerWidth)),
      y: Math.max(24, Math.min(height - 24, yPct * height)),
    };
  };

  const handleMapTap = (e: GestureResponderEvent) => {
    if (!interactivePicker || !onPickCoordinate) return;
    const { locationX, locationY } = e.nativeEvent;
    const xPct = Math.max(0, Math.min(1, locationX / Math.max(1, containerWidth)));
    const yPct = Math.max(0, Math.min(1, locationY / Math.max(1, height)));
    const pickedLng = bounds.minLng + xPct * (bounds.maxLng - bounds.minLng);
    const pickedLat = bounds.minLat + (1 - yPct) * (bounds.maxLat - bounds.minLat);
    hapticTap();
    onPickCoordinate(Number(pickedLat.toFixed(5)), Number(pickedLng.toFixed(5)));
  };

  const focusedPg = useMemo(
    () => pgs.find((p) => p.id === focusedPgId) ?? pgs[0] ?? null,
    [pgs, focusedPgId]
  );

  const openExternalMaps = (lat: number, lng: number, label: string) => {
    hapticTap();
    const url =
      Platform.OS === 'ios'
        ? `https://maps.apple.com/?ll=${lat},${lng}&q=${encodeURIComponent(label)}`
        : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Linking.openURL(url).catch(() => undefined);
  };

  const mapBg = theme.mode === 'dark' ? '#0F221C' : '#E7F2EC';
  const gridStroke = theme.mode === 'dark' ? '#1B3A2F' : '#CEE3D7';
  const roadStroke = theme.mode === 'dark' ? '#254C3E' : '#FFFFFF';
  const waterFill = theme.mode === 'dark' ? '#0C2D36' : '#CFEBF7';
  const labelFill = theme.mode === 'dark' ? '#6D9587' : '#587A6D';

  const centerPoint = project(centerLat || bounds.centerLat, centerLng || bounds.centerLng);

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      style={[styles.container, { height, borderColor: theme.border, backgroundColor: mapBg }]}
    >
      <View style={StyleSheet.absoluteFill} onTouchEnd={handleMapTap}>
        <Svg width={containerWidth} height={height}>
          <Rect x={0} y={0} width={containerWidth} height={height} fill={mapBg} />

          {/* Coastal Bay strip along eastern edge */}
          <Path
            d={`M ${containerWidth * 0.87} 0 Q ${containerWidth * 0.83} ${height * 0.5} ${
              containerWidth * 0.88
            } ${height} L ${containerWidth} ${height} L ${containerWidth} 0 Z`}
            fill={waterFill}
          />

          {/* Urban grid lines */}
          {[0.2, 0.4, 0.6, 0.8].map((r) => (
            <React.Fragment key={`g-${r}`}>
              <Line
                x1={0}
                y1={height * r}
                x2={containerWidth}
                y2={height * r}
                stroke={gridStroke}
                strokeWidth={1}
              />
              <Line
                x1={containerWidth * r}
                y1={0}
                x2={containerWidth * r}
                y2={height}
                stroke={gridStroke}
                strokeWidth={1}
              />
            </React.Fragment>
          ))}

          {/* Arterial corridors */}
          <Path
            d={`M 0 ${height * 0.72} Q ${containerWidth * 0.42} ${height * 0.45} ${
              containerWidth * 0.85
            } ${height * 0.16}`}
            stroke={roadStroke}
            strokeWidth={5}
            fill="none"
          />
          <Path
            d={`M ${containerWidth * 0.18} 0 Q ${containerWidth * 0.48} ${height * 0.52} ${
              containerWidth * 0.72
            } ${height}`}
            stroke={roadStroke}
            strokeWidth={4}
            fill="none"
          />

          {/* Radar proximity rings around selected/center point */}
          <Circle
            cx={centerPoint.x}
            cy={centerPoint.y}
            r={Math.min(containerWidth, height) * 0.28}
            stroke={theme.primary}
            strokeOpacity={0.22}
            strokeDasharray="5 4"
            fill={theme.primary}
            fillOpacity={0.05}
          />
          <Circle
            cx={centerPoint.x}
            cy={centerPoint.y}
            r={6}
            fill={interactivePicker ? theme.danger : theme.primary}
            stroke="#FFFFFF"
            strokeWidth={2}
          />

          <SvgText
            x={12}
            y={20}
            fill={labelFill}
            fontSize={10}
            fontWeight="bold"
          >
            {interactivePicker ? 'TAP ANYWHERE TO SET PG PIN' : 'INTERACTIVE VECTOR MAP'}
          </SvgText>
        </Svg>

        {/* Interactive Rent Pill Markers */}
        {pgs.map((pg) => {
          const pt = project(pg.latitude, pg.longitude);
          const isFocused = focusedPg?.id === pg.id;
          return (
            <TouchableOpacity
              key={pg.id}
              onPress={() => {
                hapticSelect();
                setFocusedPgId(pg.id);
              }}
              activeOpacity={0.85}
              style={[
                styles.markerPill,
                {
                  left: Math.max(8, Math.min(containerWidth - 78, pt.x - 32)),
                  top: Math.max(24, Math.min(height - 90, pt.y - 14)),
                  backgroundColor: isFocused ? theme.primaryDark : theme.primary,
                  borderColor: isFocused ? '#FDE68A' : '#FFFFFF',
                  transform: [{ scale: isFocused ? 1.08 : 1 }],
                },
              ]}
            >
              <Text style={styles.markerText}>
                ₹{(pg.rentMin / 1000).toFixed(1).replace('.0', '')}k
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Top-right Zoom & External Maps controls */}
      <View style={styles.controlsCol}>
        <TouchableOpacity
          onPress={() => {
            hapticTap();
            setZoom((z) => Math.min(2.4, Number((z + 0.4).toFixed(1))));
          }}
          style={[styles.ctrlBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Ionicons name="add" size={16} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            hapticTap();
            setZoom((z) => Math.max(0.7, Number((z - 0.4).toFixed(1))));
          }}
          style={[styles.ctrlBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Ionicons name="remove" size={16} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Focused PG Floating Mini-Card */}
      {!interactivePicker && focusedPg ? (
        <View
          style={[
            styles.miniCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => {
              hapticTap();
              onSelectPg?.(focusedPg.id);
            }}
          >
            <Text style={[styles.miniName, { color: theme.text }]} numberOfLines={1}>
              {focusedPg.name}
            </Text>
            <Text style={[styles.miniMeta, { color: theme.textSecondary }]} numberOfLines={1}>
              {focusedPg.area} • {formatRentRange(focusedPg.rentMin, focusedPg.rentMax)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              openExternalMaps(focusedPg.latitude, focusedPg.longitude, focusedPg.name)
            }
            style={[styles.extMapBtn, { backgroundColor: theme.surfaceElevated }]}
          >
            <Ionicons name="navigate" size={15} color={theme.primary} />
          </TouchableOpacity>

          {onSelectPg ? (
            <TouchableOpacity
              onPress={() => {
                hapticTap();
                onSelectPg(focusedPg.id);
              }}
              style={[styles.openBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.openBtnText}>View</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  markerPill: {
    position: 'absolute',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  markerText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  controlsCol: {
    position: 'absolute',
    top: 10,
    right: 10,
    gap: 6,
  },
  ctrlBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  miniCard: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  miniName: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  miniMeta: {
    fontSize: 11.5,
    marginTop: 1,
  },
  extMapBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  openBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
  },
  openBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
