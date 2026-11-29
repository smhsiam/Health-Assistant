import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

const MAX_SPECIFIC = 8;
const general = ['dqGen1', 'dqGen2', 'dqGen3'];

const fill = (text, values) =>
  Object.keys(values).reduce(
    (out, key) => out.split(`{${key}}`).join(values[key]),
    text
  );

const describe = (item) => ({
  name: item.testName,
  result: `${Number(item.value).toLocaleString('en-US')}${item.unit ? ` ${item.unit}` : ''}`,
});

const buildQuestions = (values, t) => {
  const used = new Set();
  const specific = [];

  values
    .filter((item) => item.isCritical)
    .forEach((item) => {
      specific.push(fill(t('dqUrgent'), describe(item)));
      used.add(item.id);
    });

  values
    .filter(
      (item) =>
        !used.has(item.id) && (item.flag === 'high' || item.flag === 'low')
    )
    .forEach((item) => {
      const key = item.flag === 'high' ? 'dqHigh' : 'dqLow';
      specific.push(fill(t(key), describe(item)));
      used.add(item.id);
    });

  values
    .filter((item) => !used.has(item.id) && item.needsReview)
    .forEach((item) => {
      specific.push(fill(t('dqVerify'), describe(item)));
      used.add(item.id);
    });

  return specific.slice(0, MAX_SPECIFIC).concat(general.map((key) => t(key)));
};

function DoctorQuestions({ values }) {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const questions = buildQuestions(values, t);

  const copy = async () => {
    const text = questions
      .map((question, index) => `${index + 1}. ${question}`)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      showToast(t('dqCopied'), 'success');
    } catch (error) {
      showToast(t('dqCopyFailed'), 'error');
    }
  };

  return (
    <section className="dq-box">
      <h3>
        <i className="fa-solid fa-clipboard-question"></i> {t('dqTitle')}
      </h3>
      <p className="hint">{t('dqIntro')}</p>

      <ol className="dq-list">
        {questions.map((question, index) => (
          <li key={index}>{question}</li>
        ))}
      </ol>

      <div className="dq-actions">
        <button type="button" className="btn-outline" onClick={copy}>
          <i className="fa-solid fa-copy"></i> {t('dqCopy')}
        </button>
      </div>
    </section>
  );
}

export default DoctorQuestions;