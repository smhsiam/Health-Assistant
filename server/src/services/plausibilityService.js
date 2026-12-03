const FAR = 3;
const FACTORS = [10, 100];

const toNumber = (input) => {
  if (input === null || input === undefined || input === '') {
    return null;
  }

  const number = Number(input);
  return Number.isFinite(number) ? number : null;
};

const inside = (number, low, high) =>
  (low === null || number >= low) && (high === null || number <= high);

const round = (number) => Number(number.toPrecision(4));

const checkDecimalSlip = ({ value, refLow, refHigh }) => {
  const none = { suspect: false, candidate: null };
  const amount = toNumber(value);
  const low = toNumber(refLow);
  const high = toNumber(refHigh);

  if (amount === null || amount <= 0) {
    return none;
  }

  if (low === null && high === null) {
    return none;
  }

  const farAbove = high !== null && high > 0 && amount > high * FAR;
  const farBelow = low !== null && low > 0 && amount < low / FAR;

  if (!farAbove && !farBelow) {
    return none;
  }

  for (const factor of FACTORS) {
    const candidate = farAbove ? amount / factor : amount * factor;

    if (inside(candidate, low, high)) {
      return { suspect: true, candidate: round(candidate) };
    }
  }

  return none;
};

module.exports = { checkDecimalSlip };