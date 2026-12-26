import { useState, useEffect } from "react";

/**
 * KnowledgeCheck
 *
 * Props:
 *   exerciseId   – string
 *   questions    – array of { question, options[], correctIndex, explanation }
 *   getQuizAnswer  – (exerciseId, qIndex) → saved option index | undefined
 *   saveQuizAnswer – (exerciseId, qIndex, optionIndex | null) → void
 */
export default function KnowledgeCheck({ exerciseId, questions, getQuizAnswer, saveQuizAnswer }) {
  // Local state for which option the user has selected in the current session
  // before submission. Keyed by question index.
  const [pending, setPending] = useState({});

  // Reset pending selections when the exercise changes
  useEffect(() => {
    setPending({});
  }, [exerciseId]);

  const totalQuestions = questions.length;
  const answeredCorrectly = questions.filter(
    (q, i) => getQuizAnswer(exerciseId, i) === q.correctIndex
  ).length;

  const allCorrect = answeredCorrectly === totalQuestions;

  function handleSelect(qIndex, optionIndex) {
    // Only allow selection if this question hasn't been answered correctly yet
    const saved = getQuizAnswer(exerciseId, qIndex);
    if (saved === questions[qIndex].correctIndex) return; // already correct — locked
    setPending((prev) => ({ ...prev, [qIndex]: optionIndex }));
  }

  function handleSubmit(qIndex) {
    const chosen = pending[qIndex];
    if (chosen === undefined) return;
    saveQuizAnswer(exerciseId, qIndex, chosen);
  }

  function handleRetry(qIndex) {
    // Clear saved answer and pending selection for this question
    saveQuizAnswer(exerciseId, qIndex, null);
    setPending((prev) => {
      const copy = { ...prev };
      delete copy[qIndex];
      return copy;
    });
  }

  return (
    <div className="quiz">
      {/* Score header */}
      <div className="quiz__header">
        <h4 className="quiz__title">🎯 Knowledge Check</h4>
        <span className="quiz__score">
          {answeredCorrectly}/{totalQuestions} correct
        </span>
      </div>

      {allCorrect && (
        <div className="quiz__complete-banner" role="status">
          ✅ All questions answered correctly!
        </div>
      )}

      <ol className="quiz__list" role="list">
        {questions.map((q, qIndex) => {
          const savedAnswer = getQuizAnswer(exerciseId, qIndex);
          const pendingAnswer = pending[qIndex];
          const isAnswered = savedAnswer !== undefined;
          const isCorrect = savedAnswer === q.correctIndex;
          const isWrong = isAnswered && !isCorrect;
          const selectedForSubmit = pendingAnswer !== undefined ? pendingAnswer : savedAnswer;

          return (
            <li
              key={qIndex}
              className={`quiz__question${isCorrect ? " quiz__question--correct" : ""}${isWrong ? " quiz__question--wrong" : ""}`}
            >
              <p className="quiz__question-text">
                <span className="quiz__question-num">{qIndex + 1}.</span> {q.question}
              </p>

              <div
                className="quiz__options"
                role="radiogroup"
                aria-label={`Options for question ${qIndex + 1}`}
              >
                {q.options.map((option, oIndex) => {
                  const isSelected = selectedForSubmit === oIndex;
                  const isSavedCorrect = isAnswered && oIndex === q.correctIndex;
                  const isSavedWrong = isAnswered && savedAnswer === oIndex && !isCorrect;

                  let optionClass = "quiz__option";
                  if (isAnswered) {
                    if (isSavedCorrect) optionClass += " quiz__option--correct";
                    else if (isSavedWrong) optionClass += " quiz__option--wrong";
                    else optionClass += " quiz__option--neutral";
                  } else if (isSelected) {
                    optionClass += " quiz__option--selected";
                  }

                  return (
                    <label key={oIndex} className={optionClass}>
                      <input
                        type="radio"
                        name={`quiz-${exerciseId}-q${qIndex}`}
                        value={oIndex}
                        checked={isSelected}
                        disabled={isAnswered}
                        onChange={() => handleSelect(qIndex, oIndex)}
                        aria-label={option}
                      />
                      <span className="quiz__option-text">{option}</span>
                      {isAnswered && isSavedCorrect && (
                        <span className="quiz__option-indicator" aria-hidden="true">✓</span>
                      )}
                      {isAnswered && isSavedWrong && (
                        <span className="quiz__option-indicator" aria-hidden="true">✗</span>
                      )}
                    </label>
                  );
                })}
              </div>

              {/* Feedback shown after answering */}
              {isAnswered && (
                <div
                  className={`quiz__feedback quiz__feedback--${isCorrect ? "correct" : "wrong"}`}
                  role="status"
                  aria-live="polite"
                >
                  <p className="quiz__feedback-verdict">
                    {isCorrect ? "✅ Correct!" : "❌ Not quite."}
                  </p>
                  <p className="quiz__feedback-explanation">{q.explanation}</p>
                  {isWrong && (
                    <button
                      className="btn btn--ghost btn--sm quiz__retry-btn"
                      onClick={() => handleRetry(qIndex)}
                    >
                      Try again
                    </button>
                  )}
                </div>
              )}

              {/* Submit button — shown only when a pending selection exists and not yet answered */}
              {!isAnswered && pendingAnswer !== undefined && (
                <button
                  className="btn btn--primary btn--sm quiz__submit-btn"
                  onClick={() => handleSubmit(qIndex)}
                >
                  Check answer
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
