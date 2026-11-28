'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { MAP_STYLE_URLS, type ParkingLocation } from '@/lib/map';

type MapStatus = 'loading' | 'ready' | 'error';

interface ParkingMapCanvasProps {
  locations: ParkingLocation[];
}

export function ParkingMapCanvas({ locations }: ParkingMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const { resolvedTheme } = useTheme();
  const [status, setStatus] = useState<MapStatus>('loading');

  useEffect(() => {
    let disposed = false;
    let map: MapLibreMap | undefined;

    async function initMap() {
      if (locations.length === 0) return;

      try {
        const maplibregl = await import('maplibre-gl');
        if (disposed || !containerRef.current) return;

        maplibregl.setWorkerUrl(
          new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString(),
        );

        const first = locations[0];
        const initialTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
        const instance = new maplibregl.Map({
          container: containerRef.current,
          style: MAP_STYLE_URLS[initialTheme],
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
        map = instance;

        const bounds = new maplibregl.LngLatBounds();
        locations.forEach((location, index) => {
          const markerElement = document.createElement('div');
          markerElement.className = 'parking-map-marker';
          markerElement.textContent = String(index + 1);
          markerElement.setAttribute('aria-hidden', 'true');

          new maplibregl.Marker({ element: markerElement, anchor: 'center' })
            .setLngLat([location.longitude, location.latitude])
            .addTo(instance);

          bounds.extend([location.longitude, location.latitude]);
        });

        if (locations.length > 1) {
          instance.fitBounds(bounds, { padding: 64, maxZoom: 17.5, duration: 0 });
        }

        instance.on('style.load', () => {
          if (!disposed) setStatus('ready');
        });

        instance.on('error', (event) => {
          console.error('[parking-map]', event.error);
        });

        mapRef.current = instance;
      } catch (error) {
        console.error('[parking-map] unable to load the map', error);
        if (!disposed) setStatus('error');
      }
    }

    initMap();

    return () => {
      disposed = true;
      mapRef.current = null;
      map?.remove();
    };
  }, [locations]);

  useEffect(() => {
    if (!mapRef.current || !resolvedTheme) return;
    mapRef.current.setStyle(
      resolvedTheme === 'dark' ? MAP_STYLE_URLS.dark : MAP_STYLE_URLS.light,
    );
  }, [resolvedTheme]);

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
      {status !== 'ready' ? (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-muted/80 px-6 text-center backdrop-blur-sm">
          <p className="font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">
            {status === 'error' ? 'The parking map could not load.' : 'Loading parking map…'}
          </p>
        </div>
      ) : null}
    </div>
  );
}
