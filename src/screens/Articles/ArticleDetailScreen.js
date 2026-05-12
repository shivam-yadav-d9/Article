import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, Animated, Dimensions,
} from 'react-native';
import { useAppContext } from '../../store/AppContext';
import { COLORS, SIZES, RADIUS, SHADOW, getCategoryColor } from '../../utils/theme';
import { Button } from '../../components/UI';

const { width: W } = Dimensions.get('window');

export default function ArticleDetailScreen({ route, navigation }) {
  const { articleId } = route.params;
  const { articles, bookmarks, toggleBookmark, quizzes } = useAppContext();
  const article = articles.find(a => a.id === articleId);
  const [scrollProgress] = useState(new Animated.Value(0));
  const scrollRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(1);
  const [scrollViewHeight, setScrollViewHeight] = useState(1);

  if (!article) return null;

  const isBookmarked = bookmarks.includes(article.id);
  const quiz = quizzes[article.quizId];

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollProgress } } }],
    { useNativeDriver: false }
  );

  const progressWidth = scrollProgress.interpolate({
    inputRange: [0, Math.max(contentHeight - scrollViewHeight, 1)],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      {/* Scroll Progress Bar */}
      <View style={styles.progressBg}>
        <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onLayout={e => setScrollViewHeight(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setContentHeight(h)}
      >
        {/* Hero Image */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: article.thumbnail }} style={styles.heroImage} />
          <View style={styles.heroOverlay} />
          {/* Back & Bookmark Row */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.goBack()}
              accessibilityLabel="Go back"
            >
              <Text style={styles.iconBtnText}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => toggleBookmark(article.id)}
              accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
            >
              <Text style={styles.iconBtnText}>{isBookmarked ? '🔖' : '🏷️'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.content}>
          {/* Category + Read Time */}
          <View style={styles.metaRow}>
            <View style={[styles.catBadge, { backgroundColor: getCategoryColor(article.category) + '20' }]}>
              <Text style={[styles.catText, { color: getCategoryColor(article.category) }]}>
                {article.category}
              </Text>
            </View>
            <Text style={styles.readTime}>⏱ {article.readTime}</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>{article.title}</Text>

          {/* Author Row */}
          <View style={styles.authorRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarChar}>{article.author.charAt(0)}</Text>
            </View>
            <View>
              <Text style={styles.authorName}>{article.author}</Text>
              <Text style={styles.publishDate}>
                {new Date(article.publishDate).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Article Body */}
          {article.content.split('\n\n').map((para, i) => (
            <Text key={i} style={styles.paragraph}>{para.trim()}</Text>
          ))}

          {/* Quiz CTA */}
          {quiz ? (
            <View style={styles.quizCTA}>
              <View style={styles.quizCTAHeader}>
                <Text style={styles.quizCTAIcon}>✏️</Text>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.quizCTATitle}>Test Your Knowledge</Text>
                  <Text style={styles.quizCTASub}>
                    {quiz.questions.length} questions · {quiz.estimatedTime} · {quiz.difficulty}
                  </Text>
                </View>
              </View>
              <Button
                title="Take Quiz on this Article"
                onPress={() => navigation.navigate('Quiz', {
                  screen: 'QuizQuestion',
                  params: { quizId: article.quizId },
                })}
                style={styles.quizBtn}
              />
            </View>
          ) : null}

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  progressBg: { height: 3, backgroundColor: COLORS.gray200 },
  progressBar: { height: 3, backgroundColor: COLORS.primary },
  heroWrap: { position: 'relative' },
  heroImage: { width: W, height: 260 },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  topBar: {
    position: 'absolute', top: 50, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16,
  },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center', alignItems: 'center',
  },
  iconBtnText: { fontSize: 20 },
  content: { padding: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  catBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: RADIUS.full },
  catText: { fontSize: SIZES.sm, fontWeight: '700' },
  readTime: { fontSize: SIZES.sm, color: COLORS.gray500 },
  title: { fontSize: SIZES.xxl, fontWeight: '800', color: COLORS.gray900, lineHeight: 34, marginBottom: 16 },
  authorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  avatarChar: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  authorName: { fontSize: SIZES.base, fontWeight: '600', color: COLORS.gray800 },
  publishDate: { fontSize: SIZES.xs, color: COLORS.gray500, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.gray100, marginBottom: 20 },
  paragraph: {
    fontSize: SIZES.base, color: COLORS.gray700, lineHeight: 28,
    marginBottom: 16, letterSpacing: 0.1,
  },
  quizCTA: {
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.xl,
    padding: 20, marginTop: 24,
  },
  quizCTAHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  quizCTAIcon: { fontSize: 32 },
  quizCTATitle: { fontSize: SIZES.lg, fontWeight: '700', color: COLORS.gray900 },
  quizCTASub: { fontSize: SIZES.sm, color: COLORS.gray600, marginTop: 2 },
  quizBtn: { width: '100%' },
});
