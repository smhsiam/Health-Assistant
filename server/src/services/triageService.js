const criticalRanges = require('../data/criticalRanges');
const { findTest, findUnit } = require('./ruleEngine');

const urgencyMessage = {
  en: 'One or more values are in a range that needs prompt medical attention. Please see a doctor soon.',
  bn: 'এক বা একাধিক মান এমন সীমায় আছে যেখানে দ্রুত চিকিৎসকের পরামর্শ দরকার। অনুগ্রহ করে শিগগির ডাক্তার দেখান।',
};

const checkCritical = (item) => {
  const none = { isCritical: false, direction: null };
  const test = findTest(item.name);

  const empty =
    item.value === null || item.value === undefined || item.value === '';
  const value = empty ? NaN : Number(item.value);

  if (!test || !Number.isFinite(value)) {
    return none;
  }

  const limits = criticalRanges.find((entry) => entry.key === test.key);
  const unit = findUnit(test, item.unit);

  if (!limits || !unit) {
    return none;
  }

  const standard = value * unit.factor;

  if (standard < limits.low) {
    return { isCritical: true, direction: 'low' };
  }

  if (standard > limits.high) {
    return { isCritical: true, direction: 'high' };
  }

  return none;
};

const checkReport = (items) => {
  const criticalNames = items
    .filter((item) => checkCritical(item).isCritical)
    .map((item) => item.name);

  return {
    hasCritical: criticalNames.length > 0,
    criticalNames,
    urgencyMessage,
  };
};

module.exports = { checkCritical, checkReport, urgencyMessage };