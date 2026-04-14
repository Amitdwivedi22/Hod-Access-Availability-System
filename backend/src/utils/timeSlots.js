const TIME_SLOT_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const toLabel = (start, end) => {
  const formatTime = (value) => {
    const [hours, minutes] = value.split(":").map(Number);
    const suffix = hours >= 12 ? "PM" : "AM";
    const normalizedHours = hours % 12 || 12;
    const normalizedMinutes = minutes === 0 ? "" : `:${String(minutes).padStart(2, "0")}`;

    return `${normalizedHours}${normalizedMinutes} ${suffix}`;
  };

  return `${formatTime(start)} - ${formatTime(end)}`;
};

const normalizeTimeSlots = (timeSlots = []) => {
  if (!Array.isArray(timeSlots)) {
    const error = new Error("Time slots must be an array");
    error.statusCode = 400;
    throw error;
  }

  return timeSlots.map((slot) => {
    const start = slot?.start?.trim();
    const end = slot?.end?.trim();

    if (!start || !end || !TIME_SLOT_PATTERN.test(start) || !TIME_SLOT_PATTERN.test(end) || start >= end) {
      const error = new Error("Each time slot must have valid start and end values in HH:MM format");
      error.statusCode = 400;
      throw error;
    }

    return {
      start,
      end,
      label: slot.label?.trim() || toLabel(start, end),
    };
  });
};

export { normalizeTimeSlots };
