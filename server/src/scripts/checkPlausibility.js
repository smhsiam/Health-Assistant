const { checkDecimalSlip } = require('../services/plausibilityService');
const { checkCritical } = require('../services/triageService');

const cases = [
  {
    label: 'lost decimal, range 135 to 148, value 1382',
    input: { value: 1382, refLow: 135, refHigh: 148 },
    suspect: true,
    candidate: 138.2,
  },
  {
    label: 'lost decimal, hemoglobin 138, range 12 to 17',
    input: { value: 138, refLow: 12, refHigh: 17 },
    suspect: true,
    candidate: 13.8,
  },
  {
    label: 'normal hemoglobin 12.4',
    input: { value: 12.4, refLow: 12, refHigh: 17 },
    suspect: false,
  },
  {
    label: 'mildly high glucose 128, range 70 to 100',
    input: { value: 128, refLow: 70, refHigh: 100 },
    suspect: false,
  },
  {
    label: 'very high glucose 1200, no slip fits',
    input: { value: 1200, refLow: 70, refHigh: 100 },
    suspect: false,
  },
    {
    label: 'platelet 15000 is low, not a lost decimal',
    input: { value: 15000, refLow: 150000, refHigh: 450000 },
    suspect: false,
  },
  {
    label: 'vitamin D 5, range 30 to 100, severe low is not a lost decimal',
    input: { value: 5, refLow: 30, refHigh: 100 },
    suspect: false,
  },
  {
    label: 'one sided range, value 1200, limit 200',
    input: { value: 1200, refLow: null, refHigh: 200 },
    suspect: true,
    candidate: 120,
  },
  {
    label: 'no range',
    input: { value: 1382, refLow: null, refHigh: null },
    suspect: false,
  },
  {
    label: 'value at the top of the range',
    input: { value: 17, refLow: 12, refHigh: 17 },
    suspect: false,
  },
  {
    label: 'zero value',
    input: { value: 0, refLow: 12, refHigh: 17 },
    suspect: false,
  },
];

let failed = 0;

cases.forEach((item) => {
  const result = checkDecimalSlip(item.input);
  const ok =
    result.suspect === item.suspect &&
    (!item.suspect || result.candidate === item.candidate);

  if (!ok) {
    failed += 1;
  }

  console.log(`${ok ? 'PASS' : 'FAIL'}  ${item.label}  ->  ${JSON.stringify(result)}`);
});

const critical = checkCritical({
  name: 'Platelet Count',
  value: 15000,
  unit: '/cumm',
});

if (critical.isCritical === true) {
  console.log('PASS  platelet 15000 is still critical, the urgency check is untouched');
} else {
  failed += 1;
  console.log('FAIL  platelet 15000 is no longer critical');
}

console.log(failed === 0 ? 'All checks passed' : `${failed} check(s) failed`);
process.exit(failed === 0 ? 0 : 1);