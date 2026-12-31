export default function JourneyStats({ total, longestStreak }) {
  return (
    <div className="mb-6 text-center text-sm text-zinc-400">
      <span className="text-zinc-200">{total} days logged</span>
      {longestStreak > 0 && (
        <span>, with a longest streak of {longestStreak} days</span>
      )}
    </div>
  );
}
