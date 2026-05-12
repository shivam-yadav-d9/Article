import React, { createContext, useContext, useReducer } from 'react';
import { ARTICLES, QUIZZES } from '../data/mockData';

const AppContext = createContext(null);

const initialState = {
  articles: ARTICLES,
  quizzes: QUIZZES,
  bookmarks: [],
  quizHistory: [],
  completedQuizzes: {},
  selectedCategory: 'All',
  isDarkMode: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_BOOKMARK': {
      const id = action.payload;
      const exists = state.bookmarks.includes(id);
      const articles = state.articles.map(a =>
        a.id === id ? { ...a, bookmarked: !a.bookmarked } : a
      );
      return {
        ...state,
        articles,
        bookmarks: exists ? state.bookmarks.filter(b => b !== id) : [...state.bookmarks, id],
      };
    }
    case 'SET_CATEGORY':
      return { ...state, selectedCategory: action.payload };
    case 'COMPLETE_QUIZ': {
      const { quizId, score, total, answers, timeTaken } = action.payload;
      const historyEntry = {
        id: Date.now().toString(),
        quizId,
        articleTitle: state.quizzes[quizId]?.articleTitle || '',
        score,
        total,
        answers,
        timeTaken,
        date: new Date().toISOString(),
      };
      return {
        ...state,
        quizHistory: [historyEntry, ...state.quizHistory],
        completedQuizzes: {
          ...state.completedQuizzes,
          [quizId]: { score, total },
        },
      };
    }
    case 'TOGGLE_DARK_MODE':
      return { ...state, isDarkMode: !state.isDarkMode };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const toggleBookmark = (articleId) =>
    dispatch({ type: 'TOGGLE_BOOKMARK', payload: articleId });

  const setCategory = (category) =>
    dispatch({ type: 'SET_CATEGORY', payload: category });

  const completeQuiz = (data) =>
    dispatch({ type: 'COMPLETE_QUIZ', payload: data });

  const toggleDarkMode = () =>
    dispatch({ type: 'TOGGLE_DARK_MODE' });

  const filteredArticles =
    state.selectedCategory === 'All'
      ? state.articles
      : state.articles.filter(a => a.category === state.selectedCategory);

  const bookmarkedArticles = state.articles.filter(a =>
    state.bookmarks.includes(a.id)
  );

  return (
    <AppContext.Provider
      value={{
        ...state,
        filteredArticles,
        bookmarkedArticles,
        toggleBookmark,
        setCategory,
        completeQuiz,
        toggleDarkMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
