import { getRarity, RARITY_THRESHOLDS, RARITY_ORDER } from '../utils/rarity';

describe('getRarity', () => {
  test('exactly at Legendary threshold', () => expect(getRarity(90)).toBe('Legendary'));
  test('above Legendary', ()            => expect(getRarity(100)).toBe('Legendary'));
  test('one below Legendary is Epic',   () => expect(getRarity(89.9)).toBe('Epic'));
  test('exactly at Epic threshold',     () => expect(getRarity(75)).toBe('Epic'));
  test('one below Epic is Rare',        () => expect(getRarity(74.9)).toBe('Rare'));
  test('exactly at Rare threshold',     () => expect(getRarity(55)).toBe('Rare'));
  test('one below Rare is Uncommon',    () => expect(getRarity(54.9)).toBe('Uncommon'));
  test('exactly at Uncommon threshold', () => expect(getRarity(35)).toBe('Uncommon'));
  test('one below Uncommon is Common',  () => expect(getRarity(34.9)).toBe('Common'));
  test('zero is Common',                () => expect(getRarity(0)).toBe('Common'));
  test('negative is Common',            () => expect(getRarity(-5)).toBe('Common'));
  test('string grade coerced',          () => expect(getRarity('88')).toBe('Epic'));
  test('NaN string is Common',          () => expect(getRarity('abc')).toBe('Common'));
});

describe('RARITY_ORDER', () => {
  test('has 5 tiers in ascending order', () => {
    expect(RARITY_ORDER).toEqual(['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary']);
  });
});

describe('RARITY_THRESHOLDS', () => {
  test('matches lootbox.py source of truth', () => {
    expect(RARITY_THRESHOLDS.LEGENDARY).toBe(90);
    expect(RARITY_THRESHOLDS.EPIC).toBe(75);
    expect(RARITY_THRESHOLDS.RARE).toBe(55);
    expect(RARITY_THRESHOLDS.UNCOMMON).toBe(35);
  });
});
