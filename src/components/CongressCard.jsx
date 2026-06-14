import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming,
  interpolate, Easing,
} from 'react-native-reanimated';
import ViewShot from 'react-native-view-shot';
import { colors, spacing, typography } from '../theme';
import { getRarity } from '../utils/rarity';

const PARTY_COLORS = {
  Democratic: colors.senateBlue,
  Republican: colors.houseRed,
  Independent: colors.gold,
};

const RARITY_STYLES = {
  Common:    { borderColor: colors.common,    glow: false, shimmer: false },
  Uncommon:  { borderColor: colors.uncommon,  glow: true,  shimmer: false },
  Rare:      { borderColor: colors.rare,      glow: true,  shimmer: false },
  Epic:      { borderColor: colors.epic,      glow: true,  shimmer: true  },
  Legendary: { borderColor: colors.legendary, glow: true,  shimmer: true  },
};

export default function CongressCard({ member, showShareButton = true }) {
  const viewShotRef = useRef(null);
  const rarity      = member.rarity || getRarity(member.member_score);
  const rarityStyle = RARITY_STYLES[rarity] || RARITY_STYLES.Common;
  const partyColor  = PARTY_COLORS[member.partyName] || colors.grayChart;

  const shimmerProgress = useSharedValue(0);
  if (rarityStyle.shimmer) {
    shimmerProgress.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.linear }), -1, false,
    );
  }
  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: rarityStyle.shimmer
      ? interpolate(shimmerProgress.value, [0, 0.5, 1], [0.2, 0.7, 0.2])
      : 0,
  }));

  const handleShare = async () => {
    try {
      const uri = await viewShotRef.current.capture();
      await Share.share({ url: uri, title: member.name });
    } catch (e) {
      console.warn('Share failed:', e);
    }
  };

  return (
    <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1 }}>
      <View style={[
        styles.card,
        { borderColor: rarityStyle.borderColor },
        rarityStyle.glow && { shadowColor: rarityStyle.borderColor, shadowOpacity: 0.6, shadowRadius: 8, elevation: 6 },
      ]}>
        <LinearGradient colors={[partyColor, partyColor + '66']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.accentBar} />

        <Animated.View style={[StyleSheet.absoluteFill, shimmerStyle]} pointerEvents="none">
          <LinearGradient colors={['transparent', 'rgba(255,255,255,0.1)', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        </Animated.View>

        <View style={styles.header}>
          <View style={[styles.rarityBadge, { backgroundColor: rarityStyle.borderColor + '33' }]}>
            <Text style={[styles.rarityText, { color: rarityStyle.borderColor }]}>{rarity}</Text>
          </View>
          <View style={[styles.partyBadge, { backgroundColor: partyColor + '33' }]}>
            <Text style={[styles.partyText, { color: partyColor }]}>
              {member.partyName?.charAt(0) || '?'}
            </Text>
          </View>
        </View>

        {member.depiction?.imageUrl ? (
          <Image source={{ uri: member.depiction.imageUrl }} style={styles.portrait} />
        ) : (
          <View style={styles.portraitPlaceholder}>
            <Text style={styles.portraitInitial}>{(member.name || '?').charAt(0)}</Text>
          </View>
        )}

        <Text style={styles.name}>{member.name}</Text>
        <Text style={styles.meta}>{member.state} · {member.partyName}</Text>

        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>Member Score</Text>
          <Text style={styles.scoreValue}>{Math.round(parseFloat(member.member_score) || 0)}</Text>
        </View>

        {showShareButton ? (
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
            <Text style={styles.shareBtnText}>Share Card</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </ViewShot>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(30, 58, 95, 0.4)',
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
    alignItems: 'center',
  },
  accentBar:          { height: 3, position: 'absolute', top: 0, left: 0, right: 0 },
  header:             { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: spacing.md, marginTop: spacing.xs },
  rarityBadge:        { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  rarityText:         { fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  partyBadge:         { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  partyText:          { fontWeight: '900', fontSize: 14 },
  portrait:           { width: 96, height: 96, borderRadius: 48, marginBottom: spacing.sm, borderWidth: 2, borderColor: colors.blueBright },
  portraitPlaceholder:{ width: 96, height: 96, borderRadius: 48, backgroundColor: colors.blueBright, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  portraitInitial:    { fontSize: 36, fontWeight: '900', color: colors.whiteData },
  name:               { ...typography.heading2, textAlign: 'center', marginBottom: 4 },
  meta:               { ...typography.caption, textAlign: 'center', marginBottom: spacing.md },
  scoreRow:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: spacing.sm },
  scoreLabel:         { ...typography.caption },
  scoreValue:         { fontSize: 32, fontWeight: '900', color: colors.whiteData },
  shareBtn:           { width: '100%', paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: colors.cyanData, alignItems: 'center', marginTop: spacing.xs },
  shareBtnText:       { color: colors.cyanData, fontWeight: '700', fontSize: 13 },
});
