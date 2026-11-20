import axios from 'axios';
import { getApiBaseUrl } from './config';

const DEVICE_KEY = 'menuqr-device-id';
const claimedViews = new Set<string>();

function getOrCreateDeviceId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = localStorage.getItem(DEVICE_KEY);
    if (existing && /^[A-Za-z0-9-]{8,80}$/.test(existing)) return existing;
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(DEVICE_KEY, id);
    return id;
  } catch {
    return null;
  }
}

/** Una sola vez por pestaña y destino. El cambio de idioma reutiliza la misma pestaña. */
function claimView(scope: string): boolean {
  if (claimedViews.has(scope)) return false;
  const key = `menuqr-view:${scope}`;
  try {
    if (sessionStorage.getItem(key) === '1') {
      claimedViews.add(scope);
      return false;
    }
  } catch {
    /* modo privado: el set en memoria evita el doble envío de esta carga */
  }
  claimedViews.add(scope);
  return true;
}

function rememberView(scope: string) {
  try {
    sessionStorage.setItem(`menuqr-view:${scope}`, '1');
  } catch {
    /* ignore */
  }
}

async function postView(scope: string, body: Record<string, unknown>) {
  if (!claimView(scope)) return;
  const deviceId = getOrCreateDeviceId();
  if (!deviceId) {
    claimedViews.delete(scope);
    return;
  }
  try {
    await axios.post(`${getApiBaseUrl()}/tracking/menu-view`, { ...body, deviceId });
    rememberView(scope);
  } catch {
    claimedViews.delete(scope);
  }
}

/** Apertura de la ficha pública del comercio (`/r/:slug`). */
export function trackRestaurantView(restaurantId: string) {
  if (!restaurantId) return;
  void postView(`restaurant:${restaurantId}`, { restaurantId });
}

/** Apertura de una carta. `qr` marca el escaneo cuando la URL trae el parámetro del código. */
export function trackMenuView(input: {
  menuId: string;
  restaurantId?: string;
  qr?: boolean;
  qrCodeId?: string;
}) {
  if (!input.menuId) return;
  void postView(`menu:${input.menuId}`, {
    menuId: input.menuId,
    restaurantId: input.restaurantId,
    qr: input.qr === true,
    ...(input.qrCodeId ? { qrCodeId: input.qrCodeId } : {}),
  });
}
