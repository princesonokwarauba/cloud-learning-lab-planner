import { useState } from "react";
import CleanupChecklist from "./CleanupChecklist";
import KnowledgeCheck from "./KnowledgeCheck";

export default function ExerciseCard({
  exercise,
  isExerciseComplete,
  isStepComplete,
  isCleanupComplete,
  toggleExercise,
  toggleStep,
  toggleCleanup,
  getStepCount,
  getCleanupCount,
  getQuizAnswer,
  saveQuizAnswer,
  getQuizScore,
}) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState("steps");

  const {
    id, service, serviceColor, title, difficulty, estimatedMinutes,
    description, steps, costInfo, cleanup,
    objectives, prerequisites, quiz,
  } = exercise;

  const complete = isExerciseComplete(id);
  const completedSteps = getStepCount(id, steps.length);
  const completedCleanup = getCleanupCount(id, cleanup.length);

  const quizScore = quiz ? getQuizScore(id, quiz) : null;
  const quizDone = quizScore && quizScore.correct === quizScore.total;

  const difficultyClass = `badge badge--${difficulty.toLowerCase()}`;

  const TABS = [
    { key: "steps",      label: `Steps (${completedSteps}/${steps.length})` },
    { key: "objectives", label: "Objectives" },
    { key: "cost",       label: "Cost Info" },
    { key: "cleanup",    label: `Cleanup (${completedCleanup}/${cleanup.length})` },
    { key: "quiz",       label: quizScore ? `Quiz (${quizScore.correct}/${quizScore.total})` : "Quiz" },
  ];

  return (
    <article
      className={`exercise-card${complete ? " exercise-card--complete" : ""}`}
      style={{ "--service-color": serviceColor }}
      aria-label={title}
    >
      {/* ── Card header ── */}
      <div className="exercise-card__header">
        <div className="exercise-card__meta">
          <span className="exercise-card__service" style={{ color: serviceColor }}>
            {service}
          </span>
          <span className={difficultyClass}>{difficulty}</span>
          <span className="badge badge--time">⏱ {estimatedMinutes} min</span>
          {quizDone && (
            <span className="badge badge--quiz-done">Quiz ✓</span>
          )}
        </div>

        <div className="exercise-card__title-row">
          <h3 className="exercise-card__title">{title}</h3>
          <label className="exercise-card__complete-label">
            <input
              type="checkbox"
              checked={complete}
              onChange={() => toggleExercise(id)}
              aria-label={`Mark ${title} as complete`}
            />
            <span className="exercise-card__complete-text">
              {complete ? "Completed ✓" : "Mark complete"}
            </span>
          </label>
        </div>

        <p className="exercise-card__description">{description}</p>

        <div className="exercise-card__progress-row">
          <span className="exercise-card__progress-label">
            Steps: {completedSteps}/{steps.length}
          </span>
          <span className="exercise-card__progress-label">
            Cleanup: {completedCleanup}/{cleanup.length}
          </span>
          {quizScore && (
            <span className="exercise-card__progress-label">
              Quiz: {quizScore.correct}/{quizScore.total}
            </span>
          )}
          <button
            className="btn btn--ghost btn--sm exercise-card__toggle"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls={`exercise-body-${id}`}
          >
            {expanded ? "Hide details ▲" : "Show details ▼"}
          </button>
        </div>
      </div>

      {/* ── Expandable body ── */}
      {expanded && (
        <div className="exercise-card__body" id={`exercise-body-${id}`}>
          {/* Tab bar */}
          <div className="tabs" role="tablist">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`tabs__tab${activeTab === tab.key ? " tabs__tab--active" : ""}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Steps tab */}
          {activeTab === "steps" && (
            <ol className="steps-list" role="list">
              {steps.map((step, i) => {
                const done = isStepComplete(id, i);
                return (
                  <li key={i} className={`steps-list__item${done ? " steps-list__item--done" : ""}`}>
                    <label className="steps-list__label">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleStep(id, i)}
                        aria-label={`Step ${i + 1}`}
                      />
                      <span className="steps-list__text">{step}</span>
                    </label>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Objectives tab */}
          {activeTab === "objectives" && (
            <div className="objectives-panel">
              {objectives && objectives.length > 0 && (
                <section className="objectives-section">
                  <h4 className="objectives-section__heading">🎯 Learning Objectives</h4>
                  <p className="objectives-section__sub">After completing this exercise, you should be able to:</p>
                  <ul className="objectives-list">
                    {objectives.map((obj, i) => (
                      <li key={i} className="objectives-list__item">{obj}</li>
                    ))}
                  </ul>
                </section>
              )}

              {prerequisites && (
                <section className="prereqs-section">
                  <h4 className="prereqs-section__heading">📋 Prerequisites</h4>

                  {prerequisites.billingWarning && (
                    <div className="prereqs-billing-warning" role="alert">
                      {prerequisites.billingWarning}
                    </div>
                  )}

                  {prerequisites.knowledge && prerequisites.knowledge.length > 0 && (
                    <div className="prereqs-group">
                      <h5 className="prereqs-group__label">Knowledge</h5>
                      <ul className="prereqs-list">
                        {prerequisites.knowledge.map((item, i) => (
                          <li key={i} className="prereqs-list__item">{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {prerequisites.tools && prerequisites.tools.length > 0 && (
                    <div className="prereqs-group">
                      <h5 className="prereqs-group__label">Tools</h5>
                      <ul className="prereqs-list">
                        {prerequisites.tools.map((item, i) => (
                          <li key={i} className="prereqs-list__item">{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {prerequisites.permissions && prerequisites.permissions.length > 0 && (
                    <div className="prereqs-group">
                      <h5 className="prereqs-group__label">AWS Permissions</h5>
                      <ul className="prereqs-list">
                        {prerequisites.permissions.map((item, i) => (
                          <li key={i} className="prereqs-list__item">{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {/* Cost tab */}
          {activeTab === "cost" && (
            <div className="cost-info">
              <div className="cost-info__banner">
                ⚠️ All cost figures below are <strong>illustrative only</strong>. Actual AWS charges
                depend on your account type, region, usage, and current pricing. Always verify at{" "}
                <a href="https://aws.amazon.com/pricing/" target="_blank" rel="noopener noreferrer">
                  aws.amazon.com/pricing
                </a>{" "}
                before starting this exercise.
              </div>
              <dl className="cost-info__list">
                <dt>Estimate</dt>
                <dd>{costInfo.estimate}</dd>
                {costInfo.freetier && (
                  <>
                    <dt>Free Tier</dt>
                    <dd>{costInfo.freetier}</dd>
                  </>
                )}
                <dt>Note</dt>
                <dd>{costInfo.note}</dd>
              </dl>
            </div>
          )}

          {/* Cleanup tab */}
          {activeTab === "cleanup" && (
            <CleanupChecklist
              exerciseId={id}
              cleanup={cleanup}
              isCleanupComplete={isCleanupComplete}
              toggleCleanup={toggleCleanup}
            />
          )}

          {/* Quiz tab */}
          {activeTab === "quiz" && quiz && (
            <KnowledgeCheck
              exerciseId={id}
              questions={quiz}
              getQuizAnswer={getQuizAnswer}
              saveQuizAnswer={saveQuizAnswer}
            />
          )}
        </div>
      )}
    </article>
  );
}
