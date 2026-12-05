/** "What this means" and "What to do": the two things every result must say. */
export function Explain({ means, todo, remedy, labels }: {
  means?: string | string[]; todo?: string | string[]; remedy?: string;
  labels: { means: string; todo: string; remedy: string };
}) {
  const list = (v: string | string[]) => (Array.isArray(v) ? v : [v]);
  return (
    <div className="explain">
      {means ? (
        <div className="explain-block">
          <p className="explain-label">{labels.means}</p>
          {list(means).map((t) => <p key={t}>{t}</p>)}
        </div>
      ) : null}
      {todo ? (
        <div className="explain-block todo">
          <p className="explain-label">{labels.todo}</p>
          {list(todo).map((t) => <p key={t}>{t}</p>)}
        </div>
      ) : null}
      {remedy ? (
        <div className="explain-block remedy">
          <p className="explain-label">{labels.remedy}</p>
          <p>{remedy}</p>
        </div>
      ) : null}
    </div>
  );
}
