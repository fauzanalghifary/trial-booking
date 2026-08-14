type SeatIndicatorProps = { confirmedSeats: number; capacity: number };

export function SeatIndicator({ confirmedSeats, capacity }: SeatIndicatorProps) {
  const available = Math.max(0, capacity - confirmedSeats);
  return (
    <div
      className="shrink-0 text-right text-[11px] font-bold text-muted max-[700px]:text-[9px]"
      aria-label={`${available} of ${capacity} seats available`}
    >
      <div aria-hidden="true" className="mb-[5px] flex justify-end gap-1">
        {Array.from({ length: capacity }, (_, seat) => (
          <span
            className={seat < confirmedSeats ? "seat-dot seat-dot--taken" : "seat-dot"}
            key={seat}
          />
        ))}
      </div>
      <span>
        {available === 0
          ? "Class full"
          : available === 1
            ? "1 seat left"
            : `${available} seats left`}
      </span>
    </div>
  );
}
