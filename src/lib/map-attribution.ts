import type { Map as MapLibreMap } from 'maplibre-gl';

/**
 * MapLibre opens its compact attribution on the first render. Close it once so
 * the required credits sit behind the info button until a reader asks for them.
 * Re-running the cleanup is safe: only the first compact render adds the class.
 */
export function collapseMapAttribution(map: MapLibreMap): void {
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
