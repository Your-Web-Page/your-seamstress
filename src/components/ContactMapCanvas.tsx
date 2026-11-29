'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { collapseMapAttribution } from '@/lib/map-attribution';
import { MAP_STYLE_URLS } from '@/lib/map';

type MapStatus = 'loading' | 'ready' | 'error';

interface ContactMapCanvasProps {
  address: string;
  brand?: string | null;
  latitude: number;
  longitude: number;
}

export function ContactMapCanvas({ address, brand, latitude, longitude }: ContactMapCanvasProps) {
  const place = brand?.trim() || 'Location';
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const { resolvedTheme } = useTheme();
  const [status, setStatus] = useState<MapStatus>('loading');

  useEffect(() => {
    let disposed = false;
    let map: MapLibreMap | undefined;

    async function initMap() {
      try {
        const maplibregl = await import('maplibre-gl');
        if (disposed || !containerRef.current) return;

        maplibregl.setWorkerUrl(
          new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString(),
        );

        const initialTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

        map = new maplibregl.Map({
          container: containerRef.current,
          // Positron and dark both keep roads and labels legible; CSS tints them rose.
          style: MAP_STYLE_URLS[initialTheme],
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

        map.on('style.load', () => {
          if (!disposed) setStatus('ready');
          if (map) collapseMapAttribution(map);
        });

        map.on('error', (event) => {
          console.error('[contact-map]', event.error);
        });

        mapRef.current = map;
      } catch (error) {
        console.error('[contact-map] unable to load the map', error);
        if (!disposed) setStatus('error');
      }
    }

    initMap();

    return () => {
      disposed = true;
      mapRef.current = null;
      map?.remove();
    };
  }, [address, place, latitude, longitude]);

  useEffect(() => {
    if (!mapRef.current || !resolvedTheme) return;
    mapRef.current.setStyle(
      resolvedTheme === 'dark' ? MAP_STYLE_URLS.dark : MAP_STYLE_URLS.light,
    );
  }, [resolvedTheme]);

  return (
    <div
      ref={containerRef}
      className="contact-map-canvas absolute inset-0 size-full"
      role="region"
      aria-label={`Interactive map showing ${place} at ${address}`}
      aria-busy={status === 'loading'}
    >
      {status !== 'ready' ? (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-muted/80 px-6 text-center backdrop-blur-sm">
          <p className="font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">
            {status === 'error'
              ? 'The map could not load. Use the OpenStreetMap link above.'
              : 'Loading map…'}
          </p>
        </div>
      ) : null}
    </div>
  );
}
