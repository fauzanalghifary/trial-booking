"use client";

import { useEffect, useState } from "react";
import { fetchCollection, fetchResource } from "@/lib/api-client";
import type { TrialClassApiResource, TrialClassRosterApiResource } from "@/lib/api-types";
import { ClassIcon } from "./class-icon";
import { SiteHeader } from "./site-header";

type LoadState = "loading" | "ready" | "error";

const classTimeZone = "Asia/Jakarta";
const iconClasses = {
  coral: "bg-[#fff0ea] text-[#e46b50]",
  blue: "bg-[#eaf1ff] text-blue",
  mint: "bg-[#e7f7f0] text-[#248669]",
} as const;
const avatarClasses = {
  yellow: "bg-yellow text-ink",
  coral: "bg-[#ff8a70] text-white",
} as const;

function formatClassTime(startsAtValue: string, durationMinutes: number) {
  const startsAt = new Date(startsAtValue);
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
  const date = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: classTimeZone,
  }).format(startsAt);
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: classTimeZone,
  });

  return `${date} · ${time.format(startsAt)}–${time.format(endsAt)}`;
}

export function RosterExperience() {
  const [classes, setClasses] = useState<TrialClassApiResource[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [classesState, setClassesState] = useState<LoadState>("loading");
  const [rosterState, setRosterState] = useState<LoadState>("loading");
  const [roster, setRoster] = useState<TrialClassRosterApiResource | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchCollection<TrialClassApiResource>("/api/trial-classes", controller.signal)
      .then((resources) => {
        setClasses(resources);
        setSelectedClassId((current) =>
          resources.some((trialClass) => trialClass.id === current)
            ? current
            : (resources[0]?.id ?? null),
        );
        setClassesState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Failed to load trial classes for roster", error);
        setClassesState("error");
      });

    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    if (!selectedClassId) return;

    const controller = new AbortController();

    fetchResource<TrialClassRosterApiResource>(
      `/api/trial-classes/${selectedClassId}/roster`,
      controller.signal,
    )
      .then((resource) => {
        setRoster(resource);
        setRosterState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Failed to load class roster", error);
        setRosterState("error");
      });

    return () => controller.abort();
  }, [selectedClassId, reloadKey]);

  function reloadRosterData() {
    setClassesState("loading");
    setRosterState("loading");
    setRoster(null);
    setReloadKey((key) => key + 1);
  }

  function selectClass(trialClassId: string) {
    if (trialClassId === selectedClassId) return;
    setRosterState("loading");
    setRoster(null);
    setSelectedClassId(trialClassId);
  }

  return (
    <main className="min-h-screen">
      <SiteHeader current="roster" />
      <div className="mx-auto w-[calc(100%_-_48px)] max-w-[1180px] pt-[64px] pb-24 max-[700px]:w-[calc(100%_-_32px)] max-[700px]:pt-11">
        <section
          aria-labelledby="roster-title"
          className="grid grid-cols-[minmax(0,1.35fr)_minmax(270px,.65fr)] items-end gap-12 pb-11 max-[860px]:grid-cols-1 max-[860px]:gap-5"
        >
          <div>
            <p className="font-utility text-[11px] font-extrabold tracking-[.11em] text-blue uppercase">
              Teacher view
            </p>
            <h1
              className="mt-3 font-display text-[clamp(44px,5.5vw,70px)] leading-[.98] font-bold tracking-[-.05em]"
              id="roster-title"
            >
              Class roster
              <br />
              mission board.
            </h1>
          </div>
          <p className="mb-1 max-w-[390px] text-[16px] leading-7 text-muted">
            Choose a trial class to see who has a confirmed seat. Pending and unsuccessful payments
            are not included.
          </p>
        </section>

        {classesState === "error" ? (
          <section className="rounded-[24px] border border-[#f0b3a6] bg-white p-8 text-center shadow-[0_8px_28px_rgb(21_33_61_/_7%)]">
            <h2 className="font-display text-2xl font-bold">The class list didn’t load.</h2>
            <p className="mt-2 text-sm text-muted">Try the request again.</p>
            <button
              className="mt-5 cursor-pointer rounded-full bg-blue px-5 py-3 text-sm font-extrabold text-white"
              onClick={reloadRosterData}
              type="button"
            >
              Reload classes
            </button>
          </section>
        ) : classesState === "loading" ? (
          <div className="grid min-h-[340px] place-items-center rounded-[26px] border border-line bg-white/75 text-sm font-bold text-muted">
            Loading class rosters…
          </div>
        ) : (
          <div className="grid grid-cols-[330px_minmax(0,1fr)] items-start gap-7 max-[900px]:grid-cols-1">
            <nav
              aria-label="Trial classes"
              className="grid gap-3 max-[900px]:grid-cols-3 max-[700px]:grid-cols-1"
            >
              {classes.map((trialClass) => {
                const selected = trialClass.id === selectedClassId;
                return (
                  <button
                    aria-pressed={selected}
                    className={`grid cursor-pointer grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 rounded-[19px] border p-3.5 text-left transition hover:-translate-y-px max-[900px]:grid-cols-[44px_minmax(0,1fr)] ${
                      selected
                        ? "border-blue bg-white shadow-[4px_4px_0_rgb(49_105_232_/_16%)]"
                        : "border-line bg-white/75 hover:border-[#aab9d4]"
                    }`}
                    key={trialClass.id}
                    onClick={() => selectClass(trialClass.id)}
                    type="button"
                  >
                    <span
                      className={`grid size-12 place-items-center rounded-[14px] max-[900px]:size-11 ${iconClasses[trialClass.color]}`}
                    >
                      <ClassIcon className="size-8" icon={trialClass.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-display text-[15px] font-bold">
                        {trialClass.title}
                      </span>
                      <span className="mt-1 block text-[10px] font-bold text-muted">
                        {trialClass.teacher}
                      </span>
                    </span>
                    <span className="rounded-full bg-[#eef3fb] px-2 py-1 font-utility text-[9px] font-extrabold text-blue max-[900px]:col-start-2 max-[900px]:w-fit">
                      {trialClass.confirmedSeats}/{trialClass.capacity}
                    </span>
                  </button>
                );
              })}
            </nav>

            <section
              aria-live="polite"
              className="min-h-[430px] overflow-hidden rounded-[28px] border-[1.5px] border-ink bg-white shadow-[8px_8px_0_var(--color-yellow)]"
            >
              {rosterState === "loading" ? (
                <div className="grid min-h-[430px] place-items-center text-sm font-bold text-muted">
                  Loading confirmed students…
                </div>
              ) : rosterState === "error" || !roster ? (
                <div className="grid min-h-[430px] place-items-center px-8 text-center">
                  <div>
                    <h2 className="font-display text-2xl font-bold">This roster didn’t load.</h2>
                    <button
                      className="mt-4 cursor-pointer text-sm font-extrabold text-blue underline underline-offset-4"
                      onClick={reloadRosterData}
                      type="button"
                    >
                      Try again
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="border-b border-line bg-[#f8faff] px-7 py-6 max-[600px]:px-5">
                    <div className="flex flex-wrap items-start justify-between gap-5">
                      <div>
                        <p className="font-utility text-[9px] font-extrabold tracking-[.11em] text-blue uppercase">
                          {roster.trialClass.topic}
                        </p>
                        <h2 className="mt-1.5 font-display text-[28px] font-bold tracking-[-.03em]">
                          {roster.trialClass.title}
                        </h2>
                        <p className="mt-2 text-xs font-semibold text-muted">
                          {formatClassTime(
                            roster.trialClass.startsAt,
                            roster.trialClass.durationMinutes,
                          )}
                        </p>
                      </div>
                      <div className="rounded-[17px] bg-blue px-4 py-3 text-center text-white shadow-[0_4px_0_#1746b8]">
                        <strong className="block font-display text-2xl leading-none">
                          {roster.students.length}/{roster.trialClass.capacity}
                        </strong>
                        <span className="mt-1 block font-utility text-[8px] font-bold tracking-[.08em] uppercase">
                          confirmed
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-7 max-[600px]:p-5">
                    <div className="mb-4 flex items-center justify-between gap-4">
                      <h3 className="font-display text-lg font-bold">Students</h3>
                      <span className="text-xs font-semibold text-muted">
                        Teacher: {roster.trialClass.teacher}
                      </span>
                    </div>
                    {roster.students.length === 0 ? (
                      <div className="rounded-[18px] border border-dashed border-[#aab9d4] px-6 py-12 text-center">
                        <div aria-hidden="true" className="empty-orbit mx-auto" />
                        <h4 className="mt-5 font-display text-xl font-bold">
                          No confirmed students yet
                        </h4>
                        <p className="mx-auto mt-2 max-w-[360px] text-sm leading-6 text-muted">
                          Students will appear here after their trial booking payment succeeds.
                        </p>
                      </div>
                    ) : (
                      <ol className="grid gap-2.5">
                        {roster.students.map((student, index) => (
                          <li
                            className="grid grid-cols-[28px_46px_minmax(0,1fr)_auto] items-center gap-3 rounded-[17px] border border-line px-4 py-3.5 max-[520px]:grid-cols-[40px_minmax(0,1fr)_auto] max-[520px]:px-3"
                            key={student.bookingId}
                          >
                            <span className="font-utility text-[10px] font-extrabold text-[#9aa5b8] max-[520px]:hidden">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={`grid size-[46px] place-items-center rounded-[14px] font-display text-sm font-bold max-[520px]:size-10 ${avatarClasses[student.color]}`}
                            >
                              {student.initials}
                            </span>
                            <span>
                              <strong className="block text-sm">{student.name}</strong>
                              <span className="mt-0.5 block text-[11px] font-semibold text-muted">
                                Age {student.age}
                              </span>
                            </span>
                            <span className="rounded-full bg-[#e7f7f0] px-2.5 py-1 text-[9px] font-extrabold text-[#24775d]">
                              Confirmed
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
