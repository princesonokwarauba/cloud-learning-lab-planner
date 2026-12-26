export default function CleanupChecklist({ exerciseId, cleanup, isCleanupComplete, toggleCleanup }) {
  const completedCount = cleanup.filter((_, i) => isCleanupComplete(exerciseId, i)).length;

  return (
    <div className="cleanup">
      <div className="cleanup__header">
        <h4 className="cleanup__title">
          🧹 Cleanup Checklist
        </h4>
        <span className="cleanup__count">
          {completedCount}/{cleanup.length} done
        </span>
      </div>
      <p className="cleanup__notice">
        Complete these steps after finishing the exercise to avoid unexpected AWS charges.
        Only delete resources you created in this exercise.
      </p>
      <ul className="cleanup__list" role="list">
        {cleanup.map((item, i) => {
          const done = isCleanupComplete(exerciseId, i);
          return (
            <li key={i} className={`cleanup__item${done ? " cleanup__item--done" : ""}`}>
              <label className="cleanup__label">
                <input
                  type="checkbox"
                  className="cleanup__checkbox"
                  checked={done}
                  onChange={() => toggleCleanup(exerciseId, i)}
                  aria-label={`Cleanup step ${i + 1}: ${item}`}
                />
                <span className="cleanup__text">{item}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
