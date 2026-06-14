import React, { useState, useEffect } from 'react';
import { View, FlatList, TextInput, StyleSheet, TouchableOpacity, Text, Image, ActivityIndicator } from 'react-native';
import api from '../api';
import { colors, spacing, typography } from '../theme';

const PARTY_COLORS = { Democratic: colors.senateBlue, Republican: colors.houseRed, Independent: colors.gold };

function MemberRow({ member, onPress }) {
  const partyColor = PARTY_COLORS[member.partyName] || colors.grayChart;
  return (
    <TouchableOpacity style={styles.row} onPress={() => onPress(member)}>
      {member.depiction?.imageUrl
        ? <Image source={{ uri: member.depiction.imageUrl }} style={styles.avatar} />
        : <View style={[styles.avatar, styles.avatarFallback]}><Text style={styles.avatarInitial}>{(member.name||'?').charAt(0)}</Text></View>
      }
      <View style={styles.info}>
        <Text style={styles.name}>{member.name}</Text>
        <Text style={styles.meta}>{member.state} · {member.partyName}</Text>
      </View>
      <View style={[styles.scoreBadge, { borderColor: partyColor }]}>
        <Text style={[styles.scoreText, { color: partyColor }]}>{Math.round(parseFloat(member.member_score) || 0)}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function MembersScreen({ navigation }) {
  const [members, setMembers]   = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get('/data').then(res => {
      const list = Object.values(res.data).filter(m => m.name);
      setMembers(list);
      setFiltered(list);
    }).catch(console.warn).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(members.filter(m =>
      (m.name || '').toLowerCase().includes(q) ||
      (m.state || '').toLowerCase().includes(q)
    ));
  }, [search, members]);

  if (loading) return <ActivityIndicator color={colors.cyanData} style={{ flex: 1, backgroundColor: colors.navy }} />;

  return (
    <View style={styles.container}>
      <TextInput style={styles.search} placeholder="Search members…" placeholderTextColor={colors.grayChart} value={search} onChangeText={setSearch} />
      <FlatList
        data={filtered}
        keyExtractor={item => item.id || item.bioguideId}
        renderItem={({ item }) => <MemberRow member={item} onPress={m => navigation.navigate('MemberDetail', { member: m })} />}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        getItemLayout={(_, i) => ({ length: 72, offset: 72 * i, index: i })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  search:    { margin: spacing.md, backgroundColor: colors.navyData, borderRadius: 8, paddingHorizontal: spacing.md, paddingVertical: 10, color: colors.whiteData, borderWidth: 1, borderColor: colors.blueBright },
  row:       { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.blueBright, height: 72 },
  avatar:    { width: 44, height: 44, borderRadius: 22, marginRight: spacing.sm },
  avatarFallback: { backgroundColor: colors.blueBright, alignItems: 'center', justifyContent: 'center' },
  avatarInitial:  { color: colors.whiteData, fontWeight: '900', fontSize: 18 },
  info:      { flex: 1 },
  name:      { ...typography.heading3, fontSize: 14 },
  meta:      { ...typography.caption, marginTop: 2 },
  scoreBadge: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  scoreText:  { fontWeight: '700', fontSize: 13 },
});
