import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Animated,
} from 'react-native';
import { useAppContext } from '../../store/AppContext';
import { COLORS, SIZES, RADIUS, SHADOW } from '../../utils/theme';
import { Button, ScoreCircle } from '../../components/UI';

function QuestionBreakdown({ question, userAnswer, index }) {
  const isCorrect = userAnswer === question.answer;
  const isSkipped = userAnswer === -1;
  return (
    <View style={[styles.breakdownCard, { borderLeftColor: isCorrect ? COLORS.success : COLORS.error }]}>
      <View style={styles.breakdownHeader}>
        <Text style={styles.qNum}>Q{index + 1}</Text>
        <Text style={styles.breakdownIcon}>{isCorrect ? '✅' : isSkipped ? '⏭️' : '❌'}</Text>
      </View>
      <Text style={styles.qText}>{question.text}</Text>
      {!isSkipped && (
        <View style={[styles.answerRow, { backgroundColor: isCorrect ? '#DCFCE7' : '#FEE2E2' }]}>
          <Text style={[styles.answerLabel, { color: isCorrect ? COLORS.success : COLORS.error }]}>
            Your answer:
          </Text>
          <Text style={[styles.answerText, { color: isCorrect ? COLORS.success : COLORS.error }]}>
            {question.options[userAnswer]}
          </Text>
        </View>
      )}
      {!isCorrect && (
        <View style={[styles.answerRow, { backgroundColor: '#DCFCE7' }]}>
          <Text style={[styles.answerLabel, { color: COLORS.success }]}>Correct answer:</Text>
          <Text style={[styles.answerText, { color: COLORS.success }]}>
            {question.options[question.answer]}
          </Text>
        </View>
      )}
      <View style={styles.explanationBox}>
        <Text style={styles.explanationIcon}>💡</Text>
        <Text style={styles.explanationText}>{question.explanation}</Text>
      </View>
    </View>
  );
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function QuizSummaryScreen({ route, navigation }) {
  const { quizId, answers, timeTaken } = route.params;
  const { quizzes, articles } = useAppContext();
  const quiz = quizzes[quizId];

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  if (!quiz) return null;

  const score = quiz.questions.filter(q => answers[q.id] === q.answer).length;
  const total = quiz.questions.length;
  const pct = Math.round((score / total) * 100);
  const passed = pct >= 60;
  const article = articles.find(a => a.id === quiz.articleId);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <View style={[styles.hero, { backgroundColor: passed ? '#ECFDF5' : '#FEF2F2' }]}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
          <ScoreCircle score={score} total={total} />
        </Animated.View>

        <Animated.View style={[styles.resultTextWrap, { opacity: fadeAnim }]}>
          <View style={[styles.passBanner, { backgroundColor: passed ? COLORS.success : COLORS.error }]}>
            <Text style={styles.passText}>{passed ? '🎉 PASSED' : '😔 FAILED'}</Text>
          </View>
          <Text style={styles.resultMsg}>
            {passed
              ? 'Great job! You really know this topic!'
              : 'Keep reading and try again — you can do it!'}
          </Text>
          <View style={styles.timeBadge}>
            <Text style={styles.timeIcon}>⏱</Text>
            <Text style={styles.timeText}>Time taken: {formatTime(timeTaken)}</Text>
          </View>
        </Animated.View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: COLORS.success }]}>{score}</Text>
          <Text style={styles.statLabel}>Correct</Text>
        </View>
        <View style={styles.statDiv} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: COLORS.error }]}>{total - score}</Text>
          <Text style={styles.statLabel}>Wrong</Text>
        </View>
        <View style={styles.statDiv} />
        <View style={styles.statItem}>
          <Text style={[styles.statNum, { color: COLORS.primary }]}>{pct}%</Text>
          <Text style={styles.statLabel}>Score</Text>
        </View>
      </View>

      {/* CTA Buttons */}
      <View style={styles.ctaWrap}>
        <Button
          title="🔄 Retry Quiz"
          onPress={() => navigation.replace('QuizQuestion', { quizId })}
          style={styles.ctaBtn}
        />
        {article && (
          <Button
            title="📖 Read Article Again"
            variant="secondary"
            onPress={() => navigation.navigate('Articles', {
              screen: 'ArticleDetail',
              params: { articleId: article.id },
            })}
            style={styles.ctaBtn}
          />
        )}
        <Button
          title="← Back to Articles"
          variant="secondary"
          onPress={() => navigation.navigate('Articles', { screen: 'ArticleList' })}
          style={styles.ctaBtn}
        />
      </View>

      {/* Question Breakdown */}
      <View style={styles.breakdownSection}>
        <Text style={styles.sectionTitle}>📋 Question Breakdown</Text>
        {quiz.questions.map((q, i) => (
          <QuestionBreakdown
            key={q.id}
            question={q}
            userAnswer={answers[q.id] ?? -1}
            index={i}
          />
        ))}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  hero: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
  resultTextWrap: { alignItems: 'center', marginTop: 24 },
  passBanner: { paddingHorizontal: 24, paddingVertical: 8, borderRadius: RADIUS.full, marginBottom: 12 },
  passText: { color: COLORS.white, fontSize: SIZES.lg, fontWeight: '800', letterSpacing: 1 },
  resultMsg: { fontSize: SIZES.base, color: COLORS.gray700, textAlign: 'center', lineHeight: 24 },
  timeBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.full,
    paddingHorizontal: 16, paddingVertical: 8, marginTop: 16, ...SHADOW.sm,
  },
  timeIcon: { fontSize: 16, marginRight: 6 },
  timeText: { fontSize: SIZES.base, fontWeight: '600', color: COLORS.gray700 },
  statsRow: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    marginHorizontal: 16, marginTop: 16,
    borderRadius: RADIUS.xl, padding: 20, ...SHADOW.sm,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: SIZES.xxl, fontWeight: '800' },
  statLabel: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 2 },
  statDiv: { width: 1, backgroundColor: COLORS.gray200 },
  ctaWrap: { paddingHorizontal: 16, marginTop: 16, gap: 10 },
  ctaBtn: { width: '100%' },
  breakdownSection: { paddingHorizontal: 16, marginTop: 24 },
  sectionTitle: { fontSize: SIZES.xl, fontWeight: '800', color: COLORS.gray900, marginBottom: 16 },
  breakdownCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 16, marginBottom: 12,
    borderLeftWidth: 4, ...SHADOW.sm,
  },
  breakdownHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  qNum: { fontSize: SIZES.sm, fontWeight: '700', color: COLORS.gray500 },
  breakdownIcon: { fontSize: 18 },
  qText: { fontSize: SIZES.base, fontWeight: '600', color: COLORS.gray800, marginBottom: 10, lineHeight: 22 },
  answerRow: {
    flexDirection: 'row', borderRadius: RADIUS.md,
    padding: 10, marginBottom: 6, alignItems: 'flex-start',
  },
  answerLabel: { fontSize: SIZES.sm, fontWeight: '700', marginRight: 6, flexShrink: 0 },
  answerText: { fontSize: SIZES.sm, flex: 1, lineHeight: 20 },
  explanationBox: {
    flexDirection: 'row', backgroundColor: COLORS.gray50,
    borderRadius: RADIUS.md, padding: 10, marginTop: 6,
  },
  explanationIcon: { fontSize: 14, marginRight: 8, marginTop: 1 },
  explanationText: { flex: 1, fontSize: SIZES.sm, color: COLORS.gray600, lineHeight: 20 },
});
