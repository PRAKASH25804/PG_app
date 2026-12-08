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
import Svg, { Circle, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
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

    const maxLatDiff = Math.max(0.038, ...lats.map((v) => Math.abs(v - baseLat) * 1.45));
    const maxLngDiff = Math.max(0.038, ...lngs.map((v) => Math.abs(v - baseLng) * 1.45));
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

  const isDark = theme.mode === 'dark';
  const landBg = isDark ? '#111D19' : '#F3F4EF';
  const blockFill = isDark ? '#172721' : '#E7EAE3';
  const parkFill = isDark ? '#163829' : '#D4EDD9';
  const waterFill = isDark ? '#0E2E3B' : '#BDE3F2';
  const mainRoad = isDark ? '#29483D' : '#FFFFFF';
  const highwayCasing = isDark ? '#1D372E' : '#F8DCA5';
  const secondaryStreet = isDark ? '#1D332B' : '#FAFAF7';
  const labelFill = isDark ? '#7EA698' : '#73827C';

  const w = containerWidth;
  const h = height;
  const centerPoint = project(centerLat || bounds.centerLat, centerLng || bounds.centerLng);

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      style={[styles.container, { height, borderColor: theme.border, backgroundColor: landBg }]}
    >
      <View style={StyleSheet.absoluteFill} onTouchEnd={handleMapTap}>
        <Svg width={w} height={h}>
          {/* Base city terrain */}
          <Rect x={0} y={0} width={w} height={h} fill={landBg} />

          {/* Urban neighborhood blocks */}
          <Polygon
            points={`${w * 0.06},${h * 0.14} ${w * 0.34},${h * 0.11} ${w * 0.38},${h * 0.38} ${w * 0.08},${h * 0.42}`}
            fill={blockFill}
          />
          <Polygon
            points={`${w * 0.42},${h * 0.08} ${w * 0.78},${h * 0.12} ${w * 0.74},${h * 0.41} ${w * 0.44},${h * 0.37}`}
            fill={blockFill}
          />
          <Polygon
            points={`${w * 0.12},${h * 0.52} ${w * 0.48},${h * 0.49} ${w * 0.51},${h * 0.84} ${w * 0.14},${h * 0.88}`}
            fill={blockFill}
          />
          <Polygon
            points={`${w * 0.54},${h * 0.54} ${w * 0.81},${h * 0.48} ${w * 0.83},${h * 0.82} ${w * 0.56},${h * 0.86}`}
            fill={blockFill}
          />

          {/* Green parks & campus zones (Guindy National Park / Adyar Greenery) */}
          <Path
            d={`M ${w * 0.36} ${h * 0.25} Q ${w * 0.52} ${h * 0.18} ${w * 0.62} ${h * 0.31} Q ${w * 0.58} ${h * 0.44} ${w * 0.40} ${h * 0.40} Z`}
            fill={parkFill}
          />
          <Path
            d={`M ${w * 0.05} ${h * 0.66} Q ${w * 0.20} ${h * 0.59} ${w * 0.24} ${h * 0.75} Q ${w * 0.14} ${h * 0.85} ${w * 0.05} ${h * 0.79} Z`}
            fill={parkFill}
          />

          {/* Curved Bay coastline & Adyar river */}
          <Path
            d={`M ${w * 0.88} 0 C ${w * 0.84} ${h * 0.35}, ${w * 0.91} ${h * 0.65}, ${w * 0.86} ${h} L ${w} ${h} L ${w} 0 Z`}
            fill={waterFill}
          />
          <Path
            d={`M 0 ${h * 0.56} C ${w * 0.28} ${h * 0.53}, ${w * 0.55} ${h * 0.62}, ${w * 0.88} ${h * 0.46}`}
            stroke={waterFill}
            strokeWidth={7}
            fill="none"
          />

          {/* Secondary curved neighborhood streets */}
          <Path
            d={`M ${w * 0.1} 0 Q ${w * 0.22} ${h * 0.45} ${w * 0.16} ${h}`}
            stroke={secondaryStreet}
            strokeWidth={3}
            fill="none"
          />
          <Path
            d={`M ${w * 0.66} 0 Q ${w * 0.58} ${h * 0.5} ${w * 0.71} ${h}`}
            stroke={secondaryStreet}
            strokeWidth={3}
            fill="none"
          />
          <Path
            d={`M 0 ${h * 0.28} Q ${w * 0.45} ${h * 0.22} ${w * 0.86} ${h * 0.32}`}
            stroke={secondaryStreet}
            strokeWidth={3}
            fill="none"
          />

          {/* Primary Highway / Arterial Corridor (casing + inner road) */}
          <Path
            d={`M 0 ${h * 0.78} C ${w * 0.32} ${h * 0.62}, ${w * 0.55} ${h * 0.36}, ${w * 0.86} ${h * 0.14}`}
            stroke={highwayCasing}
            strokeWidth={8}
            fill="none"
          />
          <Path
            d={`M 0 ${h * 0.78} C ${w * 0.32} ${h * 0.62}, ${w * 0.55} ${h * 0.36}, ${w * 0.86} ${h * 0.14}`}
            stroke={mainRoad}
            strokeWidth={4.5}
            fill="none"
          />
          <Path
            d={`M ${w * 0.28} 0 C ${w * 0.38} ${h * 0.35}, ${w * 0.46} ${h * 0.68}, ${w * 0.56} ${h}`}
            stroke={highwayCasing}
            strokeWidth={7}
            fill="none"
          />
          <Path
            d={`M ${w * 0.28} 0 C ${w * 0.38} ${h * 0.35}, ${w * 0.46} ${h * 0.68}, ${w * 0.56} ${h}`}
            stroke={mainRoad}
            strokeWidth={4}
            fill="none"
          />

          {/* Subtle district watermark labels */}
          <SvgText x={w * 0.14} y={h * 0.22} fill={labelFill} fontSize={9.5} fontWeight="600">
            ANNA NAGAR
          </SvgText>
          <SvgText x={w * 0.46} y={h * 0.34} fill={labelFill} fontSize={9.5} fontWeight="600">
            GUINDY
          </SvgText>
          <SvgText x={w * 0.63} y={h * 0.63} fill={labelFill} fontSize={9.5} fontWeight="600">
            OMR
          </SvgText>
          <SvgText x={w * 0.18} y={h * 0.82} fill={labelFill} fontSize={9.5} fontWeight="600">
            PALLAVARAM
          </SvgText>

          {/* Proximity radius pulse around target */}
          <Circle
            cx={centerPoint.x}
            cy={centerPoint.y}
            r={Math.min(w, h) * 0.24}
            stroke={theme.primary}
            strokeOpacity={0.28}
            strokeDasharray="4 4"
            fill={theme.primary}
            fillOpacity={0.07}
          />
          <Circle
            cx={centerPoint.x}
            cy={centerPoint.y}
            r={6.5}
            fill={interactivePicker ? theme.danger : '#2563EB'}
            stroke="#FFFFFF"
            strokeWidth={2.5}
          />
        </Svg>

        {interactivePicker ? (
          <View style={[styles.pickerHint, { backgroundColor: theme.surface }]}>
            <Ionicons name="location" size={13} color={theme.danger} />
            <Text style={[styles.pickerHintText, { color: theme.text }]}>
              Tap anywhere on map to move PG pin
            </Text>
          </View>
        ) : null}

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
                  left: Math.max(8, Math.min(w - 78, pt.x - 30)),
                  top: Math.max(18, Math.min(h - 90, pt.y - 15)),
                  backgroundColor: isFocused ? theme.primaryDark : theme.surface,
                  borderColor: isFocused ? '#FDE68A' : theme.primary,
                  transform: [{ scale: isFocused ? 1.1 : 1 }],
                },
              ]}
            >
              <Text
                style={[
                  styles.markerText,
                  { color: isFocused ? '#FFFFFF' : theme.primary },
                ]}
              >
                ₹{(pg.rentMin / 1000).toFixed(1).replace('.0', '')}k
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Top-right Zoom controls */}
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
  pickerHint: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    elevation: 2,
  },
  pickerHintText: { fontSize: 11, fontWeight: '700' },
  markerPill: {
    position: 'absolute',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1.8,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  markerText: {
    fontSize: 11.5,
    fontWeight: '900',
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
    elevation: 3,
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
    elevation: 6,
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
