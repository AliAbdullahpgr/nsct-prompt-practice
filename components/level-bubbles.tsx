/** One answer-sheet row. Older reports have two marking runs; when they differ, both of their bubbles are filled. */
export function LevelBubbles({ runLevels }: { runLevels: number[] }) {
  const [first, second = first] = runLevels;
  const label = first === second ? `Level ${first} of 4` : `Level ${first} in one run and ${second} in the other, of 4`;
  return (
    <span className="bubbles" role="img" aria-label={label}>
      {[0, 1, 2, 3, 4].map((level) => (
        <span key={level} className={runLevels.includes(level) ? "bubble filled" : "bubble"}>
          {level}
        </span>
      ))}
    </span>
  );
}
