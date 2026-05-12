import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, RefreshControl, TextInput,
} from 'react-native';
import { useAppContext } from '../../store/AppContext';
import { COLORS, SIZES, RADIUS, SHADOW, getCategoryColor } from '../../utils/theme';
import { CategoryChip, SkeletonCard, EmptyState } from '../../components/UI';

const CATEGORIES = ['All', 'Technology', 'Science', 'Health', 'Business', 'Sports'];
const PAGE_SIZE = 5;

function ArticleCard({ article, onPress }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(article)}
      accessibilityLabel={`Read article: ${article.title}`}
      activeOpacity={0.85}
    >
      <Image source={{ uri: article.thumbnail }} style={styles.cardImage} />
      <View style={styles.cardBody}>
        <View style={styles.cardMeta}>
          <View style={[styles.catBadge, { backgroundColor: getCategoryColor(article.category) + '20' }]}>
            <Text style={[styles.catText, { color: getCategoryColor(article.category) }]}>
              {article.category}
            </Text>
          </View>
          <Text style={styles.readTime}>⏱ {article.readTime}</Text>
        </View>
        <Text style={styles.cardTitle} numberOfLines={2}>{article.title}</Text>
        <Text style={styles.cardExcerpt} numberOfLines={2}>{article.excerpt}</Text>
        <View style={styles.cardFooter}>
          <View style={styles.authorRow}>
            <View style={styles.avatarSmall}>
              <Text style={styles.avatarChar}>{article.author.charAt(0)}</Text>
            </View>
            <Text style={styles.authorName}>{article.author}</Text>
          </View>
          <Text style={styles.dateText}>{formatDate(article.publishDate)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function ArticleListScreen({ navigation }) {
  const { filteredArticles, selectedCategory, setCategory } = useAppContext();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const isFirstLoad = useRef(true);

  // Simulate initial load skeleton
  const [initialLoading, setInitialLoading] = useState(true);
  React.useEffect(() => {
    const t = setTimeout(() => { setInitialLoading(false); isFirstLoad.current = false; }, 800);
    return () => clearTimeout(t);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => { setRefreshing(false); setPage(1); }, 1000);
  }, []);

  const onEndReached = () => {
    if (loading) return;
    setLoading(true);
    setTimeout(() => { setPage(p => p + 1); setLoading(false); }, 600);
  };

  const filtered = filteredArticles.filter(a =>
    search ? a.title.toLowerCase().includes(search.toLowerCase()) : true
  );
  const displayed = filtered.slice(0, page * PAGE_SIZE);

  const renderItem = useCallback(({ item }) => (
    <ArticleCard
      article={item}
      onPress={a => navigation.navigate('ArticleDetail', { articleId: a.id })}
    />
  ), [navigation]);

  const keyExtractor = useCallback(item => item.id, []);

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search articles..."
            placeholderTextColor={COLORS.gray400}
            value={search}
            onChangeText={setSearch}
            accessibilityLabel="Search articles"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')} accessibilityLabel="Clear search">
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {initialLoading ? (
        <View>
          {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
        </View>
      ) : (
        <FlatList
          data={displayed}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View>
              <FlatList
                horizontal
                data={CATEGORIES}
                keyExtractor={c => c}
                renderItem={({ item }) => (
                  <CategoryChip
                    label={item}
                    selected={selectedCategory === item}
                    onPress={() => { setCategory(item); setPage(1); }}
                    color={item === 'All' ? COLORS.primary : getCategoryColor(item)}
                  />
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chips}
              />
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon="📭"
              title="No articles found"
              message="Try a different category or search term"
            />
          }
          ListFooterComponent={loading ? <SkeletonCard /> : null}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          getItemLayout={(_, index) => ({ length: 320, offset: 320 * index, index })}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.full,
    paddingHorizontal: 14, height: 46, ...SHADOW.sm,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: SIZES.base, color: COLORS.gray900 },
  clearIcon: { fontSize: 14, color: COLORS.gray400, padding: 4 },
  chips: { paddingHorizontal: 16, paddingVertical: 12 },
  listContent: { paddingBottom: 24 },
  card: {
    marginHorizontal: 16, marginBottom: 16,
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    overflow: 'hidden', ...SHADOW.md,
  },
  cardImage: { width: '100%', height: 180 },
  cardBody: { padding: 16 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  catText: { fontSize: SIZES.xs, fontWeight: '700' },
  readTime: { fontSize: SIZES.xs, color: COLORS.gray500 },
  cardTitle: { fontSize: SIZES.lg, fontWeight: '700', color: COLORS.gray900, marginBottom: 6, lineHeight: 24 },
  cardExcerpt: { fontSize: SIZES.sm, color: COLORS.gray500, lineHeight: 20, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  authorRow: { flexDirection: 'row', alignItems: 'center' },
  avatarSmall: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center', marginRight: 6,
  },
  avatarChar: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  authorName: { fontSize: SIZES.xs, color: COLORS.gray600, fontWeight: '500' },
  dateText: { fontSize: SIZES.xs, color: COLORS.gray400 },
});
