import { useState } from "react";
import ExerciseCard from "./ExerciseCard";
import { EXERCISES, SERVICES } from "../data/exercises";

const DIFFICULTIES = ["All", "Beginner", "Intermediate"];

export default function ExerciseList({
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
  const [serviceFilter, setServiceFilter] = useState("All");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [hideCompleted, setHideCompleted] = useState(false);

  const filtered = EXERCISES.filter((ex) => {
    if (serviceFilter !== "All" && ex.service !== serviceFilter) return false;
    if (difficultyFilter !== "All" && ex.difficulty !== difficultyFilter) return false;
    if (hideCompleted && isExerciseComplete(ex.id)) return false;
    return true;
  });

  return (
    <section className="exercise-list" aria-label="Exercise list">
      <div className="exercise-list__toolbar">
        <h2 className="exercise-list__heading">Exercises</h2>

        <div className="exercise-list__filters">
          {/* Service filter */}
          <div className="filter-group">
            <label className="filter-group__label" htmlFor="service-filter">Service</label>
            <select
              id="service-filter"
              className="filter-group__select"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
            >
              <option value="All">All services</option>
              {SERVICES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Difficulty filter */}
          <div className="filter-group">
            <label className="filter-group__label" htmlFor="difficulty-filter">Difficulty</label>
            <select
              id="difficulty-filter"
              className="filter-group__select"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Hide completed toggle */}
          <label className="filter-group__checkbox-label">
            <input
              type="checkbox"
              checked={hideCompleted}
              onChange={(e) => setHideCompleted(e.target.checked)}
            />
            Hide completed
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="exercise-list__empty">No exercises match the current filters.</p>
      ) : (
        <div className="exercise-list__grid">
          {filtered.map((ex) => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              isExerciseComplete={isExerciseComplete}
              isStepComplete={isStepComplete}
              isCleanupComplete={isCleanupComplete}
              toggleExercise={toggleExercise}
              toggleStep={toggleStep}
              toggleCleanup={toggleCleanup}
              getStepCount={getStepCount}
              getCleanupCount={getCleanupCount}
              getQuizAnswer={getQuizAnswer}
              saveQuizAnswer={saveQuizAnswer}
              getQuizScore={getQuizScore}
            />
          ))}
        </div>
      )}

      <p className="exercise-list__showing">
        Showing {filtered.length} of {EXERCISES.length} exercises
      </p>
    </section>
  );
}
