import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import api from '../api';
import CongressCard from '../components/CongressCard';
import { colors, spacing, typography } from '../theme';

function StatRow({ label, val1, val2 }) {
  const v1 = parseFloat(val1) || 0;
  const v2 = parseFloat(val2) || 0;
  return (
    <View style={styles.statRow}>
      <Text style={[styles.val, v1 > v2 && styles.valWin]}>{Math.round(v1)}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.val, v2 > v1 && styles.valWin]}>{Math.round(v2)}</Text>
    </View>
  );
}

export default function CompareScreen({ route }) {
  const { member1, member2: initialMember2 } = route.params || {};
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!member1 || !initialMember2) { setLoading(false); return; }
    const id1 = member1.id || member1.bioguideId;
    const id2 = initialMember2.id || initialMember2.bioguideId;
    api.get('/compare', { params: { id1, id2 } })
      .then(res => setData(res.data))
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator color={colors.cyanData} style={{ flex: 1, backgroundColor: colors.navy }} />;
  if (!data)   return <View style={styles.container}><Text style={typography.body}>Select two members to compare</Text></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.cardsRow}>
        <View style={styles.cardHalf}><CongressCard member={data.member1} showShareButton={false} /></View>
        <View style={styles.cardHalf}><CongressCard member={data.member2} showShareButton={false} /></View>
      </View>
      <StatRow label="Overall Score" val1={data.member1.member_score} val2={data.member2.member_score} />
      <StatRow label="Avg Grade"     val1={data.member1.avg_grade}    val2={data.member2.avg_grade} />
      <StatRow label="Impact"        val1={data.member1.avg_reach}    val2={data.member2.avg_reach} />
      <StatRow label="Outcome"       val1={data.member1.avg_momentum} val2={data.member2.avg_momentum} />
      <StatRow label="Support"       val1={data.member1.avg_capital}  val2={data.member2.avg_capital} />
      <StatRow label="Laws Passed"   val1={data.member1.laws_passed}  val2={data.member2.laws_passed} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: colors.navy },
  content:    { padding: spacing.md },
  cardsRow:   { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  cardHalf:   { flex: 1 },
  statRow:    { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.blueBright },
  val:        { width: 48, fontWeight: '700', fontSize: 18, color: colors.grayChart, textAlign: 'center' },
  valWin:     { color: colors.whiteData },
  statLabel:  { flex: 1, ...typography.caption, textAlign: 'center' },
});
