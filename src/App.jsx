import Dashboard from "./components/Dashboard";
import ExerciseList from "./components/ExerciseList";
import { useProgress } from "./hooks/useProgress";
import "./App.css";

export default function App() {
  const {
    toggleStep,
    toggleCleanup,
    toggleExercise,
    resetProgress,
    getStepCount,
    getCleanupCount,
    getQuizAnswer,
    saveQuizAnswer,
    getQuizScore,
    isExerciseComplete,
    isStepComplete,
    isCleanupComplete,
    completedExercises,
  } = useProgress();

  function handleReset() {
    if (window.confirm("Reset all progress? This cannot be undone.")) {
      resetProgress();
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__brand">
            <span className="app-header__logo" aria-hidden="true">☁️</span>
            <div>
              <h1 className="app-header__title">Cloud Learning Lab Planner</h1>
              <p className="app-header__subtitle">
                Organise AWS hands-on exercises, track progress, and clean up safely
              </p>
            </div>
          </div>
          <span className="app-header__badge">AWS Amplify Hackathon</span>
        </div>
      </header>

      <main className="app-main">
        <Dashboard
          completedExercises={completedExercises}
          onReset={handleReset}
        />

        <ExerciseList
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
      </main>

      <footer className="app-footer">
        <p>
          Progress is saved in your browser&apos;s localStorage. No data leaves your device.
          Cost figures are illustrative only — verify current pricing at{" "}
          <a href="https://aws.amazon.com/pricing/" target="_blank" rel="noopener noreferrer">
            aws.amazon.com/pricing
          </a>.
        </p>
      </footer>
    </div>
  );
}
