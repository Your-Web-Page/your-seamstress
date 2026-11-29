'use client';

import { collapseMapAttribution } from '@/lib/map-attribution';
import { MapStatusOverlay, useMapLibre } from '@/components/useMapLibre';

interface ContactMapCanvasProps {
  address: string;
  brand?: string | null;
  latitude: number;
  longitude: number;
}

/** Interactive MapLibre GL canvas showing the shop pin and navigation controls. */
export function ContactMapCanvas({ address, brand, latitude, longitude }: ContactMapCanvasProps) {
  const place = brand?.trim() || 'Location';

  const { containerRef, status } = useMapLibre({
    logPrefix: '[contact-map]',
    deps: [address, place, latitude, longitude],
    createMap: (maplibregl, container, style) => {
      const map = new maplibregl.Map({
        container,
        // Positron and dark both keep roads and labels legible; CSS tints them rose.
        style,
        center: [longitude, latitude],
        zoom: 15.8,
        minZoom: 12,
        maxZoom: 18,
        cooperativeGestures: true,
        attributionControl: { compact: true },
      });

      map.addControl(
        new maplibregl.NavigationControl({ showCompass: false }),
        'top-right',
      );
      collapseMapAttribution(map);

      const markerElement = document.createElement('div');
      markerElement.className = 'contact-map-marker';
      markerElement.setAttribute('role', 'img');
      markerElement.setAttribute('aria-label', `${place} at ${address}`);

      new maplibregl.Marker({ element: markerElement, anchor: 'center' })
        .setLngLat([longitude, latitude])
        .addTo(map);

      return map;
    },
    onStyleLoad: collapseMapAttribution,
  });

  return (
    <div
      ref={containerRef}
      className="contact-map-canvas absolute inset-0 size-full"
      role="region"
      aria-label={`Interactive map showing ${place} at ${address}`}
      aria-busy={status === 'loading'}
    >
      <MapStatusOverlay
        status={status}
        loadingText="Loading map…"
        errorText="The map could not load. Use the OpenStreetMap link above."
      />
    </div>
  );
}
