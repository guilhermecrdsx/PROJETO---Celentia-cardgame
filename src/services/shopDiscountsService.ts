import { useEffect, useState } from 'react';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { isAdminUser } from './patchNotesService';
import { getInMemoryAuthToken } from './accountApi';
import {
  DEFAULT_SHOP_DISCOUNTS_CONFIG,
  sanitizeShopDiscountsConfig,
  type ShopDiscountRule,
  type ShopDiscountsConfig,
} from '../data/shopDiscounts';

let cachedShopDiscounts: ShopDiscountsConfig = { ...DEFAULT_SHOP_DISCOUNTS_CONFIG };
let cachedUpdatedAtMs = 0;
const discountListeners = new Set<(config: ShopDiscountsConfig) => void>();

function notifyDiscountListeners(next: ShopDiscountsConfig, incomingUpdatedAtMs?: number) {
  if (
    typeof incomingUpdatedAtMs === 'number' &&
    incomingUpdatedAtMs > 0 &&
    cachedUpdatedAtMs > 0 &&
    incomingUpdatedAtMs < cachedUpdatedAtMs
  ) {
    return;
  }
  if (typeof incomingUpdatedAtMs === 'number' && incomingUpdatedAtMs > cachedUpdatedAtMs) {
    cachedUpdatedAtMs = incomingUpdatedAtMs;
  }
  cachedShopDiscounts = sanitizeShopDiscountsConfig(next);
  discountListeners.forEach((cb) => cb(cachedShopDiscounts));
}

export function getCachedShopDiscounts(): ShopDiscountsConfig {
  return cachedShopDiscounts;
}

export async function fetchServerShopDiscounts(): Promise<ShopDiscountsConfig> {
  try {
    const res = await fetch('/api/config/shop-discounts', { cache: 'no-store' });
    if (!res.ok) return cachedShopDiscounts;
    const data = await res.json();
    const serverUpdatedAtMs =
      typeof data?.updatedAtMs === 'number' ? data.updatedAtMs : 0;
    if (serverUpdatedAtMs > 0 || cachedUpdatedAtMs === 0) {
      const parsed = sanitizeShopDiscountsConfig(data?.config);
      notifyDiscountListeners(parsed, serverUpdatedAtMs);
      return parsed;
    }
    return cachedShopDiscounts;
  } catch {
    return cachedShopDiscounts;
  }
}

async function resolveAdminAuthToken(forceRefresh = false): Promise<string | null> {
  const storedJwt =
    typeof window !== 'undefined'
      ? window.localStorage?.getItem('celentia_jwt_token')
      : null;
  if (auth.currentUser && (!storedJwt || forceRefresh)) {
    try {
      return await auth.currentUser.getIdToken(forceRefresh);
    } catch {
      // fallback
    }
  }
  const memToken = getInMemoryAuthToken() || storedJwt;
  if (memToken) return memToken;
  if (auth.currentUser) {
    try {
      return await auth.currentUser.getIdToken(forceRefresh);
    } catch {
      return null;
    }
  }
  return null;
}

export async function saveShopDiscountsConfig(
  rules: ShopDiscountRule[]
): Promise<{ config: ShopDiscountsConfig; syncedFirestore: boolean }> {
  const cleanConfig = sanitizeShopDiscountsConfig({ rules });

  const sendSaveRequest = async (forceRefreshToken: boolean) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = await resolveAdminAuthToken(forceRefreshToken);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return fetch('/api/admin/shop-discounts', {
      method: 'PUT',
      headers,
      body: JSON.stringify({ rules: cleanConfig.rules }),
    });
  };

  let res = await sendSaveRequest(false);
  if (res.status === 401 && auth.currentUser) {
    res = await sendSaveRequest(true);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Não foi possível salvar os descontos da loja.');
  }

  const savedConfig = sanitizeShopDiscountsConfig(data.config ?? cleanConfig);
  const savedUpdatedAtMs =
    typeof data.updatedAtMs === 'number' ? data.updatedAtMs : Date.now();
  notifyDiscountListeners(savedConfig, savedUpdatedAtMs);

  let syncedFirestore = false;
  const firebaseUser = auth.currentUser;
  if (isAdminUser(firebaseUser) && firebaseUser) {
    const path = 'game_config/shop_discounts';
    try {
      await setDoc(doc(db, 'game_config', 'shop_discounts'), {
        rules: savedConfig.rules,
        updatedAt: serverTimestamp(),
        updatedBy: firebaseUser.uid,
      });
      syncedFirestore = true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  return { config: savedConfig, syncedFirestore };
}

export function useShopDiscounts() {
  const [config, setConfig] = useState<ShopDiscountsConfig>(cachedShopDiscounts);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    const handleCacheUpdate = (next: ShopDiscountsConfig) => {
      if (active) setConfig(next);
    };
    discountListeners.add(handleCacheUpdate);

    void fetchServerShopDiscounts().finally(() => {
      if (active) setLoading(false);
    });

    const configRef = doc(db, 'game_config', 'shop_discounts');
    const unsubscribe = onSnapshot(
      configRef,
      (snap) => {
        if (!active) return;
        if (snap.exists()) {
          const snapData = snap.data();
          const snapUpdatedAtMs =
            typeof snapData?.updatedAt?.toMillis === 'function'
              ? snapData.updatedAt.toMillis()
              : 0;
          const parsed = sanitizeShopDiscountsConfig(snapData);
          notifyDiscountListeners(parsed, snapUpdatedAtMs || Date.now());
        }
        setLoading(false);
      },
      () => {
        if (active) setLoading(false);
      }
    );

    return () => {
      active = false;
      discountListeners.delete(handleCacheUpdate);
      unsubscribe();
    };
  }, []);

  return { shopDiscounts: config, loading };
}
