'use client';

/** Interactive MapLibre GL canvas component for displaying the business location pin. */

import { MapStatusOverlay, useMapLibre } from '@/components/maps/useMapLibre';

import type { Map as MapLibreMap } from 'maplibre-gl';

/**
 * MapLibre opens its compact attribution on the first render. Close it once so
 * the required credits sit behind the info button until a reader asks for them.
 * Re-running the cleanup is safe: only the first compact render adds the class.
 */
function collapseMapAttribution(map: MapLibreMap): void {
  const collapse = () => {
    const control = map
      .getContainer()
      .querySelector<HTMLDetailsElement>('.maplibregl-ctrl-attrib');
    if (!control) return;
    control.removeAttribute('open');
    control.classList.remove('maplibregl-compact-show');
  };

  collapse();
  requestAnimationFrame(collapse);
  map.once('idle', collapse);
}

/** Props for the {@link ContactMapCanvas} component. */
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
