import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import UrgencyBanner from '../components/UrgencyBanner';
import DoctorNotice from '../components/DoctorNotice';
import DailyChart from '../components/DailyChart';

const flagIcons = {
  normal: 'fa-check',
  high: 'fa-arrow-up',
  low: 'fa-arrow-down',
};

const flagKeys = {
  normal: 'flagNormal',
  high: 'flagHigh',
  low: 'flagLow',
};

const sugarKeys = {
  fasting: 'dlFasting',
  after_meal: 'dlAfterMeal',
  random: 'dlRandom',
};

const todayLocal = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

const emptyForm = () => ({
  logDate: todayLocal(),
  systolic: '',
  diastolic: '',
  pulse: '',
  sugar: '',
  sugarContext: 'random',
  weightKg: '',
  temperatureC: '',
  note: '',
});

const show = (value) =>
  value === null || value === undefined ? '-' : value;

const bpFlag = (flags) => {
  if (!flags || !flags.systolic) {
    return null;
  }

  if (flags.systolic === 'high' || flags.diastolic === 'high') {
    return 'high';
  }

  if (flags.systolic === 'low' || flags.diastolic === 'low') {
    return 'low';
  }

  return 'normal';
};

function FlagBadge({ flag }) {
  const { t } = useLanguage();

  if (!flag) {
    return null;
  }

  return (
    <span className={`badge badge-${flag}`}>
      <i className={`fa-solid ${flagIcons[flag]}`}></i>
      {t(flagKeys[flag])}
    </span>
  );
}

