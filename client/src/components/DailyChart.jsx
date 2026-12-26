import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import TrendChart from './TrendChart';

const measures = [
  { key: 'systolic', label: 'dgUpper', unit: 'mmHg', flag: 'systolic' },
  { key: 'diastolic', label: 'dgLower', unit: 'mmHg', flag: 'diastolic' },
  { key: 'pulse', label: 'dlPulse', unit: 'bpm', flag: 'pulse' },
  { key: 'sugar', label: 'dlSugar', unit: 'mmol/L', flag: 'sugar' },
  { key: 'weightKg', label: 'dlWeight', unit: 'kg', flag: null },
  { key: 'temperatureC', label: 'dlTemp', unit: '°C', flag: 'temperature' },
];

const buildPoints = (logs, measure) => {
  const ordered = [...logs].reverse();
  const perDay = {};

  ordered.forEach((log) => {
    if (log[measure.key] !== null && log[measure.key] !== undefined) {
      perDay[log.logDate] = (perDay[log.logDate] || 0) + 1;
    }
  });

  const seen = {};

  return ordered
    .filter(
      (log) => log[measure.key] !== null && log[measure.key] !== undefined
    )
    .map((log) => {
      seen[log.logDate] = (seen[log.logDate] || 0) + 1;
      const label =
        perDay[log.logDate] > 1
          ? `${log.logDate} #${seen[log.logDate]}`
          : log.logDate;
      const flag =
        measure.flag && log.flags && log.flags[measure.flag]
          ? log.flags[measure.flag]
          : 'unknown';

      return {
        id: log.id,
        date: label,
        value: Number(log[measure.key]),
        flag,
        refLow: null,
        refHigh: null,
      };
    });
};

function DailyChart({ logs }) {
  const { t } = useLanguage();
  const [pick, setPick] = useState('systolic');

  const measure = measures.find((item) => item.key === pick) || measures[0];
  const points = buildPoints(logs, measure);

  return (
    <div className="trend-card">
      <h2>{t('dgTitle')}</h2>
      <p className="result-count">{t('dgPick')}</p>

      <div className="chip-row">
        {measures.map((item) => (
          <button
            type="button"
            key={item.key}
            className={`filter-chip ${pick === item.key ? 'active' : ''}`}
            onClick={() => setPick(item.key)}
            aria-pressed={pick === item.key}
          >
            {t(item.label)}
          </button>
        ))}
      </div>

      {points.length >= 2 ? (
        <TrendChart
          points={points}
          unit={measure.unit}
          label={t('dgChartLabel')}
        />
      ) : (
        <p className="hint">{t('dgNeedMore')}</p>
      )}
    </div>
  );
}

export default DailyChart;