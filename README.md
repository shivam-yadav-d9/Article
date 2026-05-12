# ArticleQuiz App

A cross-platform React Native (Expo) mobile app with authentication, article browsing, MCQ quizzes, and profile management.

---

## 🚀 Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server
npx expo start

# 3. Scan QR code with Expo Go app (iOS/Android)
#    OR press 'a' for Android emulator, 'i' for iOS simulator
```

---

## 📁 Folder Structure

```
myapp/
├── App.js                          ← Root entry, all providers
├── package.json
├── babel.config.js
├── eslint.config.js
└── src/
    ├── api/                        ← (Axios instance, endpoints – extend here)
    ├── assets/                     ← Images, fonts, icons
    ├── components/
    │   └── UI.js                   ← Button, CategoryChip, DifficultyBadge,
    │                                  SkeletonCard, EmptyState, ScoreCircle
    ├── data/
    │   └── mockData.js             ← 10 articles + 5 quizzes (hardcoded JSON)
    ├── hooks/                      ← (custom hooks – extend here)
    ├── navigation/
    │   └── RootNavigator.js        ← AuthStack, ArticlesStack, QuizStack,
    │                                  MainTabs, RootNavigator
    ├── screens/
    │   ├── Auth/
    │   │   ├── LoginScreen.js      ← Email/password login with validation
    │   │   └── SignUpScreen.js     ← Registration with confirm password
    │   ├── Articles/
    │   │   ├── ArticleListScreen.js  ← Category filter, search, infinite scroll
    │   │   └── ArticleDetailScreen.js ← Full content, scroll progress, bookmark, quiz CTA
    │   ├── Quiz/
    │   │   ├── QuizListScreen.js    ← All quizzes, search, completed badge
    │   │   ├── QuizQuestionScreen.js ← MCQ with timer, progress, animations
    │   │   └── QuizSummaryScreen.js  ← Score circle, pass/fail, breakdown
    │   └── Profile/
    │       └── ProfileScreen.js    ← Avatar, stats, quiz history, bookmarks, logout
    ├── store/
    │   ├── AuthContext.js          ← Auth state + AsyncStorage persistence
    │   └── AppContext.js           ← Articles, quizzes, bookmarks, history
    ├── types/                      ← (TypeScript interfaces – extend here)
    └── utils/
        └── theme.js                ← Colors, sizes, radius, shadows
```

---

## 🗂 Data Source

All data is hardcoded in `src/data/mockData.js`:
- **10 articles** across Technology, Science, Health, Business categories
- **5 quizzes** with 5 questions each, including explanations
- **Mock auth** — any email + password ≥ 6 chars works

To connect a real API, update `src/api/` with an Axios instance and replace mock calls in contexts.

---

## ✅ Features Implemented

| Feature | Status |
|---|---|
| Login with validation + show/hide password | ✅ |
| Sign-Up with confirm password | ✅ |
| JWT token persistence via AsyncStorage | ✅ |
| Bottom Tab Navigation (Articles / Quiz / Profile) | ✅ |
| Article list with category filter chips | ✅ |
| Infinite scroll / pagination | ✅ |
| Pull-to-refresh | ✅ |
| Loading skeleton animation | ✅ |
| Search articles | ✅ |
| Article detail with scroll progress indicator | ✅ |
| Bookmark / save-for-later toggle | ✅ |
| 'Take Quiz on this Article' CTA | ✅ |
| Quiz list with difficulty badge + completion status | ✅ |
| MCQ question screen with 30s timer | ✅ |
| Question counter + progress bar | ✅ |
| Slide-in animation per question | ✅ |
| Submit confirmation dialog | ✅ |
| Quiz result with score circle + pass/fail banner | ✅ |
| Per-question breakdown with explanations | ✅ |
| Retry Quiz / Read Article / Back to Articles CTAs | ✅ |
| Profile with initials avatar, stats | ✅ |
| Quiz history list | ✅ |
| Bookmarked articles section | ✅ |
| Dark mode toggle (UI) | ✅ |
| Logout with AsyncStorage clear | ✅ |
| accessibilityLabel on all interactive elements | ✅ |
| StyleSheet API (no inline styles / TypeScript) | ✅ |

---

## 🔧 Extend / Connect Real API

Replace mock calls in `AuthContext.js` and `AppContext.js` with real endpoints:

```
POST /auth/login          → { token, user }
POST /auth/register       → { success }
GET  /articles?page=1     → paginated list
GET  /articles/:id        → full article
GET  /quiz/:id            → { questions: [...] }
POST /quiz/:id/submit     → { score, breakdown }
```
