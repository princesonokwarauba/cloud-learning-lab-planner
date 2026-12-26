import { EXERCISES, SERVICES, SERVICE_META } from "../data/exercises";

export default function Dashboard({ completedExercises, onReset }) {
  const totalExercises = EXERCISES.length;
  const totalCompleted = Object.values(completedExercises).filter(Boolean).length;
  const overallPct = totalExercises === 0 ? 0 : Math.round((totalCompleted / totalExercises) * 100);

  const serviceStats = SERVICES.map((service) => {
    const serviceExercises = EXERCISES.filter((e) => e.service === service);
    const serviceCompleted = serviceExercises.filter((e) => completedExercises[e.id]).length;
    const meta = SERVICE_META[service];
    return { service, meta, total: serviceExercises.length, completed: serviceCompleted };
  });

  return (
    <section className="dashboard" aria-label="Learning progress dashboard">
      <h2 className="dashboard__heading">Your Progress</h2>

      <div className="dashboard__overall">
        <div className="dashboard__overall-label">
          <span>Overall completion</span>
          <span className="dashboard__overall-pct">{overallPct}%</span>
        </div>
        <div className="progress-bar" role="progressbar" aria-valuenow={overallPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-bar__fill" style={{ width: `${overallPct}%` }} />
        </div>
        <p className="dashboard__overall-sub">
          {totalCompleted} of {totalExercises} exercises marked complete
        </p>
      </div>

      <div className="dashboard__services">
        {serviceStats.map(({ service, meta, total, completed }) => {
          const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
          return (
            <div key={service} className="service-card" style={{ "--service-color": meta.color }}>
              <div className="service-card__header">
                <span className="service-card__icon" aria-hidden="true">{meta.icon}</span>
                <span className="service-card__label">{meta.label}</span>
              </div>
              <div className="service-card__count">
                {completed}/{total}
              </div>
              <div
                className="progress-bar progress-bar--sm"
                role="progressbar"
                aria-label={`${service} progress`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="progress-bar__fill" style={{ width: `${pct}%` }} />
              </div>
              <p className="service-card__pct">{pct}% complete</p>
            </div>
          );
        })}
      </div>

      {totalCompleted > 0 && (
        <div className="dashboard__reset">
          <button
            className="btn btn--ghost btn--sm"
            onClick={onReset}
            aria-label="Reset all progress"
          >
            Reset all progress
          </button>
        </div>
      )}
    </section>
  );
}
