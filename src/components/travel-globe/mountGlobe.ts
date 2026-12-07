import createGlobe from "cobe";
import { countriesWithPhotos, visitedCountries, type CountryCode } from "@/content/travel";
import { MARKER_ELEVATION, phiFacing, projectLocation } from "./projection";

const ACCENT_RGB: [number, number, number] = [0.159, 0.13, 0.106];
const PRIMARY_RGB: [number, number, number] = [0.923, 0.751, 0.482];
const BACKGROUND_RGB: [number, number, number] = [0.08, 0.06, 0.044];

const THETA = 0.25;
const START_PHI = phiFacing(-30);
const AUTO_ROTATION = 0.0018;
const CLICK_SLOP_PX = 6;
const TOUCH_TARGET_PX = 44;
const HIT_RADIUS_PX = TOUCH_TARGET_PX / 2;

export type MountedGlobe = {
  setRunning: (running: boolean) => void;
  destroy: () => void;
};

export function mountGlobe({
  canvas,
  onReady,
  onSelect,
}: {
  canvas: HTMLCanvasElement;
  onReady: () => void;
  onSelect: (country: CountryCode) => void;
}): MountedGlobe {
  const size = canvas.clientWidth;
  let phi = START_PHI;
  let drag: { pointerId: number; startX: number; startPhi: number; moved: boolean } | null = null;
  let frame = 0;
  let running = false;
  let revealFrame = 0;

  const host = canvas.parentElement;
  const globe = createGlobe(canvas, {
    width: size,
    height: size,
    devicePixelRatio: Math.min(window.devicePixelRatio, 2),
    phi,
    theta: THETA,
    dark: 0,
    diffuse: 1.2,
    mapSamples: 16000,
    mapBrightness: 6,
    baseColor: ACCENT_RGB,
    markerColor: PRIMARY_RGB,
    glowColor: BACKGROUND_RGB,
    markerElevation: MARKER_ELEVATION,
    markers: visitedCountries.map(({ location }) => ({ location, size: 0.035 })),
  });
  const wrapper = canvas.parentElement === host ? null : canvas.parentElement;

  const resizeObserver = new ResizeObserver(() => {
    globe.update({ width: canvas.clientWidth, height: canvas.clientWidth });
  });
  resizeObserver.observe(canvas);

  function render(): void {
    if (!drag) phi += AUTO_ROTATION;
    globe.update({ phi });
    frame = requestAnimationFrame(render);
  }

  function countryAt(event: PointerEvent): CountryCode | undefined {
    const rect = canvas.getBoundingClientRect();
    let nearest: { code: CountryCode; distance: number } | undefined;
    for (const { code, location } of visitedCountries) {
      if (!countriesWithPhotos.has(code)) continue;
      const point = projectLocation(location, { phi, theta: THETA });
      if (!point.visible) continue;
      const distance = Math.hypot(
        point.x * rect.width - (event.clientX - rect.left),
        point.y * rect.height - (event.clientY - rect.top),
      );
      if (distance <= HIT_RADIUS_PX && (!nearest || distance < nearest.distance)) {
        nearest = { code, distance };
      }
    }
    return nearest?.code;
  }

  function onPointerDown(event: PointerEvent): void {
    drag = { pointerId: event.pointerId, startX: event.clientX, startPhi: phi, moved: false };
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
  }

  function onPointerMove(event: PointerEvent): void {
    if (!drag) {
      canvas.style.cursor = countryAt(event) ? "pointer" : "grab";
      return;
    }
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > CLICK_SLOP_PX) drag.moved = true;
    phi = drag.startPhi + (dx / canvas.clientWidth) * Math.PI;
  }

  function onPointerUp(event: PointerEvent): void {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const wasClick = !drag.moved;
    drag = null;
    canvas.style.cursor = "grab";
    if (!wasClick) return;
    const country = countryAt(event);
    if (country) onSelect(country);
  }

  function onPointerCancel(): void {
    drag = null;
    canvas.style.cursor = "grab";
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerCancel);
  revealFrame = requestAnimationFrame(onReady);

  return {
    setRunning(next) {
      if (next === running) return;
      running = next;
      if (running) frame = requestAnimationFrame(render);
      else cancelAnimationFrame(frame);
    },
    destroy() {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(revealFrame);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      globe.destroy();
      wrapper?.replaceWith(canvas);
    },
  };
}
