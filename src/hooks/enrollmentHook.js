export default async function enrollmentHook(enrollment) {
  const currentYear = new Date().getFullYear();
  const baseNumber = Number(`${currentYear}001`);

  const lastEnrollment = await enrollment.constructor.findOne({
    order: [["registration_number", "DESC"]],
  });

  const lastNumber = Number(lastEnrollment?.registration_number || 0);

  enrollment.registration_number =
    lastNumber >= baseNumber ? lastNumber + 1 : baseNumber;
}
