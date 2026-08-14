const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const trialClassId = "volcano-lab";
const competitors = [
  { label: "User A", studentId: "maya" },
  { label: "User B", studentId: "leo" },
];

async function request(path, init) {
  let response;

  try {
    response = await fetch(`${baseUrl}${path}`, init);
  } catch (error) {
    throw new Error(
      `Could not reach ${baseUrl}. Start a clean demo with "npm run dev:fresh" first.`,
      { cause: error },
    );
  }

  const body = await response.json();
  return { status: response.status, body };
}

function postJson(path, body) {
  return request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  console.log("Last-seat race demo");
  console.log(`Application: ${baseUrl}`);

  const classesResponse = await request("/api/trial-classes");
  assert(classesResponse.status === 200, "Could not load trial classes.");

  const trialClass = classesResponse.body.data.find(({ id }) => id === trialClassId);
  assert(trialClass, `Seeded class "${trialClassId}" was not found.`);
  assert(
    trialClass.confirmedSeats === 3 && trialClass.availableSeats === 1,
    `${trialClass.title} must start at 3/4 confirmed seats. Run "npm run dev:fresh" and try again.`,
  );

  console.log(`\n1. ${trialClass.title} starts with 3/4 confirmed students.`);
  console.log("2. User A and User B both create pending bookings for the final seat.");

  const pendingBookings = [];

  for (const competitor of competitors) {
    const response = await postJson("/api/bookings", {
      studentId: competitor.studentId,
      trialClassId,
    });

    assert(
      response.status === 201,
      `${competitor.label} could not create a pending booking (${response.status} ${response.body.error?.code ?? "unknown_error"}). Run "npm run dev:fresh" and try again.`,
    );

    pendingBookings.push({ ...competitor, bookingId: response.body.data.id });
  }

  console.table(
    pendingBookings.map(({ label, studentId, bookingId }) => ({
      user: label,
      student: studentId,
      booking: bookingId,
      status: "pending_payment",
    })),
  );

  console.log("3. User B completes payment first; User A then pays from the stale booking.");

  const paymentResults = [];

  for (const booking of [pendingBookings[1], pendingBookings[0]]) {
    paymentResults.push({
      ...booking,
      response: await postJson(`/api/bookings/${booking.bookingId}/payment-attempts`, {
        outcome: "succeeded",
      }),
    });
  }

  const confirmed = paymentResults.filter(
    ({ response }) => response.status === 201 && response.body.data?.booking.status === "confirmed",
  );
  const rejected = paymentResults.filter(
    ({ response }) =>
      response.status === 409 && response.body.error?.code === "class_full_after_payment",
  );

  console.table(
    paymentResults.map(({ label, studentId, response }) => ({
      user: label,
      student: studentId,
      httpStatus: response.status,
      result: response.body.data?.booking.status ?? response.body.error?.code,
    })),
  );

  assert(
    confirmed.length === 1,
    `Expected exactly one confirmed booking, received ${confirmed.length}.`,
  );
  assert(
    rejected.length === 1,
    `Expected exactly one class_full_after_payment response, received ${rejected.length}.`,
  );
  assert(confirmed[0].label === "User B", "User B should acquire the seat after paying first.");
  assert(rejected[0].label === "User A", "User A should be rejected after paying second.");

  const rosterResponse = await request(`/api/trial-classes/${trialClassId}/roster`);
  assert(rosterResponse.status === 200, "Could not load the final roster.");
  assert(
    rosterResponse.body.data.trialClass.confirmedSeats === 4,
    `Expected a final confirmed count of 4, received ${rosterResponse.body.data.trialClass.confirmedSeats}.`,
  );

  const winner = confirmed[0];
  const loser = rejected[0];
  const rosterStudentIds = rosterResponse.body.data.students.map(({ id }) => id);

  assert(
    rosterStudentIds.includes(winner.studentId),
    "The confirmed student is missing from the roster.",
  );
  assert(
    !rosterStudentIds.includes(loser.studentId),
    "The rejected student was incorrectly added to the roster.",
  );

  console.log(`\nPASS: ${winner.label} acquired the final seat.`);
  console.log(`PASS: ${loser.label} received class_full_after_payment.`);
  console.log("PASS: The class finished at 4/4 and only the winner joined the roster.");
  console.log('\nRun "npm run dev:fresh" to restore the original seed data.');
}

main().catch((error) => {
  console.error(`\nFAIL: ${error.message}`);
  process.exitCode = 1;
});
