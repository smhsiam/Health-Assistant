import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import '../auth.css';

function AuthLayout({ title, subtitle, children }) {
  const { lang, changeLanguage, t } = useLanguage();
  const location = useLocation();

  const [tone, setTone] = useState(
    localStorage.getItem('authTone') === 'teal' ? 'teal' : 'gold'
  );
  const [pulled, setPulled] = useState(false);

  const pullCord = () => {
    const next = tone === 'gold' ? 'teal' : 'gold';
    setTone(next);
    localStorage.setItem('authTone', next);
    setPulled(true);
    setTimeout(() => setPulled(false), 180);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pullCord();
    }
  };

  const isLogin = location.pathname === '/login';

  return (
    <div className={`lamp-page ${tone === 'teal' ? 'tone-teal' : ''}`}>
      <div className="lamp-top">
        <Link to="/" className="lamp-back">
          <i className="fa-solid fa-arrow-left"></i>
          {t('goHome')}
        </Link>

        <div className="lamp-brand">
          <div className="lamp-brand-name">{t('appName')}</div>
          <div className="lamp-tagline">{t('lpTagline')}</div>
        </div>

        <button
          type="button"
          className="lang-pill"
          onClick={() => changeLanguage(lang === 'en' ? 'bn' : 'en')}
          aria-label={t('changeLanguage')}
        >
          {lang === 'en' ? 'বাংলা' : 'EN'}
        </button>
      </div>

      <div className="lamp-stage">
        <svg className="lamp-svg" viewBox="0 0 300 420" role="img">
          <defs>
            <linearGradient id="lampBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="lamp-stop" stopOpacity="0.55" />
              <stop offset="1" className="lamp-stop" stopOpacity="0.04" />
            </linearGradient>
          </defs>

          <g aria-hidden="true">
            <polygon points="92,122 208,122 288,392 12,392" fill="url(#lampBeam)" />
            <ellipse
              cx="150"
              cy="392"
              rx="130"
              ry="14"
              className="lamp-accent-fill"
              opacity="0.18"
            />
            <ellipse
              cx="150"
              cy="394"
              rx="62"
              ry="9"
              fill="#10151b"
              className="lamp-accent-stroke"
              strokeWidth="1.5"
            />
            <line
              x1="150"
              y1="388"
              x2="116"
              y2="262"
              stroke="#10151b"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <line
              x1="116"
              y1="262"
              x2="166"
              y2="128"
              stroke="#10151b"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle
              cx="116"
              cy="262"
              r="7"
              fill="#0d1117"
              className="lamp-accent-stroke"
              strokeWidth="2"
            />
            <path d="M92 122 A58 58 0 0 1 208 122 Z" fill="#141a21" />
            <ellipse
              cx="150"
              cy="122"
              rx="60"
              ry="9"
              fill="none"
              className="lamp-accent-stroke"
              strokeWidth="2.5"
            />
            <ellipse
              cx="150"
              cy="123"
              rx="34"
              ry="4.5"
              className="lamp-accent-fill"
              opacity="0.95"
            />
          </g>

          <g
            className={`lamp-cord ${pulled ? 'pulled' : ''}`}
            role="button"
            tabIndex={0}
            aria-label={t('lpCord')}
            onClick={pullCord}
            onKeyDown={handleKey}
          >
            <line
              x1="206"
              y1="124"
              x2="206"
              y2="226"
              className="lamp-accent-stroke"
              strokeWidth="2"
            />
            <circle
              cx="206"
              cy="234"
              r="8"
              fill="#0d1117"
              className="lamp-accent-stroke"
              strokeWidth="2.5"
            />
            <circle cx="206" cy="234" r="2.5" className="lamp-accent-fill" />
            <circle cx="206" cy="230" r="20" fill="transparent" />
          </g>
        </svg>
        <p className="lamp-hint">{t('lpHint')}</p>
      </div>

      <main className="lamp-card">
        <div className="lamp-eyebrow">
          <span>{t('lpEyebrow')}</span>
          <i></i>
        </div>
        <h1>{title}</h1>
        <p className="lamp-sub">{subtitle}</p>

        <nav className="lamp-tabs">
          <Link to="/login" className={isLogin ? 'active' : ''}>
            {t('login')}
          </Link>
          <Link to="/register" className={isLogin ? '' : 'active'}>
            {t('register')}
          </Link>
        </nav>

        {children}
      </main>
    </div>
  );
}

export default AuthLayout;