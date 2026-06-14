import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import BillCard from '../components/BillCard';
import { colors, spacing, typography } from '../theme';

export default function BillDetailScreen({ route }) {
  const { bill } = route.params;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <BillCard bill={bill} showShareButton />

      {bill.summary_text ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text style={styles.sectionBody}>{bill.summary_text}</Text>
        </View>
      ) : null}

      {bill.ai_reasoning ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Analysis</Text>
          <Text style={styles.sectionBody}>{bill.ai_reasoning}</Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Latest Action</Text>
        <Text style={styles.sectionBody}>{bill.latestAction?.text || 'No action recorded'}</Text>
        {bill.latestAction?.actionDate ? (
          <Text style={styles.meta}>{bill.latestAction.actionDate}</Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Grade Breakdown</Text>
        {[
          { label: 'Impact (grade_reach)',   value: bill.grade_reach,    ai: bill.ai_grade_impact },
          { label: 'Outcome (grade_momentum)', value: bill.grade_momentum, ai: bill.ai_grade_outcome },
          { label: 'Support (grade_capital)', value: bill.grade_capital,  ai: bill.ai_grade_support },
        ].map(d => (
          <View key={d.label} style={styles.dimRow}>
            <Text style={styles.dimLabel}>{d.label}</Text>
            <Text style={styles.dimValue}>{Math.round(parseFloat(d.value) || 0)}</Text>
            {d.ai != null ? <Text style={styles.dimAI}>AI: {Math.round(parseFloat(d.ai) || 0)}</Text> : null}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  content:   { padding: spacing.md },
  section:   { marginBottom: spacing.lg },
  sectionTitle: { ...typography.caption, color: colors.cyanData, marginBottom: spacing.xs },
  sectionBody:  { ...typography.body },
  meta:         { ...typography.caption, marginTop: spacing.xs },
  dimRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.blueBright },
  dimLabel:     { flex: 1, ...typography.body },
  dimValue:     { fontWeight: '700', color: colors.whiteData, fontSize: 16, marginRight: spacing.sm },
  dimAI:        { ...typography.caption, color: colors.purpleData },
});
