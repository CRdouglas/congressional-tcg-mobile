// Rarity thresholds match lootbox.py exactly (source of truth is the Lambda)
export const RARITY_THRESHOLDS = {
  LEGENDARY: 90,
  EPIC:      75,
  RARE:      55,
  UNCOMMON:  35,
};

export function getRarity(grade) {
  const g = parseFloat(grade) || 0;
  if (g >= RARITY_THRESHOLDS.LEGENDARY) return 'Legendary';
  if (g >= RARITY_THRESHOLDS.EPIC)      return 'Epic';
  if (g >= RARITY_THRESHOLDS.RARE)      return 'Rare';
  if (g >= RARITY_THRESHOLDS.UNCOMMON)  return 'Uncommon';
  return 'Common';
}

export const RARITY_ORDER = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

export function rarityIndex(rarity) {
  return RARITY_ORDER.indexOf(rarity);
}
