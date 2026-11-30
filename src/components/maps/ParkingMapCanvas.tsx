'use client';

/** Non-interactive MapLibre GL canvas component for displaying numbered parking pins. */

import type { ParkingLocation } from '@your-web-page/yourweb-core/lib/maps/map';
import { MapStatusOverlay, useMapLibre } from '@/components/maps/useMapLibre';

/** Props for the {@link ParkingMapCanvas} component. */
interface ParkingMapCanvasProps {
  locations: ParkingLocation[];
}

/** Non-interactive MapLibre GL canvas plotting numbered nearby parking pins. */
export function ParkingMapCanvas({ locations }: ParkingMapCanvasProps) {
  const { containerRef, status } = useMapLibre({
    enabled: locations.length > 0,
    logPrefix: '[parking-map]',
    deps: [locations],
    createMap: (maplibregl, container, style) => {
      const first = locations[0];
      const map = new maplibregl.Map({
        container,
        style,
        center: [first.longitude, first.latitude],
        zoom: 17,
        minZoom: 12,
        maxZoom: 18,
        // A display-only map: MapLibre installs no gesture, keyboard or
        // touch handlers, and the canvas is also pointer-events:none in CSS.
        interactive: false,
        attributionControl: false,
        dragPan: false,
        dragRotate: false,
        scrollZoom: false,
        boxZoom: false,
        doubleClickZoom: false,
        keyboard: false,
        touchZoomRotate: false,
        touchPitch: false,
      });

      const bounds = new maplibregl.LngLatBounds();
      locations.forEach((location, index) => {
        const markerElement = document.createElement('div');
        markerElement.className = 'parking-map-marker';
        markerElement.textContent = String(index + 1);
        markerElement.setAttribute('aria-hidden', 'true');

        new maplibregl.Marker({ element: markerElement, anchor: 'center' })
          .setLngLat([location.longitude, location.latitude])
          .addTo(map);

        bounds.extend([location.longitude, location.latitude]);
      });

      if (locations.length > 1) {
        map.fitBounds(bounds, { padding: 64, maxZoom: 17.5, duration: 0 });
      }

      return map;
    },
  });

  return (
    <div
      ref={containerRef}
      aria-busy={status === 'loading'}
      aria-label={`Fixed map showing ${locations.length} parking ${
        locations.length === 1 ? 'location' : 'locations'
      }. This map cannot be moved.`}
      className="contact-map-canvas parking-map-canvas absolute inset-0 size-full"
      role="img"
      tabIndex={-1}
    >
      <MapStatusOverlay
        status={status}
        loadingText="Loading parking map…"
        errorText="The parking map could not load."
      />
    </div>
  );
}
