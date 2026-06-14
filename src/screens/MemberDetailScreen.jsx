import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import api from '../api';
import CongressCard from '../components/CongressCard';
import BillCard from '../components/BillCard';
import { colors, spacing, typography } from '../theme';

export default function MemberDetailScreen({ route, navigation }) {
  const { member } = route.params;
  const [bills, setBills]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/members/${member.id || member.bioguideId}/bills`)
      .then(res => setBills(res.data.bills || []))
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, [member]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <CongressCard member={member} />

      <TouchableOpacity style={styles.compareBtn} onPress={() => navigation.navigate('Compare', { member1: member })}>
        <Text style={styles.compareBtnText}>Compare with another member →</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Sponsored Bills</Text>

      {loading
        ? <ActivityIndicator color={colors.cyanData} />
        : bills.filter(b => b.is_primary_sponsor).map(b => <BillCard key={b.id} bill={b} />)
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: colors.navy },
  content:      { padding: spacing.md },
  compareBtn:   { borderWidth: 1, borderColor: colors.cyanData, borderRadius: 8, padding: spacing.sm, alignItems: 'center', marginBottom: spacing.lg },
  compareBtnText: { color: colors.cyanData, fontWeight: '700' },
  sectionTitle: { ...typography.caption, color: colors.cyanData, marginBottom: spacing.sm },
});
