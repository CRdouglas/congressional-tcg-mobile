import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import api from '../api';
import { colors, spacing, typography } from '../theme';

function StatBox({ label, value, color }) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, color && { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { isAuthenticated, user, logout, loading: authLoading } = useAuth();
  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    api.get('/profile').then(res => setProfile(res.data)).catch(console.warn).finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (authLoading || loading) {
    return <ActivityIndicator color={colors.cyanData} style={{ flex: 1, backgroundColor: colors.navy }} />;
  }

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={styles.heading}>Sign in to track your progress</Text>
        <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate('Auth')}>
          <Text style={styles.btnText}>Sign In / Register</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const lootBoxes = profile?.lootBoxesAvailable ?? 0;
  const billsRead = profile?.totalBillsRead ?? 0;
  const cards     = (profile?.collection || []).length;
  const progress  = profile?.billsReadSinceLastBox ?? 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.email}>{profile?.email || user?.username}</Text>

      <View style={styles.statsRow}>
        <StatBox label="Bills Read"  value={billsRead}   color={colors.cyanData} />
        <StatBox label="Cards"       value={cards}        color={colors.gold} />
        <StatBox label="Packs Ready" value={lootBoxes}    color={colors.greenMetric} />
      </View>

      {/* Progress to next pack */}
      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={typography.caption}>Next Pack Progress</Text>
          <Text style={[typography.caption, { color: colors.gold }]}>{progress} / 5</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(progress / 5) * 100}%` }]} />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.btn, lootBoxes === 0 && styles.btnDisabled]}
        disabled={lootBoxes === 0}
        onPress={() => navigation.navigate('LootBox')}
      >
        <Text style={styles.btnText}>{lootBoxes > 0 ? `Open ${lootBoxes} Pack${lootBoxes > 1 ? 's' : ''}` : 'No Packs Available'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('Collection')}>
        <Text style={styles.secondaryBtnText}>View My Collection →</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: colors.navy },
  content:         { padding: spacing.md },
  email:           { ...typography.heading3, color: colors.cyanData, marginBottom: spacing.lg },
  statsRow:        { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  statBox:         { flex: 1, backgroundColor: colors.navyData, borderRadius: 12, padding: spacing.md, alignItems: 'center', borderWidth: 1, borderColor: colors.blueBright },
  statValue:       { fontSize: 28, fontWeight: '900', color: colors.whiteData },
  statLabel:       { ...typography.caption, marginTop: 4 },
  progressSection: { marginBottom: spacing.lg },
  progressHeader:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  progressTrack:   { height: 8, backgroundColor: colors.blueBright, borderRadius: 4 },
  progressFill:    { height: 8, backgroundColor: colors.gold, borderRadius: 4 },
  btn:             { backgroundColor: colors.red, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: spacing.sm },
  btnDisabled:     { opacity: 0.4 },
  btnText:         { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryBtn:    { paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.cyanData, alignItems: 'center', marginBottom: spacing.lg },
  secondaryBtnText: { color: colors.cyanData, fontWeight: '700' },
  logoutBtn:       { paddingVertical: spacing.md, alignItems: 'center' },
  logoutText:      { color: colors.grayChart, fontWeight: '600' },
  heading:         { ...typography.heading2, marginBottom: spacing.xl },
});
