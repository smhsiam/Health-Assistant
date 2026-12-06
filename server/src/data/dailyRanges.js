module.exports = {
  systolic: { low: 90, high: 139, urgentLow: 80, urgentHigh: 180 },
  diastolic: { low: 60, high: 89, urgentLow: 50, urgentHigh: 120 },
  pulse: { low: 60, high: 100, urgentLow: 40, urgentHigh: 130 },
  temperature: { low: 36.1, high: 37.5, urgentLow: 35, urgentHigh: 39.5 },
  sugar: {
    fasting: { low: 3.9, high: 6.0, urgentLow: 3.0, urgentHigh: 16.7 },
    after_meal: { low: 3.9, high: 7.7, urgentLow: 3.0, urgentHigh: 16.7 },
    random: { low: 3.9, high: 7.7, urgentLow: 3.0, urgentHigh: 16.7 },
  },
};