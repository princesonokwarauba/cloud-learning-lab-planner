import { useState, useEffect } from "react";

const STORAGE_KEY = "cllp_progress";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedSteps: {}, completedCleanup: {}, completedExercises: {}, quizAnswers: {} };
    const parsed = JSON.parse(raw);
    // Ensure the quizAnswers key exists for older stored data without resetting anything else
    if (!parsed.quizAnswers) parsed.quizAnswers = {};
    return parsed;
  } catch {
    return { completedSteps: {}, completedCleanup: {}, completedExercises: {}, quizAnswers: {} };
  }
}

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota exceeded or unavailable — fail silently
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(loadFromStorage);

  useEffect(() => {
    saveToStorage(progress);
  }, [progress]);

  // Toggle a single step checkbox for an exercise
  function toggleStep(exerciseId, stepIndex) {
    setProgress((prev) => {
      const exerciseSteps = prev.completedSteps[exerciseId] || {};
      const updated = {
        ...prev,
        completedSteps: {
          ...prev.completedSteps,
          [exerciseId]: {
            ...exerciseSteps,
            [stepIndex]: !exerciseSteps[stepIndex],
          },
        },
      };
      return updated;
    });
  }

  // Toggle a single cleanup checkbox for an exercise
  function toggleCleanup(exerciseId, cleanupIndex) {
    setProgress((prev) => {
      const exerciseCleanup = prev.completedCleanup[exerciseId] || {};
      return {
        ...prev,
        completedCleanup: {
          ...prev.completedCleanup,
          [exerciseId]: {
            ...exerciseCleanup,
            [cleanupIndex]: !exerciseCleanup[cleanupIndex],
          },
        },
      };
    });
  }

  // Mark or unmark an entire exercise as complete
  function toggleExercise(exerciseId) {
    setProgress((prev) => ({
      ...prev,
      completedExercises: {
        ...prev.completedExercises,
        [exerciseId]: !prev.completedExercises[exerciseId],
      },
    }));
  }

  // Save the chosen option index for a single quiz question.
  // Passing null clears the answer (used for retry).
  function saveQuizAnswer(exerciseId, questionIndex, chosenOptionIndex) {
    setProgress((prev) => {
      const exerciseAnswers = prev.quizAnswers[exerciseId] || {};
      const updatedAnswers =
        chosenOptionIndex === null
          ? (() => {
              const copy = { ...exerciseAnswers };
              delete copy[questionIndex];
              return copy;
            })()
          : { ...exerciseAnswers, [questionIndex]: chosenOptionIndex };
      return {
        ...prev,
        quizAnswers: {
          ...prev.quizAnswers,
          [exerciseId]: updatedAnswers,
        },
      };
    });
  }

  // Reset all progress (requires explicit call — not called automatically)
  function resetProgress() {
    const fresh = { completedSteps: {}, completedCleanup: {}, completedExercises: {}, quizAnswers: {} };
    setProgress(fresh);
  }

  function getStepCount(exerciseId, totalSteps) {
    const steps = progress.completedSteps[exerciseId] || {};
    return Object.values(steps).filter(Boolean).length;
  }

  function getCleanupCount(exerciseId, totalCleanup) {
    const cleanup = progress.completedCleanup[exerciseId] || {};
    return Object.values(cleanup).filter(Boolean).length;
  }

  function isExerciseComplete(exerciseId) {
    return !!progress.completedExercises[exerciseId];
  }

  function isStepComplete(exerciseId, stepIndex) {
    return !!(progress.completedSteps[exerciseId] || {})[stepIndex];
  }

  function isCleanupComplete(exerciseId, cleanupIndex) {
    return !!(progress.completedCleanup[exerciseId] || {})[cleanupIndex];
  }

  // Returns the saved option index for a question, or undefined if not answered
  function getQuizAnswer(exerciseId, questionIndex) {
    return (progress.quizAnswers[exerciseId] || {})[questionIndex];
  }

  // Returns { correct: number, total: number } for an exercise's quiz
  function getQuizScore(exerciseId, questions) {
    const answers = progress.quizAnswers[exerciseId] || {};
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.correctIndex) correct++;
    });
    return { correct, total: questions.length };
  }

  return {
    toggleStep,
    toggleCleanup,
    toggleExercise,
    saveQuizAnswer,
    resetProgress,
    getStepCount,
    getCleanupCount,
    isExerciseComplete,
    isStepComplete,
    isCleanupComplete,
    getQuizAnswer,
    getQuizScore,
    completedExercises: progress.completedExercises,
  };
}
