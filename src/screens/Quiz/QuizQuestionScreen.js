import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Alert, BackHandler,
} from 'react-native';
import { useAppContext } from '../../store/AppContext';
import { COLORS, SIZES, RADIUS, SHADOW } from '../../utils/theme';
import { Button } from '../../components/UI';

const TIMER_SECONDS = 30;

export default function QuizQuestionScreen({ route, navigation }) {
  const { quizId } = route.params;
  const { quizzes, completeQuiz } = useAppContext();
  const quiz = quizzes[quizId];

  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [totalTime, setTotalTime] = useState(0);
  const [confirmed, setConfirmed] = useState(false);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const timerAnim = useRef(new Animated.Value(1)).current;

  const question = quiz?.questions[current];
  const isLast = current === (quiz?.questions.length || 0) - 1;

  // Block hardware back
  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => handler.remove();
  }, []);

  // Question slide-in animation
  useEffect(() => {
    slideAnim.setValue(50);
    Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 80, friction: 10 }).start();
  }, [current]);

  // Progress bar
  useEffect(() => {
    const prog = quiz ? (current / quiz.questions.length) : 0;
    Animated.timing(progressAnim, { toValue: prog, duration: 400, useNativeDriver: false }).start();
  }, [current]);

  // Timer
  useEffect(() => {
    setTimeLeft(TIMER_SECONDS);
    timerAnim.setValue(1);
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval);
          handleAutoAdvance();
          return 0;
        }
        Animated.timing(timerAnim, {
          toValue: (t - 1) / TIMER_SECONDS,
          duration: 900,
          useNativeDriver: false,
        }).start();
        return t - 1;
      });
    }, 1000);
    setTotalTime(tt => tt + 1);
    const totalTimer = setInterval(() => setTotalTime(tt => tt + 1), 1000);
    return () => { clearInterval(interval); clearInterval(totalTimer); };
  }, [current]);

  const handleAutoAdvance = () => {
    if (selected === null) {
      const newAnswers = { ...answers, [question.id]: -1 };
      setAnswers(newAnswers);
      if (isLast) submitQuiz(newAnswers);
      else { setCurrent(c => c + 1); setSelected(null); setConfirmed(false); }
    }
  };

  const handleSelect = (idx) => {
    if (confirmed) return;
    setSelected(idx);
  };

  const handleNext = () => {
    if (selected === null) return;
    setConfirmed(true);
    const newAnswers = { ...answers, [question.id]: selected };
    setAnswers(newAnswers);

    if (isLast) {
      Alert.alert(
        'Submit Quiz?',
        'Are you sure you want to submit your answers?',
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setConfirmed(false) },
          { text: 'Submit', style: 'default', onPress: () => submitQuiz(newAnswers) },
        ]
      );
    } else {
      setTimeout(() => {
        setCurrent(c => c + 1);
        setSelected(null);
        setConfirmed(false);
      }, 400);
    }
  };

  const submitQuiz = (finalAnswers) => {
    const questions = quiz.questions;
    const score = questions.filter(q => finalAnswers[q.id] === q.answer).length;
    completeQuiz({
      quizId,
      score,
      total: questions.length,
      answers: finalAnswers,
      timeTaken: totalTime,
    });
    navigation.replace('QuizSummary', { quizId, answers: finalAnswers, timeTaken: totalTime });
  };

  if (!quiz || !question) return null;

  const timerColor = timerAnim.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [COLORS.error, COLORS.warning, COLORS.success],
  });
  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.counter}>Question {current + 1} of {quiz.questions.length}</Text>
          <Text style={styles.quizTitle} numberOfLines={1}>{quiz.articleTitle}</Text>
        </View>
        {/* Timer */}
        <Animated.View style={[styles.timerCircle, { borderColor: timerColor }]}>
          <Animated.Text style={[styles.timerText, { color: timerColor }]}>{timeLeft}</Animated.Text>
        </Animated.View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBg}>
        <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
      </View>

      {/* Question Card */}
      <Animated.View style={[styles.questionCard, { transform: [{ translateY: slideAnim }] }]}>
        <Text style={styles.questionText}>{question.text}</Text>
      </Animated.View>

      {/* Options */}
      <View style={styles.optionsWrap}>
        {question.options.map((opt, idx) => {
          let bg = COLORS.white;
          let borderColor = COLORS.gray200;
          let textColor = COLORS.gray800;
          if (selected === idx) {
            bg = COLORS.primaryLight;
            borderColor = COLORS.primary;
            textColor = COLORS.primary;
          }
          return (
            <TouchableOpacity
              key={idx}
              style={[styles.option, { backgroundColor: bg, borderColor }]}
              onPress={() => handleSelect(idx)}
              disabled={confirmed}
              accessibilityLabel={`Option ${optionLabels[idx]}: ${opt}`}
              activeOpacity={0.8}
            >
              <View style={[styles.optLabel, selected === idx && { backgroundColor: COLORS.primary }]}>
                <Text style={[styles.optLabelText, selected === idx && { color: COLORS.white }]}>
                  {optionLabels[idx]}
                </Text>
              </View>
              <Text style={[styles.optText, { color: textColor }]}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Bottom */}
      <View style={styles.bottom}>
        <Button
          title={isLast ? '✓ Submit Quiz' : 'Next →'}
          onPress={handleNext}
          disabled={selected === null}
          style={styles.nextBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 12,
    backgroundColor: COLORS.white, ...SHADOW.sm,
  },
  counter: { fontSize: SIZES.sm, color: COLORS.gray500, fontWeight: '600' },
  quizTitle: { fontSize: SIZES.base, fontWeight: '700', color: COLORS.gray900, maxWidth: 220 },
  timerCircle: {
    width: 52, height: 52, borderRadius: 26,
    borderWidth: 3, justifyContent: 'center', alignItems: 'center',
  },
  timerText: { fontSize: SIZES.lg, fontWeight: '800' },
  progressBg: { height: 4, backgroundColor: COLORS.gray200 },
  progressFill: { height: 4, backgroundColor: COLORS.primary },
  questionCard: {
    margin: 16, backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl, padding: 24, ...SHADOW.md,
  },
  questionText: { fontSize: SIZES.lg, fontWeight: '700', color: COLORS.gray900, lineHeight: 28 },
  optionsWrap: { paddingHorizontal: 16, gap: 10 },
  option: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderRadius: RADIUS.lg,
    padding: 14, minHeight: 54, ...SHADOW.sm,
  },
  optLabel: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.gray100,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  optLabelText: { fontSize: SIZES.sm, fontWeight: '700', color: COLORS.gray600 },
  optText: { flex: 1, fontSize: SIZES.base, lineHeight: 22 },
  bottom: { padding: 20, marginTop: 'auto' },
  nextBtn: { width: '100%' },
});
