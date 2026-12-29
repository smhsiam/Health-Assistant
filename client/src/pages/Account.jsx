import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

const roleKeys = {
  patient: 'rsPatient',
  doctor: 'rsDoctor',
  admin: 'acRoleAdmin',
};

const readMessage = (error, fallback) =>
  (error.response && error.response.data && error.response.data.message) ||
  fallback;

function Account() {
  const { user, updateUser, replaceSession, logout } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user ? user.name : '');
  const [nameError, setNameError] = useState('');
  const [nameSaving, setNameSaving] = useState(false);

  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [pwErrors, setPwErrors] = useState({});
  const [pwServerError, setPwServerError] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const [outBusy, setOutBusy] = useState(false);

  const saveName = (event) => {
    event.preventDefault();
    setNameError('');

    if (!name.trim()) {
      setNameError(t('errNameRequired'));
      return;
    }

    setNameSaving(true);

    api
      .put('/auth/me', { name: name.trim() })
      .then((response) => {
        updateUser(response.data.user);
        setName(response.data.user.name);
        showToast(t('acNameSaved'), 'success');
      })
      .catch((error) => setNameError(readMessage(error, t('errNetwork'))))
      .finally(() => setNameSaving(false));
  };

  const changePasswordField = (event) =>
    setPasswords({ ...passwords, [event.target.name]: event.target.value });

  const validatePasswords = () => {
    const next = {};
    const strongEnough =
      passwords.next.length >= 8 &&
      /[A-Za-z]/.test(passwords.next) &&
      /\d/.test(passwords.next);

    if (!passwords.current) {
      next.current = t('acCurrentRequired');
    }
    if (!strongEnough) {
      next.next = t('errPasswordRule');
    }
    if (passwords.confirm !== passwords.next) {
      next.confirm = t('errPasswordMatch');
    }

    setPwErrors(next);
    return Object.keys(next).length === 0;
  };

  const savePassword = (event) => {
    event.preventDefault();
    setPwServerError('');

    if (!validatePasswords()) {
      return;
    }

    setPwSaving(true);

    api
      .put('/auth/password', {
        currentPassword: passwords.current,
        newPassword: passwords.next,
      })
      .then((response) => {
        replaceSession(response.data);
        setPasswords({ current: '', next: '', confirm: '' });
        setPwErrors({});
        showToast(t('acPwSaved'), 'success');
      })
      .catch((error) => setPwServerError(readMessage(error, t('errNetwork'))))
      .finally(() => setPwSaving(false));
  };

  const logoutEverywhere = () => {
    if (!window.confirm(t('acOutConfirm'))) {
      return;
    }

    setOutBusy(true);

    api
      .post('/auth/logout-all')
      .then(() => {
        logout();
        showToast(t('loggedOut'), 'success');
        navigate('/');
      })
      .catch(() => setOutBusy(false));
  };

  if (!user) {
    return null;
  }

  return (
    <div className="container page">
      <h1 className="page-title">{t('acTitle')}</h1>
      <p className="page-subtitle">{t('acSub')}</p>

      <div className="account-grid">
        <div className="trend-card">
          <h2>{t('acNameTitle')}</h2>

          <p className="dbd-meta">
            {t('acEmail')}: <b>{user.email}</b>
          </p>
          <p className="dbd-meta">
            {t('acRole')}: <b>{t(roleKeys[user.role] || 'rsPatient')}</b>
          </p>
          <p className="hint">{t('acEmailNote')}</p>

          {nameError && (
            <div className="error-banner" role="alert">
              {nameError}
            </div>
          )}

          <form onSubmit={saveName} noValidate>
            <div className="form-group">
              <label htmlFor="acName">{t('name')}</label>
              <input
                id="acName"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <p className="hint">{t('acNameNote')}</p>
            </div>

            <button type="submit" className="btn-primary" disabled={nameSaving}>
              {nameSaving ? t('acSaving') : t('acNameSave')}
            </button>
          </form>
        </div>

        <div className="trend-card">
          <h2>{t('acPwTitle')}</h2>

          {pwServerError && (
            <div className="error-banner" role="alert">
              {pwServerError}
            </div>
          )}

          <form onSubmit={savePassword} noValidate>
            <div className="form-group">
              <label htmlFor="acCurrent">{t('acCurrent')}</label>
              <input
                id="acCurrent"
                name="current"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={passwords.current}
                onChange={changePasswordField}
                className={pwErrors.current ? 'input-error' : ''}
              />
              {pwErrors.current && (
                <p className="field-error">{pwErrors.current}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="acNew">{t('acNew')}</label>
              <div className="input-wrap has-eye">
                <input
                  id="acNew"
                  name="next"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={passwords.next}
                  onChange={changePasswordField}
                  className={pwErrors.next ? 'input-error' : ''}
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? t('hidePassword') : t('showPassword')
                  }
                >
                  <i
                    className={
                      showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'
                    }
                  ></i>
                </button>
              </div>
              {pwErrors.next ? (
                <p className="field-error">{pwErrors.next}</p>
              ) : (
                <p className="hint">{t('passwordHint')}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="acConfirm">{t('confirmPassword')}</label>
              <input
                id="acConfirm"
                name="confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={passwords.confirm}
                onChange={changePasswordField}
                className={pwErrors.confirm ? 'input-error' : ''}
              />
              {pwErrors.confirm && (
                <p className="field-error">{pwErrors.confirm}</p>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={pwSaving}>
              {pwSaving ? t('acSaving') : t('acPwSave')}
            </button>
          </form>
        </div>

        <div className="trend-card">
          <h2>{t('acOutTitle')}</h2>
          <p className="hint">{t('acOutText')}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={logoutEverywhere}
            disabled={outBusy}
          >
            {t('acOutBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Account;