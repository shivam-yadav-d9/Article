import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Switch, Alert,
} from 'react-native';
import { useAuth } from '../../store/AuthContext';
import { useAppContext } from '../../store/AppContext';
import { COLORS, SIZES, RADIUS, SHADOW } from '../../utils/theme';

function Avatar({ name }) {
  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';
  return (
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>{initials}</Text>
    </View>
  );
}

function HistoryItem({ item }) {
  const pct = Math.round((item.score / item.total) * 100);
  const passed = pct >= 60;
  return (
    <View style={styles.historyItem}>
      <View style={styles.historyLeft}>
        <Text style={styles.historyTitle} numberOfLines={1}>{item.articleTitle}</Text>
        <Text style={styles.historyDate}>
          {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </Text>
      </View>
      <View style={[styles.historyScore, { backgroundColor: passed ? '#DCFCE7' : '#FEE2E2' }]}>
        <Text style={[styles.historyScoreText, { color: passed ? COLORS.success : COLORS.error }]}>
          {item.score}/{item.total}
        </Text>
        <Text style={[styles.historyPct, { color: passed ? COLORS.success : COLORS.error }]}>{pct}%</Text>
      </View>
    </View>
  );
}

function BookmarkItem({ article, onPress }) {
  return (
    <TouchableOpacity style={styles.bookmarkItem} onPress={onPress} accessibilityLabel={`Open ${article.title}`}>
      <Text style={styles.bookmarkEmoji}>📌</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.bookmarkTitle} numberOfLines={1}>{article.title}</Text>
        <Text style={styles.bookmarkCat}>{article.category} · {article.readTime}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { quizHistory, bookmarkedArticles, isDarkMode, toggleDarkMode } = useAppContext();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.profileCard}>
        <Avatar name={user?.name} />
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{quizHistory.length}</Text>
            <Text style={styles.statLabel}>Quizzes Taken</Text>
          </View>
          <View style={styles.statDiv} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{bookmarkedArticles.length}</Text>
            <Text style={styles.statLabel}>Bookmarks</Text>
          </View>
          <View style={styles.statDiv} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>
              {quizHistory.length > 0
                ? Math.round(quizHistory.reduce((a, h) => a + (h.score / h.total) * 100, 0) / quizHistory.length)
                : 0}%
            </Text>
            <Text style={styles.statLabel}>Avg Score</Text>
          </View>
        </View>
      </View>

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Settings</Text>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>🌙 Dark Mode</Text>
          <Switch
            value={isDarkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: COLORS.gray200, true: COLORS.primary }}
            thumbColor={COLORS.white}
            accessibilityLabel="Toggle dark mode"
          />
        </View>
      </View>

      {/* Quiz History */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Quiz History</Text>
        {quizHistory.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyText}>No quizzes taken yet. Start reading and test your knowledge!</Text>
          </View>
        ) : (
          quizHistory.slice(0, 10).map(item => <HistoryItem key={item.id} item={item} />)
        )}
      </View>

      {/* Bookmarks */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔖 Bookmarked Articles</Text>
        {bookmarkedArticles.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🏷️</Text>
            <Text style={styles.emptyText}>No bookmarks yet. Bookmark articles to read later!</Text>
          </View>
        ) : (
          bookmarkedArticles.map(article => (
            <BookmarkItem
              key={article.id}
              article={article}
              onPress={() => navigation.navigate('Articles', {
                screen: 'ArticleDetail',
                params: { articleId: article.id },
              })}
            />
          ))
        )}
      </View>

      {/* Logout */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          accessibilityLabel="Logout"
          activeOpacity={0.8}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  profileCard: {
    backgroundColor: COLORS.white, alignItems: 'center',
    paddingTop: 32, paddingBottom: 24, paddingHorizontal: 24,
    ...SHADOW.sm,
  },
  avatar: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: SIZES.xxl, fontWeight: '800', color: COLORS.white },
  userName: { fontSize: SIZES.xl, fontWeight: '800', color: COLORS.gray900 },
  userEmail: { fontSize: SIZES.sm, color: COLORS.gray500, marginTop: 4, marginBottom: 20 },
  statsRow: { flexDirection: 'row', width: '100%' },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: SIZES.xl, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 2, textAlign: 'center' },
  statDiv: { width: 1, backgroundColor: COLORS.gray200 },
  section: { marginTop: 16, paddingHorizontal: 16 },
  sectionTitle: { fontSize: SIZES.lg, fontWeight: '800', color: COLORS.gray900, marginBottom: 12 },
  settingRow: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    paddingHorizontal: 16, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    ...SHADOW.sm,
  },
  settingLabel: { fontSize: SIZES.base, color: COLORS.gray800, fontWeight: '500' },
  historyItem: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 14, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center', ...SHADOW.sm,
  },
  historyLeft: { flex: 1, marginRight: 12 },
  historyTitle: { fontSize: SIZES.base, fontWeight: '600', color: COLORS.gray800 },
  historyDate: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 3 },
  historyScore: { alignItems: 'center', borderRadius: RADIUS.md, padding: 8 },
  historyScoreText: { fontSize: SIZES.base, fontWeight: '800' },
  historyPct: { fontSize: SIZES.xs, fontWeight: '600' },
  bookmarkItem: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 14, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center', ...SHADOW.sm,
  },
  bookmarkEmoji: { fontSize: 18, marginRight: 12 },
  bookmarkTitle: { fontSize: SIZES.base, fontWeight: '600', color: COLORS.gray800 },
  bookmarkCat: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 2 },
  chevron: { fontSize: 20, color: COLORS.gray400 },
  emptyBox: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 24, alignItems: 'center', ...SHADOW.sm,
  },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { fontSize: SIZES.sm, color: COLORS.gray500, textAlign: 'center', lineHeight: 20 },
  logoutBtn: {
    backgroundColor: '#FEE2E2', borderRadius: RADIUS.xl,
    padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  logoutIcon: { fontSize: 20, marginRight: 10 },
  logoutText: { fontSize: SIZES.base, fontWeight: '700', color: COLORS.error },
});
