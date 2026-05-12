import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { COLORS, SIZES, RADIUS, SHADOW } from '../utils/theme';

// ── Button ──────────────────────────────────────────────────────────────────
export function Button({ title, onPress, variant = 'primary', loading, disabled, style }) {
  const bg =
    variant === 'primary'
      ? COLORS.primary
      : variant === 'secondary'
      ? COLORS.gray100
      : variant === 'danger'
      ? COLORS.error
      : 'transparent';
  const color =
    variant === 'primary' || variant === 'danger'
      ? COLORS.white
      : variant === 'secondary'
      ? COLORS.gray700
      : COLORS.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={title}
      style={[
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={color} size="small" />
      ) : (
        <Text style={[styles.btnText, { color }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

// ── CategoryChip ─────────────────────────────────────────────────────────────
export function CategoryChip({ label, selected, onPress, color }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityLabel={`Category ${label}`}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: color || COLORS.primary }
          : { backgroundColor: COLORS.gray100 },
      ]}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.chipText,
          { color: selected ? COLORS.white : COLORS.gray600 },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ── DifficultyBadge ──────────────────────────────────────────────────────────
export function DifficultyBadge({ difficulty }) {
  const colors = {
    Easy: { bg: '#DCFCE7', text: '#16A34A' },
    Medium: { bg: '#FEF3C7', text: '#D97706' },
    Hard: { bg: '#FEE2E2', text: '#DC2626' },
  };
  const c = colors[difficulty] || colors.Medium;
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.badgeText, { color: c.text }]}>{difficulty}</Text>
    </View>
  );
}

// ── SkeletonCard ─────────────────────────────────────────────────────────────
export function SkeletonCard() {
  const anim = React.useRef(new Animated.Value(0.4)).current;
  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={[styles.skeletonCard, { opacity: anim }]}>
      <View style={styles.skeletonImage} />
      <View style={styles.skeletonContent}>
        <View style={[styles.skeletonLine, { width: '40%', height: 12 }]} />
        <View style={[styles.skeletonLine, { width: '90%', height: 16 }]} />
        <View style={[styles.skeletonLine, { width: '70%', height: 14 }]} />
        <View style={[styles.skeletonLine, { width: '50%', height: 12 }]} />
      </View>
    </Animated.View>
  );
}

// ── EmptyState ────────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, message, onRetry }) {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>{icon || '📭'}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
      {onRetry ? (
        <Button title="Retry" onPress={onRetry} style={{ marginTop: 16, paddingHorizontal: 32 }} />
      ) : null}
    </View>
  );
}

// ── ScoreCircle ───────────────────────────────────────────────────────────────
export function ScoreCircle({ score, total }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = pct >= 60;
  const color = passed ? COLORS.success : COLORS.error;
  return (
    <View style={[styles.scoreCircle, { borderColor: color }]}>
      <Text style={[styles.scoreNumber, { color }]}>{score}/{total}</Text>
      <Text style={[styles.scorePct, { color }]}>{pct}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 50,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    minWidth: 44,
  },
  btnText: {
    fontSize: SIZES.base,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    marginRight: 8,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: {
    fontSize: SIZES.sm,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  badgeText: {
    fontSize: SIZES.xs,
    fontWeight: '700',
  },
  skeletonCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    marginHorizontal: 16,
    marginBottom: 16,
    overflow: 'hidden',
    ...SHADOW.sm,
  },
  skeletonImage: {
    height: 180,
    backgroundColor: COLORS.gray200,
  },
  skeletonContent: {
    padding: 16,
    gap: 10,
  },
  skeletonLine: {
    backgroundColor: COLORS.gray200,
    borderRadius: RADIUS.sm,
    marginBottom: 6,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: SIZES.xl,
    fontWeight: '700',
    color: COLORS.gray800,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: SIZES.md,
    color: COLORS.gray500,
    textAlign: 'center',
    lineHeight: 22,
  },
  scoreCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    ...SHADOW.md,
  },
  scoreNumber: {
    fontSize: SIZES.xxl,
    fontWeight: '800',
  },
  scorePct: {
    fontSize: SIZES.lg,
    fontWeight: '600',
    marginTop: 2,
  },
});
