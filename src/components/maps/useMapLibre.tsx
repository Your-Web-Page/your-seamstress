'use client';

/** Shared MapLibre GL initialization hook and status overlay component with theme syncing. */

import { useEffect, useRef, useState, type DependencyList, type RefObject } from 'react';
import { useTheme } from 'next-themes';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { MAP_STYLE_URLS } from '@/lib/maps/map';

/** Lifecycle status of a MapLibre GL map instance. */
export type MapStatus = 'loading' | 'ready' | 'error';

/** Dynamically imported `maplibre-gl` module type. */
type MapLibreModule = typeof import('maplibre-gl');

/** Configuration options for {@link useMapLibre}. */
interface UseMapLibreOptions {
  /** Skip initialization (e.g. when no coordinates are available). */
  enabled?: boolean;
  /** Log prefix for console errors, e.g. `[contact-map]`. */
  logPrefix: string;
  /** Factory that creates the MapLibre map instance and attaches controls/markers. */
  createMap: (
    maplibregl: MapLibreModule,
    container: HTMLDivElement,
    initialStyle: string,
  ) => MapLibreMap;
  /** Optional hook run inside `style.load` after status becomes `ready`. */
  onStyleLoad?: (map: MapLibreMap) => void;
  /** Dependencies that should tear down and re-create the map instance. */
  deps: DependencyList;
}

/**
 * Shared React hook for initializing a MapLibre GL map, syncing light/dark
 * styles with `next-themes`, tracking loading/error status, and cleaning up.
 */
export function useMapLibre({
  enabled = true,
  logPrefix,
  createMap,
  onStyleLoad,
  deps,
}: UseMapLibreOptions): {
  containerRef: RefObject<HTMLDivElement | null>;
  status: MapStatus;
} {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const { resolvedTheme } = useTheme();
  const [status, setStatus] = useState<MapStatus>('loading');

  useEffect(() => {
    if (!enabled) return;

    let disposed = false;
    let map: MapLibreMap | undefined;

    async function initMap() {
      try {
        const maplibregl = await import('maplibre-gl');
        if (disposed || !containerRef.current) return;

        maplibregl.setWorkerUrl(
          new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString(),
        );

        const initialTheme = document.documentElement.classList.contains('dark')
          ? 'dark'
          : 'light';

        map = createMap(maplibregl, containerRef.current, MAP_STYLE_URLS[initialTheme]);

        map.on('style.load', () => {
          if (!disposed) setStatus('ready');
          if (map) onStyleLoad?.(map);
        });

        map.on('error', (event) => {
          console.error(logPrefix, event.error);
        });

        mapRef.current = map;
      } catch (error) {
        console.error(`${logPrefix} unable to load the map`, error);
        if (!disposed) setStatus('error');
      }
    }

    initMap();

    return () => {
      disposed = true;
      mapRef.current = null;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  useEffect(() => {
    if (!mapRef.current || !resolvedTheme) return;
    mapRef.current.setStyle(
      resolvedTheme === 'dark' ? MAP_STYLE_URLS.dark : MAP_STYLE_URLS.light,
    );
  }, [resolvedTheme]);

  return { containerRef, status };
}

/** Loading and error status overlay rendered above a MapLibre canvas before `style.load`. */
export function MapStatusOverlay({
  status,
  loadingText,
  errorText,
}: {
  status: MapStatus;
  loadingText: string;
  errorText: string;
}) {
  if (status === 'ready') return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-muted/80 px-6 text-center backdrop-blur-sm">
      <p className="font-mono text-label font-medium uppercase leading-5 tracking-[0.08em] text-muted-foreground">
        {status === 'error' ? errorText : loadingText}
      </p>
    </div>
  );
}
