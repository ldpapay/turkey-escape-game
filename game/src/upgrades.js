// Gobble Run v2 — the between-stage upgrade shop. Six refits, bought with
// corn earned on the run. Each upgrade is owned at most once per run; its
// effect is a flag the world reads every step. Nothing here draws.
import { UPGRADES } from './config.js';

/** A fresh shop: nothing owned yet, corn balance tracked by the world. */
export function createShop() {
  return { owned: {} };
}

/** Can this upgrade be bought right now? Owned already, or not enough corn. */
export function canBuy(shop, upgrade, cornCount) {
  if (shop.owned[upgrade.id]) return false;
  return cornCount >= upgrade.cost;
}

/** Buy an upgrade by its number key ('1'..'6'). Returns the upgrade bought, or null. */
export function buyUpgradeByKey(shop, key, cornCount) {
  const upgrade = UPGRADES.find((item) => item.key === key);
  if (!upgrade) return null;
  if (!canBuy(shop, upgrade, cornCount)) return null;
  shop.owned[upgrade.id] = true;
  return upgrade;
}

/** How many upgrades are owned — shown on the HUD and the end screen. */
export function ownedCount(shop) {
  return Object.keys(shop.owned).length;
}

export function hasUpgrade(shop, id) {
  return Boolean(shop.owned[id]);
}
