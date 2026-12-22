// "★ 4.5 (12)" or "No reviews yet"
export default function Rating({ average, count }) {
  if (count === 0) return <span className="text-muted">No reviews yet</span>;
  return (
    <span>
      <span className="text-star">★</span> {average.toFixed(1)}{" "}
      <span className="text-muted">({count})</span>
    </span>
  );
}
