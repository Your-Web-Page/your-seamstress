'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { MAP_LOCATION, MAP_STYLE_URLS } from '@/lib/map';

type MapStatus = 'loading' | 'ready' | 'error';

export function ContactMapCanvas({ address }: { address: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const renderedStyleRef = useRef<string | null>(null);
  const { resolvedTheme } = useTheme();
  const [status, setStatus] = useState<MapStatus>('loading');
  const themeStyle = resolvedTheme === 'dark' ? MAP_STYLE_URLS.dark : MAP_STYLE_URLS.light;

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

        const initialStyle = document.documentElement.classList.contains('dark')
          ? MAP_STYLE_URLS.dark
          : MAP_STYLE_URLS.light;
        renderedStyleRef.current = initialStyle;

        map = new maplibregl.Map({
          container: containerRef.current,
          style: initialStyle,
          center: [MAP_LOCATION.longitude, MAP_LOCATION.latitude],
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

        const markerElement = document.createElement('div');
        markerElement.className = 'contact-map-marker';
        markerElement.setAttribute('role', 'img');
        markerElement.setAttribute('aria-label', `Your Seamstress at ${address}`);

        new maplibregl.Marker({ element: markerElement, anchor: 'center' })
          .setLngLat([MAP_LOCATION.longitude, MAP_LOCATION.latitude])
          .addTo(map);

        map.on('style.load', () => {
          if (!disposed) setStatus('ready');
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
      renderedStyleRef.current = null;
      map?.remove();
    };
  }, [address]);

  useEffect(() => {
    if (!resolvedTheme || renderedStyleRef.current === themeStyle) return;
    renderedStyleRef.current = themeStyle;
    mapRef.current?.setStyle(themeStyle);
  }, [resolvedTheme, themeStyle]);

  return (
    <div
      ref={containerRef}
      className="contact-map-canvas absolute inset-0 size-full"
      role="region"
      aria-label={`Interactive map showing Your Seamstress at ${address}`}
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
