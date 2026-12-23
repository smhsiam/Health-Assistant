const { evaluate } = require('../services/ruleEngine');
const { checkCritical } = require('../services/triageService');

const flagCases = [
  {
    label: 'glucose 7.1 mmol/L is high',
    item: { name: 'Fasting Glucose', value: 7.1, unit: 'mmol/L' },
    flag: 'high',
    refLow: 3.9,
    refHigh: 5.5,
  },
  {
    label: 'glucose 5.0 mmol/L is normal',
    item: { name: 'Fasting Glucose', value: 5.0, unit: 'mmol/L' },
    flag: 'normal',
    refLow: 3.9,
    refHigh: 5.5,
  },
  {
    label: 'glucose 5.5 mmol/L is still normal',
    item: { name: 'Fasting Glucose', value: 5.5, unit: 'mmol/L' },
    flag: 'normal',
    refLow: 3.9,
    refHigh: 5.5,
  },
  {
    label: 'glucose 5.6 mmol/L is high',
    item: { name: 'Fasting Glucose', value: 5.6, unit: 'mmol/L' },
    flag: 'high',
    refLow: 3.9,
    refHigh: 5.5,
  },
  {
    label: 'glucose 3.5 mmol/L is low',
    item: { name: 'Fasting Glucose', value: 3.5, unit: 'mmol/L' },
    flag: 'low',
    refLow: 3.9,
    refHigh: 5.5,
  },
  {
    label: 'glucose 128 mg/dL is high, range unchanged',
    item: { name: 'Fasting Blood Sugar', value: 128, unit: 'mg/dL' },
    flag: 'high',
    refLow: 70,
    refHigh: 99,
  },
  {
    label: 'glucose with an unknown unit stays unknown',
    item: { name: 'Fasting Glucose', value: 5, unit: 'mg/L' },
    flag: 'unknown',
  },
  {
    label: 'sodium 140 mmol/L is still normal',
    item: { name: 'Sodium', value: 140, unit: 'mmol/L' },
    flag: 'normal',
  },
  {
    label: 'potassium 4.2 mmol/L is still normal',
    item: { name: 'Potassium', value: 4.2, unit: 'mmol/L' },
    flag: 'normal',
  },
];

const criticalCases = [
  {
    label: 'glucose 2.0 mmol/L is urgent and low',
    item: { name: 'Fasting Glucose', value: 2.0, unit: 'mmol/L' },
    isCritical: true,
    direction: 'low',
  },
  {
    label: 'glucose 2.3 mmol/L is not urgent',
    item: { name: 'Fasting Glucose', value: 2.3, unit: 'mmol/L' },
    isCritical: false,
  },
  {
    label: 'glucose 28 mmol/L is urgent and high',
    item: { name: 'Fasting Glucose', value: 28, unit: 'mmol/L' },
    isCritical: true,
    direction: 'high',
  },
  {
    label: 'glucose 27 mmol/L is not urgent',
    item: { name: 'Fasting Glucose', value: 27, unit: 'mmol/L' },
    isCritical: false,
  },
  {
    label: 'glucose 30 mg/dL is still urgent and low',
    item: { name: 'Fasting Glucose', value: 30, unit: 'mg/dL' },
    isCritical: true,
    direction: 'low',
  },
  {
    label: 'glucose 600 mg/dL is still urgent and high',
    item: { name: 'Fasting Glucose', value: 600, unit: 'mg/dL' },
    isCritical: true,
    direction: 'high',
  },
  {
    label: 'glucose 128 mg/dL is not urgent',
    item: { name: 'Fasting Glucose', value: 128, unit: 'mg/dL' },
    isCritical: false,
  },
];

let failed = 0;

flagCases.forEach((entry) => {
  const result = evaluate(entry.item, {});
  let ok = result.flag === entry.flag;

  if (entry.refLow !== undefined) {
    ok = ok && result.refLow === entry.refLow && result.refHigh === entry.refHigh;
  }

  if (!ok) {
    failed += 1;
  }

  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${entry.label}  ->  ${result.flag} ${result.refLow} ${result.refHigh}`
  );
});

criticalCases.forEach((entry) => {
  const result = checkCritical(entry.item);
  let ok = result.isCritical === entry.isCritical;

  if (entry.direction) {
    ok = ok && result.direction === entry.direction;
  }

  if (!ok) {
    failed += 1;
  }

  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${entry.label}  ->  ${JSON.stringify(result)}`
  );
});

console.log(failed === 0 ? 'All checks passed' : `${failed} check(s) failed`);
process.exit(failed === 0 ? 0 : 1);