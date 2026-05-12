import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../store/AuthContext';
import { COLORS, SIZES, RADIUS } from '../utils/theme';

// Screens
import LoginScreen from '../screens/Auth/LoginScreen';
import SignUpScreen from '../screens/Auth/SignUpScreen';
import ArticleListScreen from '../screens/Articles/ArticleListScreen';
import ArticleDetailScreen from '../screens/Articles/ArticleDetailScreen';
import QuizListScreen from '../screens/Quiz/QuizListScreen';
import QuizQuestionScreen from '../screens/Quiz/QuizQuestionScreen';
import QuizSummaryScreen from '../screens/Quiz/QuizSummaryScreen';
import ProfileScreen from '../screens/Profile/ProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// ── Auth Stack ────────────────────────────────────────────────────────────────
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
}

// ── Articles Stack ────────────────────────────────────────────────────────────
function ArticlesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.white, elevation: 0, shadowOpacity: 0 },
        headerTintColor: COLORS.gray900,
        headerTitleStyle: { fontWeight: '800', fontSize: SIZES.lg },
      }}
    >
      <Stack.Screen
        name="ArticleList"
        component={ArticleListScreen}
        options={{ title: '📰 Articles' }}
      />
      <Stack.Screen
        name="ArticleDetail"
        component={ArticleDetailScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

// ── Quiz Stack ────────────────────────────────────────────────────────────────
function QuizStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.white, elevation: 0, shadowOpacity: 0 },
        headerTintColor: COLORS.gray900,
        headerTitleStyle: { fontWeight: '800', fontSize: SIZES.lg },
      }}
    >
      <Stack.Screen
        name="QuizList"
        component={QuizListScreen}
        options={{ title: '✏️ Quizzes' }}
      />
      <Stack.Screen
        name="QuizQuestion"
        component={QuizQuestionScreen}
        options={{ title: 'Quiz', headerLeft: null, gestureEnabled: false }}
      />
      <Stack.Screen
        name="QuizSummary"
        component={QuizSummaryScreen}
        options={{ title: '🏆 Results', headerLeft: null, gestureEnabled: false }}
      />
    </Stack.Navigator>
  );
}

// ── Tab Icon Component ────────────────────────────────────────────────────────
function TabIcon({ emoji, label, focused }) {
  return (
    <View style={[tabStyles.iconWrap, focused && tabStyles.iconWrapActive]}>
      <Text style={tabStyles.emoji}>{emoji}</Text>
      {focused && <Text style={tabStyles.label}>{label}</Text>}
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center', justifyContent: 'center',
    paddingVertical: 4, paddingHorizontal: 12,
    borderRadius: RADIUS.full, flexDirection: 'row', gap: 4,
  },
  iconWrapActive: { backgroundColor: COLORS.primaryLight },
  emoji: { fontSize: 22 },
  label: { fontSize: SIZES.sm, fontWeight: '700', color: COLORS.primary },
});

// ── Main Tab Navigator ────────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopWidth: 1,
          borderTopColor: COLORS.gray100,
          height: 70,
          paddingBottom: 14,
          paddingTop: 6,
        },

        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: '700',
          marginBottom: 3,
        },

        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray500,
      }}
    >
      {/* ARTICLES */}
      <Tab.Screen
        name="Articles"
        component={ArticlesStack}
        options={{
          tabBarLabel: 'Articles',

          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name="newspaper-outline"
              size={22}
              color={color}
            />
          ),
        }}
      />

      {/* QUIZ */}
      <Tab.Screen
        name="Quiz"
        component={QuizStack}
        options={{
          tabBarLabel: 'Quiz',

          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name="pencil-outline"
              size={22}
              color={color}
            />
          ),
        }}
      />

      {/* PROFILE */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',

          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name="person-outline"
              size={22}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ── Root Navigator ────────────────────────────────────────────────────────────
export default function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={rootStyles.splash}>
        <Text style={rootStyles.splashIcon}>📰</Text>
        <Text style={rootStyles.splashTitle}>ArticleQuiz</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

const rootStyles = StyleSheet.create({
  splash: {
    flex: 1, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  splashIcon: { fontSize: 64, marginBottom: 16 },
  splashTitle: {
    fontSize: SIZES.huge, fontWeight: '900',
    color: COLORS.white, letterSpacing: 1,
  },
});
