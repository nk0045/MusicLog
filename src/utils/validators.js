function isValidRating(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return false;
  }

  const inRange = numeric >= 0.5 && numeric <= 5;
  const inHalfSteps = Number.isInteger(numeric * 2);
  return inRange && inHalfSteps;
}

module.exports = { isValidRating };
