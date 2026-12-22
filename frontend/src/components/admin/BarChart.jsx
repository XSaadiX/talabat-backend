// Dependency-free horizontal bar chart. Sizes are SVG attributes (not inline styles).
const LABEL_WIDTH = 150;
const BAR_MAX = 360;
const ROW_HEIGHT = 36;
const BAR_HEIGHT = 20;
const VALUE_GAP = 8;
const VIEW_WIDTH = LABEL_WIDTH + BAR_MAX + 120;

export default function BarChart({ data, formatValue = String, emptyText = "No data yet" }) {
  if (!data || data.length === 0) {
    return <p className="text-muted mb-0">{emptyText}</p>;
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const height = data.length * ROW_HEIGHT;

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
      className="w-100 chart-svg"
      role="img"
      aria-label="Bar chart"
    >
      {data.map((d, i) => {
        const y = i * ROW_HEIGHT;
        const barWidth = Math.max((d.value / max) * BAR_MAX, d.value > 0 ? 2 : 0);
        return (
          <g key={d.label}>
            <text
              x={LABEL_WIDTH - VALUE_GAP}
              y={y + ROW_HEIGHT / 2}
              textAnchor="end"
              dominantBaseline="middle"
              className="chart-label"
            >
              {d.label.length > 20 ? `${d.label.slice(0, 19)}…` : d.label}
            </text>
            <rect
              x={LABEL_WIDTH}
              y={y + (ROW_HEIGHT - BAR_HEIGHT) / 2}
              width={barWidth}
              height={BAR_HEIGHT}
              rx="4"
              className="chart-bar"
            />
            <text
              x={LABEL_WIDTH + barWidth + VALUE_GAP}
              y={y + ROW_HEIGHT / 2}
              dominantBaseline="middle"
              className="chart-label"
            >
              {formatValue(d.value)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
