import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

const MAX_ITEMS = 8;
const MAX_CHUNK = 220;

const breakLong = (text) => {
  const out = [];
  let rest = text;

  while (rest.length > MAX_CHUNK) {
    let cut = rest.lastIndexOf(' ', MAX_CHUNK);

    if (cut < 1) {
      cut = MAX_CHUNK;
    }

    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }

  if (rest) {
    out.push(rest);
  }

  return out;
};

const splitText = (text) => {
  const parts = String(text).match(/[^.!?।]+[.!?।]*/g) || [];
  const chunks = [];

  parts.forEach((part) => {
    const clean = part.trim();

    if (clean) {
      breakLong(clean).forEach((piece) => chunks.push(piece));
    }
  });

  return chunks;
};

const findVoice = (lang) => {
  const prefix = lang === 'bn' ? 'bn' : 'en';

  return window.speechSynthesis
    .getVoices()
    .find((voice) => voice.lang.toLowerCase().startsWith(prefix));
};

function ListenExplanations({ values }) {
  const { t, lang } = useLanguage();
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voiceReady, setVoiceReady] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const runRef = useRef(0);

  const stop = () => {
    runRef.current += 1;

    if (supported) {
      window.speechSynthesis.cancel();
    }

    setSpeaking(false);
  };

  useEffect(() => {
    if (!supported) {
      return undefined;
    }

    const check = () => setVoiceReady(Boolean(findVoice(lang)));

    check();
    window.speechSynthesis.addEventListener('voiceschanged', check);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', check);
    };
  }, [lang, supported]);

  useEffect(() => {
    stop();
  }, [lang]);

  useEffect(
    () => () => {
      if (supported) {
        window.speechSynthesis.cancel();
      }
    },
    [supported]
  );

  const start = () => {
    const voice = findVoice(lang);

    if (!voice) {
      return;
    }

    const flagged = values
      .filter((item) => item.flag !== 'normal' || item.isCritical)
      .sort((a, b) => Number(b.isCritical) - Number(a.isCritical));
    const list = (flagged.length > 0 ? flagged : values).slice(0, MAX_ITEMS);

    const text = list
      .map((item) => `${item.testName}. ${item.explanation[lang]}`)
      .concat(t('doctorNotice'))
      .join(' ');

    const chunks = splitText(text);

    runRef.current += 1;
    const run = runRef.current;

    window.speechSynthesis.cancel();
    setSpeaking(true);

    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.9;

      if (index === chunks.length - 1) {
        const finish = () => {
          if (runRef.current === run) {
            setSpeaking(false);
          }
        };

        utterance.onend = finish;
        utterance.onerror = finish;
      }

      window.speechSynthesis.speak(utterance);
    });
  };

  const usable = supported && voiceReady;

  return (
    <div className="ls-row">
      <button
        type="button"
        className="btn-outline ls-btn"
        onClick={speaking ? stop : start}
        disabled={!usable}
      >
        <i
          className={`fa-solid ${speaking ? 'fa-stop' : 'fa-volume-high'}`}
        ></i>
        {speaking ? t('lsStop') : t('lsListen')}
      </button>
      {!usable && <p className="hint">{t('lsNoVoice')}</p>}
    </div>
  );
}

export default ListenExplanations;