import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput,
} from 'react-native';
import { useAppContext } from '../../store/AppContext';
import { COLORS, SIZES, RADIUS, SHADOW, getCategoryColor } from '../../utils/theme';
import { DifficultyBadge, EmptyState } from '../../components/UI';

function QuizCard({ quiz, completed, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.card, completed && styles.cardCompleted]}
      onPress={onPress}
      accessibilityLabel={`Quiz for ${quiz.articleTitle}`}
      activeOpacity={completed ? 1 : 0.85}
    >
      <View style={styles.cardLeft}>
        <View style={[styles.iconWrap, { backgroundColor: getCategoryColor(quiz.category) + '20' }]}>
          <Text style={styles.iconText}>✏️</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.quizTitle} numberOfLines={2}>{quiz.articleTitle}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>📝 {quiz.questions.length} questions</Text>
          <Text style={styles.infoText}>⏱ {quiz.estimatedTime}</Text>
        </View>
        <View style={styles.bottomRow}>
          <DifficultyBadge difficulty={quiz.difficulty} />
          <View style={[styles.catChip, { backgroundColor: getCategoryColor(quiz.category) + '20' }]}>
            <Text style={[styles.catText, { color: getCategoryColor(quiz.category) }]}>
              {quiz.category}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.cardRight}>
        {completed ? (
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>{completed.score}/{completed.total}</Text>
            <Text style={styles.doneText}>Done</Text>
          </View>
        ) : (
          <View style={[styles.startBtn, { backgroundColor: COLORS.primary }]}>
            <Text style={styles.startText}>▶</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function QuizListScreen({ navigation, route }) {
  const { quizzes, completedQuizzes } = useAppContext();
  const [search, setSearch] = useState('');

  // Pre-filter if coming from an article
  const preFilter = route.params?.quizId;
  const quizList = Object.values(quizzes);
  const filtered = quizList.filter(q =>
    search
      ? q.articleTitle.toLowerCase().includes(search.toLowerCase()) ||
        q.category.toLowerCase().includes(search.toLowerCase())
      : true
  );

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search quizzes..."
            placeholderTextColor={COLORS.gray400}
            value={search}
            onChangeText={setSearch}
            accessibilityLabel="Search quizzes"
          />
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{quizList.length}</Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: COLORS.success }]}>
            {Object.keys(completedQuizzes).length}
          </Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: COLORS.warning }]}>
            {quizList.length - Object.keys(completedQuizzes).length}
          </Text>
          <Text style={styles.statLabel}>Remaining</Text>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <QuizCard
            quiz={item}
            completed={completedQuizzes[item.id]}
            onPress={() => {
              if (completedQuizzes[item.id]) return;
              navigation.navigate('QuizQuestion', { quizId: item.id });
            }}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="🔍" title="No quizzes found" message="Try a different search term" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.full,
    paddingHorizontal: 14, height: 46, ...SHADOW.sm,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: SIZES.base, color: COLORS.gray900 },
  statsRow: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    marginHorizontal: 16, marginBottom: 16,
    borderRadius: RADIUS.xl, padding: 16, ...SHADOW.sm,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: SIZES.xxl, fontWeight: '800', color: COLORS.gray900 },
  statLabel: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: COLORS.gray200 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl, marginBottom: 12,
    padding: 16, alignItems: 'center', ...SHADOW.sm,
  },
  cardCompleted: { opacity: 0.75 },
  cardLeft: { marginRight: 12 },
  iconWrap: { width: 48, height: 48, borderRadius: RADIUS.md, justifyContent: 'center', alignItems: 'center' },
  iconText: { fontSize: 22 },
  cardBody: { flex: 1 },
  quizTitle: { fontSize: SIZES.base, fontWeight: '700', color: COLORS.gray900, marginBottom: 6, lineHeight: 22 },
  infoRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  infoText: { fontSize: SIZES.xs, color: COLORS.gray500 },
  bottomRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  catChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  catText: { fontSize: SIZES.xs, fontWeight: '600' },
  cardRight: { marginLeft: 12 },
  scoreBadge: { alignItems: 'center', backgroundColor: COLORS.success + '15', borderRadius: RADIUS.md, padding: 8 },
  scoreText: { fontSize: SIZES.base, fontWeight: '800', color: COLORS.success },
  doneText: { fontSize: SIZES.xs, color: COLORS.success, fontWeight: '600' },
  startBtn: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
  },
  startText: { color: COLORS.white, fontSize: 14 },
});
