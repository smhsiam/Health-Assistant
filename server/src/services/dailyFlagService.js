const ranges = require('../data/dailyRanges');

const toNumber = (input) => {
  if (input === null || input === undefined || input === '') {
    return null;
  }

  const number = Number(input);
  return Number.isFinite(number) ? number : null;
};

const flagOf = (value, range) => {
  if (value === null || !range) {
    return null;
  }

  if (value < range.low) {
    return 'low';
  }

  if (value > range.high) {
    return 'high';
  }

  return 'normal';
};

const urgentOf = (value, range) => {
  if (value === null || !range) {
    return false;
  }

  return value < range.urgentLow || value >= range.urgentHigh;
};

const flagLog = (row) => {
  const systolic = toNumber(row.systolic);
  const diastolic = toNumber(row.diastolic);
  const pulse = toNumber(row.pulse);
  const sugar = toNumber(row.sugar);
  const temperature = toNumber(row.temperature_c);
  const sugarRange = ranges.sugar[row.sugar_context] || ranges.sugar.random;

  const urgent =
    urgentOf(systolic, ranges.systolic) ||
    urgentOf(diastolic, ranges.diastolic) ||
    urgentOf(pulse, ranges.pulse) ||
    urgentOf(sugar, sugarRange) ||
    urgentOf(temperature, ranges.temperature);

  return {
    systolic: flagOf(systolic, ranges.systolic),
    diastolic: flagOf(diastolic, ranges.diastolic),
    pulse: flagOf(pulse, ranges.pulse),
    sugar: flagOf(sugar, sugarRange),
    temperature: flagOf(temperature, ranges.temperature),
    urgent,
  };
};

module.exports = { flagLog };