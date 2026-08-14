type SeatIndicatorProps = { confirmedSeats: number };

export function SeatIndicator({ confirmedSeats }: SeatIndicatorProps) {
  const available = 4 - confirmedSeats;
  return (
    <div className="shrink-0 text-right text-[11px] font-bold text-muted max-[700px]:text-[9px]" aria-label={`${available} of 4 seats available`}>
      <div aria-hidden="true" className="mb-[5px] flex justify-end gap-1">
        {[0, 1, 2, 3].map((seat) => <span className={seat < confirmedSeats ? "seat-dot seat-dot--taken" : "seat-dot"} key={seat} />)}
      </div>
      <span>{available === 0 ? "Class full" : available === 1 ? "1 seat left" : `${available} seats left`}</span>
    </div>
  );
}
