import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withDelay,
  withSpring, Easing, interpolate,
} from 'react-native-reanimated';
import { usePostHog } from 'posthog-react-native';
import api from '../api';
import BillCard from '../components/BillCard';
import CongressCard from '../components/CongressCard';
import { colors, spacing, typography } from '../theme';

function AnimatedCard({ card, index }) {
  const scale   = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    scale.value   = withDelay(index * 400, withSpring(1, { damping: 12, stiffness: 100 }));
    opacity.value = withDelay(index * 400, withTiming(1, { duration: 300 }));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity:   opacity.value,
  }));

  return (
    <Animated.View style={animStyle}>
      {card.type === 'member'
        ? <CongressCard member={card} showShareButton />
        : <BillCard bill={card} showShareButton />
      }
    </Animated.View>
  );
}

export default function LootBoxScreen() {
  const posthog = usePostHog();
  const [available, setAvailable] = useState(null);
  const [pack, setPack]           = useState(null);
  const [opening, setOpening]     = useState(false);
  const [opened, setOpened]       = useState(false);

  // Pack shake animation
  const shake = useSharedValue(0);
  const packStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(shake.value, [0, 0.25, 0.5, 0.75, 1], [0, -8, 0, 8, 0])}deg` }],
  }));

  React.useEffect(() => {
    api.get('/lootbox/status').then(res => setAvailable(res.data.lootBoxesAvailable)).catch(console.warn);
  }, []);

  const handleOpen = async () => {
    if (!available) return;
    setOpening(true);
    shake.value = withTiming(1, { duration: 600, easing: Easing.linear }, () => {
      shake.value = 0;
    });
    try {
      const res = await api.post('/lootbox/open');
      posthog?.capture('loot_box_opened', { tool: 'congressional-tcg' });
      setPack(res.data.pack);
      setAvailable(res.data.lootBoxesAvailable);
      res.data.pack.forEach(card => {
        posthog?.capture('card_revealed', { card_type: card.type, rarity: card.rarity, tool: 'congressional-tcg' });
      });
      setOpened(true);
    } catch (e) {
      console.warn('openLootBox error', e);
    } finally {
      setOpening(false);
    }
  };

  if (available === null) {
    return <ActivityIndicator color={colors.cyanData} style={{ flex: 1, backgroundColor: colors.navy }} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {!opened ? (
        <View style={styles.packContainer}>
          <Animated.View style={[styles.pack, packStyle]}>
            <View style={styles.packInner}>
              <Text style={styles.packTitle}>CIVIC INTELLIGENCE</Text>
              <Text style={styles.packSubtitle}>CARD PACK</Text>
              <Text style={styles.packCount}>{available > 0 ? `${available} available` : 'No packs available'}</Text>
            </View>
          </Animated.View>

          {available > 0 ? (
            <TouchableOpacity style={styles.openBtn} onPress={handleOpen} disabled={opening}>
              {opening
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.openBtnText}>Open Pack</Text>
              }
            </TouchableOpacity>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Read 5 bills to earn your next pack</Text>
            </View>
          )}
        </View>
      ) : (
        <View>
          <Text style={styles.revealTitle}>Your Cards</Text>
          {pack.map((card, i) => (
            <AnimatedCard key={`${card.id}-${i}`} card={card} index={i} />
          ))}
          <TouchableOpacity style={styles.openBtn} onPress={() => { setOpened(false); setPack(null); }}>
            <Text style={styles.openBtnText}>{available > 0 ? 'Open Another Pack' : 'Done'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: colors.navy },
  content:       { padding: spacing.md },
  packContainer: { alignItems: 'center', paddingTop: spacing.xxl },
  pack:          { width: 200, height: 280, marginBottom: spacing.xl },
  packInner:     {
    width: '100%', height: '100%', borderRadius: 16,
    backgroundColor: colors.navyData, borderWidth: 2, borderColor: colors.gold,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.gold, shadowOpacity: 0.5, shadowRadius: 20, elevation: 10,
  },
  packTitle:     { ...typography.caption, color: colors.gold, fontSize: 13, letterSpacing: 2, marginBottom: 8 },
  packSubtitle:  { ...typography.heading2, color: colors.whiteData, textAlign: 'center' },
  packCount:     { ...typography.body, color: colors.grayChart, marginTop: spacing.sm },
  openBtn:       { backgroundColor: colors.red, paddingVertical: 14, paddingHorizontal: spacing.xl, borderRadius: 12, alignItems: 'center', marginTop: spacing.lg, shadowColor: colors.red, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 },
  openBtnText:   { color: '#fff', fontWeight: '700', fontSize: 16, letterSpacing: 0.5 },
  emptyState:    { alignItems: 'center', marginTop: spacing.md },
  emptyText:     { ...typography.body, textAlign: 'center' },
  revealTitle:   { ...typography.heading2, marginBottom: spacing.lg, textAlign: 'center' },
});