function DailyLog() {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState('');
  const [logs, setLogs] = useState([]);
  const [flagsOn, setFlagsOn] = useState(true);
  const [form, setForm] = useState(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    api
      .get('/profiles')
      .then((response) => {
        setProfiles(response.data.profiles);
        if (response.data.profiles.length > 0) {
          setProfileId(String(response.data.profiles[0].id));
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setLoadError(true);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!profileId) {
      return undefined;
    }

    let cancelled = false;

    setLoading(true);
    setLoadError(false);

    api
      .get('/daily-logs', { params: { profileId } })
      .then((response) => {
        if (!cancelled) {
          setLogs(response.data.logs);
          setFlagsOn(response.data.flagsAvailable);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [profileId, attempt]);

  const change = (field) => (event) =>
    setForm({ ...form, [field]: event.target.value });

  const submit = (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    api
      .post('/daily-logs', { profileId: Number(profileId), ...form })
      .then(() => {
        setForm(emptyForm());
        showToast(t('dlSaved'), 'success');
        setAttempt((value) => value + 1);
      })
      .catch((error) => {
        const message =
          error.response && error.response.data && error.response.data.message;
        setFormError(message || t('dlSaveFailed'));
      })
      .finally(() => setSaving(false));
  };

  const remove = (id) => {
    if (!window.confirm(t('dlConfirm'))) {
      return;
    }

    api
      .delete(`/daily-logs/${id}`)
      .then(() => {
        showToast(t('dlDeleted'), 'success');
        setAttempt((value) => value + 1);
      })
      .catch(() => setLoadError(true));
  };

  const latest = logs.length > 0 ? logs[0] : null;

  return (
    <div className="container page">
      <h1 className="page-title">{t('dlTitle')}</h1>
      <p className="page-subtitle">{t('dlSub')}</p>

      {profiles.length > 1 && (
        <div className="history-tools">
          <select
            className="tool-select"
            value={profileId}
            onChange={(event) => setProfileId(event.target.value)}
            aria-label={t('profileFilter')}
          >
            {profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {latest && latest.urgencyMessage && (
        <UrgencyBanner message={latest.urgencyMessage} />
      )}

      <form className="trend-card" onSubmit={submit}>
        {formError && (
          <div className="error-banner" role="alert">
            {formError}
          </div>
        )}

        <div className="edit-grid">
          <div className="edit-field">
            <label htmlFor="dl-date">{t('dlDate')}</label>
            <input
              id="dl-date"
              type="date"
              value={form.logDate}
              onChange={change('logDate')}
            />
          </div>

          <div className="edit-field">
            <label htmlFor="dl-sys">{t('dlSystolic')}</label>
            <input
              id="dl-sys"
              type="number"
              inputMode="numeric"
              value={form.systolic}
              onChange={change('systolic')}
            />
          </div>

          <div className="edit-field">
            <label htmlFor="dl-dia">{t('dlDiastolic')}</label>
            <input
              id="dl-dia"
              type="number"
              inputMode="numeric"
              value={form.diastolic}
              onChange={change('diastolic')}
            />
          </div>

          <div className="edit-field">
            <label htmlFor="dl-pulse">{t('dlPulse')}</label>
            <input
              id="dl-pulse"
              type="number"
              inputMode="numeric"
              value={form.pulse}
              onChange={change('pulse')}
            />
          </div>

          <div className="edit-field">
            <label htmlFor="dl-sugar">{t('dlSugar')} (mmol/L)</label>
            <input
              id="dl-sugar"
              type="number"
              step="0.1"
              inputMode="decimal"
              value={form.sugar}
              onChange={change('sugar')}
            />
          </div>

          <div className="edit-field">
            <label htmlFor="dl-when">{t('dlSugarWhen')}</label>
            <select
              id="dl-when"
              value={form.sugarContext}
              onChange={change('sugarContext')}
            >
              <option value="fasting">{t('dlFasting')}</option>
              <option value="after_meal">{t('dlAfterMeal')}</option>
              <option value="random">{t('dlRandom')}</option>
            </select>
          </div>

          <div className="edit-field">
            <label htmlFor="dl-weight">{t('dlWeight')} (kg)</label>
            <input
              id="dl-weight"
              type="number"
              step="0.1"
              inputMode="decimal"
              value={form.weightKg}
              onChange={change('weightKg')}
            />
          </div>

          <div className="edit-field">
            <label htmlFor="dl-temp">{t('dlTemp')} (°C)</label>
            <input
              id="dl-temp"
              type="number"
              step="0.1"
              inputMode="decimal"
              value={form.temperatureC}
              onChange={change('temperatureC')}
            />
          </div>
        </div>

        <div className="edit-field">
          <label htmlFor="dl-note">{t('dlNote')}</label>
          <input
            id="dl-note"
            type="text"
            maxLength={300}
            value={form.note}
            onChange={change('note')}
          />
        </div>

        <div className="edit-actions">
          <button
            type="submit"
            className="btn-primary"
            disabled={saving || !profileId}
          >
            {saving ? t('dlSaving') : t('dlSave')}
          </button>
        </div>
      </form>

      <h2>{t('dlHistoryTitle')}</h2>

      {loadError && (
        <div className="empty-state">
          <i className="fa-solid fa-triangle-exclamation empty-icon"></i>
          <h3>{t('dlLoadFailed')}</h3>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setAttempt((value) => value + 1)}
          >
            {t('tryAgain')}
          </button>
        </div>
      )}

      {!loadError && loading && <div className="skeleton skeleton-block"></div>}

      {!loadError && !loading && logs.length === 0 && (
        <div className="empty-state">
          <i className="fa-solid fa-notes-medical empty-icon"></i>
          <h3>{t('dlEmpty')}</h3>
          <p>{t('dlEmptyText')}</p>
        </div>
      )}

      {!loadError && !loading && logs.length > 0 && (
        <>
          <p className="chart-note">
            {flagsOn ? t('dlRangeNote') : t('dlNoFlags')}
          </p>

          <div style={{ overflowX: 'auto' }}>
            <table className="trend-table">
              <thead>
                <tr>
                  <th>{t('dlDate')}</th>
                  <th>{t('dlBp')}</th>
                  <th>{t('dlPulse')}</th>
                  <th>{t('dlSugar')}</th>
                  <th>{t('dlWeight')}</th>
                  <th>{t('dlTemp')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      {log.logDate}
                      {log.flags && log.flags.urgent && (
                        <span className="badge badge-critical">
                          <i className="fa-solid fa-triangle-exclamation"></i>
                          {t('dlUrgent')}
                        </span>
                      )}
                      {log.note && (
                        <small style={{ display: 'block' }}>{log.note}</small>
                      )}
                    </td>
                    <td>
                      {log.systolic === null
                        ? '-'
                        : `${log.systolic}/${log.diastolic}`}{' '}
                      <FlagBadge flag={bpFlag(log.flags)} />
                    </td>
                    <td>
                      {show(log.pulse)}{' '}
                      <FlagBadge flag={log.flags && log.flags.pulse} />
                    </td>
                    <td>
                      {show(log.sugar)}{' '}
                      <FlagBadge flag={log.flags && log.flags.sugar} />
                      {log.sugarContext && (
                        <small style={{ display: 'block' }}>
                          {t(sugarKeys[log.sugarContext])}
                        </small>
                      )}
                    </td>
                    <td>{show(log.weightKg)}</td>
                    <td>
                      {show(log.temperatureC)}{' '}
                      <FlagBadge flag={log.flags && log.flags.temperature} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => remove(log.id)}
                        aria-label={t('dlDelete')}
                        title={t('dlDelete')}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!loadError && !loading && logs.length > 0 && (
        <DailyChart logs={logs} />
      )}

      <DoctorNotice />
    </div>
  );
}

export default DailyLog;