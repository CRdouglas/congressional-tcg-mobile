import React, { useState, useEffect } from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import api from '../api';
import BillCard from '../components/BillCard';
import CongressCard from '../components/CongressCard';
import { colors, spacing, typography } from '../theme';
import { RARITY_ORDER } from '../utils/rarity';

const FILTERS = ['All', ...RARITY_ORDER.slice().reverse()];

export default function CollectionScreen() {
  const [collection, setCollection] = useState([]);
  const [filtered, setFiltered]     = useState([]);
  const [rarity, setRarity]         = useState('All');
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    api.get('/profile').then(res => {
      const col = res.data.collection || [];
      setCollection(col);
      setFiltered(col);
    }).catch(console.warn).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setFiltered(rarity === 'All' ? collection : collection.filter(c => c.rarity === rarity));
  }, [rarity, collection]);

  if (loading) return <ActivityIndicator color={colors.cyanData} style={{ flex: 1, backgroundColor: colors.navy }} />;

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, rarity === f && styles.chipActive]}
            onPress={() => setRarity(f)}
          >
            <Text style={[styles.chipText, rarity === f && styles.chipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.count}>{filtered.length} cards</Text>
      <FlatList
        data={filtered}
        keyExtractor={(item, i) => `${item.id}-${i}`}
        contentContainerStyle={styles.list}
        renderItem={({ item }) =>
          item.type === 'member'
            ? <CongressCard member={item} showShareButton />
            : <BillCard bill={item} showShareButton />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: colors.navy },
  filterRow:  { flexDirection: 'row', flexWrap: 'wrap', padding: spacing.md, gap: spacing.xs },
  chip:       { paddingHorizontal: spacing.sm, paddingVertical: 5, borderRadius: 16, borderWidth: 1, borderColor: colors.blueBright },
  chipActive: { backgroundColor: colors.cyanData, borderColor: colors.cyanData },
  chipText:   { ...typography.caption, color: colors.grayChart },
  chipTextActive: { color: colors.navy },
  count:      { ...typography.caption, paddingHorizontal: spacing.md, marginBottom: spacing.xs },
  list:       { padding: spacing.md },
});
