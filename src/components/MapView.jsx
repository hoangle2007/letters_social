import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';
import { hasMapboxToken, normalizeLocation } from '../services/mapLocation';

const DEFAULT_CENTER = [106.7009, 10.7769];

function MapView({ onLocationChange, initialLocation = null, className = '' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onLocationChangeRef = useRef(onLocationChange);
  const initialCenterRef = useRef(
    initialLocation && Number.isFinite(Number(initialLocation.lng)) && Number.isFinite(Number(initialLocation.lat))
      ? [Number(initialLocation.lng), Number(initialLocation.lat)]
      : DEFAULT_CENTER,
  );

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
  }, [onLocationChange]);

  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    if (!hasMapboxToken(token) || !containerRef.current || mapRef.current) return undefined;

    const startCenter = initialCenterRef.current;
    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: startCenter,
      zoom: 12,
    });
    const marker = new mapboxgl.Marker({ color: '#e63946' })
      .setLngLat(startCenter)
      .addTo(map);
    const initialLoc = normalizeLocation(startCenter);
    onLocationChangeRef.current?.(initialLoc);

    const resizeTimer = window.setTimeout(() => {
      map.resize();
    }, 120);

    const handleMapClick = (event) => {
      const location = { lng: event.lngLat.lng, lat: event.lngLat.lat };
      marker.setLngLat([location.lng, location.lat]);
      onLocationChangeRef.current?.(location);
    };

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: 'Tìm địa điểm...',
    });
    const handleResult = (event) => {
      const location = normalizeLocation(event.result?.center);
      if (!location) return;
      marker.setLngLat([location.lng, location.lat]);
      onLocationChangeRef.current?.(location);
    };

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.addControl(geocoder, 'top-left');
    map.on('click', handleMapClick);
    geocoder.on('result', handleResult);
    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      window.clearTimeout(resizeTimer);
      map.off('click', handleMapClick);
      geocoder.off('result', handleResult);
      map.removeControl(geocoder);
      marker.remove();
      map.remove();
      markerRef.current = null;
      mapRef.current = null;
    };
  }, [token]);

  if (!hasMapboxToken(token)) {
    return <p className="map-token-alert" role="alert">Chưa cấu hình VITE_MAPBOX_TOKEN.</p>;
  }

  return (
    <div
      ref={containerRef}
      className={`map-container ${className}`.trim()}
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
