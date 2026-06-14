import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, TextInput, StyleSheet, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { usePostHog } from 'posthog-react-native';
import api from '../api';
import BillCard from '../components/BillCard';
import { colors, spacing, typography } from '../theme';

const CHAMBERS = ['', 'House', 'Senate'];

export default function BillsScreen({ navigation }) {
  const posthog = usePostHog();
  const [bills, setBills]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch]   = useState('');
  const [chamber, setChamber] = useState('');

  const fetchBills = useCallback(async (p = 1, reset = false) => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await api.get('/legislation', {
        params: { page: p, page_size: 20, search, chamber },
      });
      const { bills: newBills, total: t } = res.data;
      setBills(prev => reset ? newBills : [...prev, ...newBills]);
      setTotal(t);
      setPage(p);
    } catch (e) {
      console.warn('fetchBills error', e);
    } finally {
      setLoading(false);
    }
  }, [search, chamber]);

  useEffect(() => { fetchBills(1, true); }, [search, chamber]);

  const handleMarkRead = async (billId) => {
    try {
      const res = await api.post(`/bills/${billId}/read`);
      posthog?.capture('mark_as_read', { bill_id: billId, tool: 'congressional-tcg' });
      if (res.data.lootBoxEarned) {
        navigation.navigate('ProfileTab', { screen: 'LootBox' });
      }
    } catch (e) {
      console.warn('markRead error', e);
    }
  };

  const handleBillPress = (bill) => {
    posthog?.capture('bill_viewed', { bill_id: bill.id, tool: 'congressional-tcg' });
    navigation.navigate('BillDetail', { bill });
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search legislation…"
        placeholderTextColor={colors.grayChart}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterRow}>
        {CHAMBERS.map(c => (
          <TouchableOpacity
            key={c || 'all'}
            style={[styles.filterBtn, chamber === c && styles.filterBtnActive]}
            onPress={() => setChamber(c)}
          >
            <Text style={[styles.filterText, chamber === c && styles.filterTextActive]}>
              {c || 'All'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={bills}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleBillPress(item)} activeOpacity={0.85}>
            <BillCard bill={item} onMarkRead={handleMarkRead} />
          </TouchableOpacity>
        )}
        onEndReached={() => { if (bills.length < total) fetchBills(page + 1); }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={loading ? <ActivityIndicator color={colors.cyanData} style={{ margin: spacing.lg }} /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: colors.navy },
  search:     { margin: spacing.md, backgroundColor: colors.navyData, borderRadius: 8, paddingHorizontal: spacing.md, paddingVertical: 10, color: colors.whiteData, borderWidth: 1, borderColor: colors.blueBright },
  filterRow:  { flexDirection: 'row', paddingHorizontal: spacing.md, marginBottom: spacing.sm, gap: spacing.sm },
  filterBtn:  { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: colors.blueBright },
  filterBtnActive: { backgroundColor: colors.cyanData, borderColor: colors.cyanData },
  filterText: { ...typography.caption, color: colors.grayChart },
  filterTextActive: { color: colors.navy },
  list:       { padding: spacing.md },
});
