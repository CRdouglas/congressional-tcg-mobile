import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming,
  interpolate, Easing,
} from 'react-native-reanimated';
import ViewShot from 'react-native-view-shot';
import { colors, spacing, typography } from '../theme';
import { getRarity } from '../utils/rarity';

const CHAMBER_COLORS = {
  House:  [colors.houseRed, colors.houseOrange],
  Senate: [colors.senateBlue, colors.senateCyan],
};

const RARITY_STYLES = {
  Common:    { borderColor: colors.common,    glow: false,  shimmer: false },
  Uncommon:  { borderColor: colors.uncommon,  glow: true,   shimmer: false },
  Rare:      { borderColor: colors.rare,      glow: true,   shimmer: false },
  Epic:      { borderColor: colors.epic,      glow: true,   shimmer: true  },
  Legendary: { borderColor: colors.legendary, glow: true,   shimmer: true  },
};

function GradeBar({ label, value, color }) {
  const width = `${Math.min(100, Math.max(0, parseFloat(value) || 0))}%`;
  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width, backgroundColor: color }]} />
      </View>
      <Text style={styles.barValue}>{Math.round(parseFloat(value) || 0)}</Text>
    </View>
  );
}

export default function BillCard({ bill, onMarkRead, showShareButton = true }) {
  const viewShotRef = useRef(null);
  const rarity      = bill.rarity || getRarity(bill.grade);
  const rarityStyle = RARITY_STYLES[rarity] || RARITY_STYLES.Common;
  const chamber     = bill.originChamber || 'House';
  const chamberGrad = CHAMBER_COLORS[chamber] || CHAMBER_COLORS.House;

  // Shimmer animation for Epic / Legendary
  const shimmerProgress = useSharedValue(0);
  if (rarityStyle.shimmer) {
    shimmerProgress.value = withRepeat(
      withTiming(1, { duration: 2000, easing: Easing.linear }),
      -1,
      false,
    );
  }
  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: rarityStyle.shimmer
      ? interpolate(shimmerProgress.value, [0, 0.5, 1], [0.3, 0.8, 0.3])
      : 0,
  }));

  const handleShare = async () => {
    try {
      const uri = await viewShotRef.current.capture();
      await Share.share({ url: uri, title: bill.title });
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
        {/* Top accent bar */}
        <LinearGradient colors={chamberGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.accentBar} />

        {/* Shimmer overlay for Epic/Legendary */}
        <Animated.View style={[StyleSheet.absoluteFill, shimmerStyle, styles.shimmer]} pointerEvents="none">
          <LinearGradient
            colors={['transparent', 'rgba(255,255,255,0.12)', 'transparent']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.rarityBadge, { backgroundColor: rarityStyle.borderColor + '33' }]}>
            <Text style={[styles.rarityText, { color: rarityStyle.borderColor }]}>{rarity}</Text>
          </View>
          <Text style={styles.chamber}>{chamber}</Text>
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={3}>{bill.title}</Text>

        {/* Policy area */}
        {bill.policyArea ? (
          <Text style={styles.policyArea}>{bill.policyArea}</Text>
        ) : null}

        {/* Grade */}
        <View style={styles.gradeRow}>
          <Text style={styles.gradeLabel}>Grade</Text>
          <Text style={styles.gradeValue}>{Math.round(parseFloat(bill.grade) || 0)}</Text>
        </View>

        {/* Dimension bars */}
        <GradeBar label="Impact"   value={bill.grade_reach}    color={colors.cyanData} />
        <GradeBar label="Outcome"  value={bill.grade_momentum} color={colors.greenMetric} />
        <GradeBar label="Support"  value={bill.grade_capital}  color={colors.purpleData} />

        {/* Duplicate badge */}
        {bill.is_duplicate ? (
          <View style={styles.duplicateBadge}>
            <Text style={styles.duplicateText}>DUPLICATE</Text>
          </View>
        ) : null}

        {/* Actions */}
        <View style={styles.actions}>
          {onMarkRead ? (
            <TouchableOpacity style={styles.readBtn} onPress={() => onMarkRead(bill.id)}>
              <Text style={styles.readBtnText}>Mark as Read</Text>
            </TouchableOpacity>
          ) : null}
          {showShareButton ? (
            <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
              <Text style={styles.shareBtnText}>Share</Text>
            </TouchableOpacity>
          ) : null}
        </View>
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
  },
  accentBar: { height: 3, marginHorizontal: -spacing.md, marginTop: -spacing.md, marginBottom: spacing.sm },
  shimmer:   { borderRadius: 12 },
  header:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  rarityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  rarityText:  { fontSize: 10, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  chamber:     { ...typography.caption, color: colors.grayChart },
  title:       { ...typography.heading3, marginBottom: spacing.xs },
  policyArea:  { ...typography.caption, color: colors.gold, marginBottom: spacing.sm },
  gradeRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  gradeLabel:  { ...typography.caption },
  gradeValue:  { fontSize: 28, fontWeight: '900', color: colors.whiteData },
  barRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  barLabel:    { ...typography.caption, width: 56, color: colors.grayChart },
  barTrack:    { flex: 1, height: 4, backgroundColor: colors.blueBright, borderRadius: 2, marginHorizontal: 6 },
  barFill:     { height: 4, borderRadius: 2 },
  barValue:    { ...typography.caption, width: 28, textAlign: 'right' },
  duplicateBadge: { alignSelf: 'flex-start', backgroundColor: colors.gold + '33', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginTop: spacing.xs },
  duplicateText:  { fontSize: 10, fontWeight: '700', color: colors.gold, letterSpacing: 1 },
  actions:    { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  readBtn:    { flex: 1, backgroundColor: colors.red, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  readBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  shareBtn:   { paddingVertical: 10, paddingHorizontal: spacing.md, borderRadius: 8, borderWidth: 1, borderColor: colors.cyanData, alignItems: 'center' },
  shareBtnText: { color: colors.cyanData, fontWeight: '700', fontSize: 13 },
});
