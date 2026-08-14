type StepHeadingProps = { step: number; kicker: string; title: string; id: string };

export function StepHeading({ step, kicker, title, id }: StepHeadingProps) {
  return (
    <div className="mb-[22px] flex items-center gap-[15px]">
      <span
        aria-hidden="true"
        className="grid size-[42px] shrink-0 place-items-center rounded-full border-2 border-ink font-utility text-sm font-extrabold shadow-[3px_3px_0_var(--color-yellow)]"
      >
        {step}
      </span>
      <div>
        <p className="font-utility text-[11px] font-extrabold tracking-[.11em] text-blue uppercase">
          {kicker}
        </p>
        <h2 className="mt-[3px] font-display text-[26px] font-bold tracking-[-.035em]" id={id}>
          {title}
        </h2>
      </div>
    </div>
  );
}
