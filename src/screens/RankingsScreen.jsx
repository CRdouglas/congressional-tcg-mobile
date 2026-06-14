import React, { useState, useEffect } from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import api from '../api';
import { colors, spacing, typography } from '../theme';

const DIMS = [
  { key: 'member_score', label: 'Overall' },
  { key: 'avg_momentum', label: 'Outcome' },
  { key: 'avg_reach',    label: 'Impact' },
  { key: 'avg_capital',  label: 'Support' },
];

function MemberRow({ member, rank }) {
  const partyColor = member.partyName?.includes('Democratic') ? colors.senateBlue
    : member.partyName?.includes('Republican') ? colors.houseRed : colors.gold;
  return (
    <View style={styles.row}>
      <Text style={styles.rank}>#{rank}</Text>
      {member.depiction?.imageUrl
        ? <Image source={{ uri: member.depiction.imageUrl }} style={styles.avatar} />
        : <View style={[styles.avatar, { backgroundColor: colors.blueBright, alignItems: 'center', justifyContent: 'center' }]}><Text style={{ color: colors.whiteData, fontWeight: '900' }}>{(member.name||'?').charAt(0)}</Text></View>
      }
      <View style={styles.info}>
        <Text style={styles.name}>{member.name}</Text>
        <Text style={styles.meta}>{member.state} · {member.partyName}</Text>
      </View>
      <Text style={[styles.score, { color: partyColor }]}>{Math.round(member.member_score || 0)}</Text>
    </View>
  );
}

export default function RankingsScreen() {
  const [members, setMembers]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [activeSort, setActiveSort] = useState('member_score');

  const fetchRankings = (sort) => {
    setLoading(true);
    api.get('/rankings', { params: { sort, limit: 100 } })
      .then(res => setMembers(res.data))
      .catch(console.warn)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRankings(activeSort); }, [activeSort]);

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {DIMS.map(d => (
          <TouchableOpacity
            key={d.key}
            style={[styles.tab, activeSort === d.key && styles.tabActive]}
            onPress={() => setActiveSort(d.key)}
          >
            <Text style={[styles.tabText, activeSort === d.key && styles.tabTextActive]}>{d.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading
        ? <ActivityIndicator color={colors.cyanData} style={{ flex: 1 }} />
        : <FlatList
            data={members}
            keyExtractor={item => item.bioguideId}
            renderItem={({ item, index }) => <MemberRow member={item} rank={index + 1} />}
            getItemLayout={(_, i) => ({ length: 64, offset: 64 * i, index: i })}
          />
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  tabs:      { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.blueBright },
  tab:       { flex: 1, paddingVertical: spacing.sm, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: colors.cyanData },
  tabText:   { ...typography.caption, color: colors.grayChart },
  tabTextActive: { color: colors.cyanData },
  row:       { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, height: 64, borderBottomWidth: 1, borderBottomColor: colors.blueBright },
  rank:      { width: 32, ...typography.caption, color: colors.grayChart },
  avatar:    { width: 36, height: 36, borderRadius: 18, marginRight: spacing.sm },
  info:      { flex: 1 },
  name:      { ...typography.heading3, fontSize: 13 },
  meta:      { ...typography.caption, marginTop: 2, fontSize: 10 },
  score:     { fontWeight: '900', fontSize: 20 },
});
