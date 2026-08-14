type BookingDataStateProps =
  { state: "loading" } | { state: "error"; onRetry: () => void } | { state: "empty" };

export function BookingDataState(props: BookingDataStateProps) {
  const loading = props.state === "loading";
  const error = props.state === "error";
  const title = loading
    ? "Finding their next adventure…"
    : error
      ? "The class list didn’t load."
      : "More adventures are coming soon.";
  const description = loading
    ? "We’re checking the latest class times and available seats."
    : error
      ? "Check your connection, then try once more."
      : "There aren’t any trial classes available right now. Talk to us and we’ll help you find the next one.";

  return (
    <section
      aria-live="polite"
      className="mx-auto grid min-h-[calc(100vh_-_82px)] w-[calc(100%_-_48px)] max-w-[780px] place-items-center py-16 max-[700px]:min-h-[calc(100vh_-_70px)] max-[700px]:w-[calc(100%_-_32px)]"
      id="top"
      role={error ? "alert" : "status"}
    >
      <div className="w-full rounded-[28px] border-[1.5px] border-ink bg-white px-8 py-14 text-center shadow-[8px_8px_0_var(--color-yellow)] max-[700px]:px-6 max-[700px]:py-10">
        <span
          className={`mx-auto mb-7 ${error ? "grid size-14 place-items-center rounded-[18px] bg-[#ffe2dc] font-display text-2xl font-black text-[#a8442f]" : "empty-orbit block"}`}
          aria-hidden="true"
        >
          {error ? "!" : null}
        </span>
        <p className="font-utility text-[10px] font-extrabold tracking-[.11em] text-blue uppercase">
          {loading ? "Checking availability" : error ? "Try that again" : "No classes scheduled"}
        </p>
        <h1 className="mt-3 font-display text-[clamp(34px,6vw,52px)] leading-[1.05] font-bold tracking-[-.045em]">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-[470px] text-[15px] leading-7 text-muted">{description}</p>
        {error ? (
          <button
            className="mt-7 cursor-pointer rounded-full bg-blue px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#1746b8] transition hover:-translate-y-px hover:bg-[#2459cf]"
            onClick={props.onRetry}
            type="button"
          >
            Try again
          </button>
        ) : props.state === "empty" ? (
          <a
            className="mt-7 inline-flex rounded-full border-[1.5px] border-ink px-6 py-3 text-sm font-extrabold text-ink no-underline hover:border-blue hover:text-blue"
            href="mailto:hello@ottodot.com"
          >
            Talk to us
          </a>
        ) : null}
      </div>
    </section>
  );
}
