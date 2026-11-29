import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SIZES, readIndex, apply, save } from '../utils/textSize';

const names = ['fzNormal', 'fzLarge', 'fzXLarge'];
const labels = ['A', 'A+', 'A++'];

function TextSize() {
  const { t } = useLanguage();
  const [index, setIndex] = useState(readIndex);

  const cycle = () => {
    const next = (index + 1) % SIZES.length;
    apply(next);
    save(next);
    setIndex(next);
  };

  const description = `${t('fzLabel')}: ${t(names[index])}`;

  return (
    <button
      type="button"
      className="lang-pill"
      onClick={cycle}
      aria-label={description}
      title={description}
    >
      <i className="fa-solid fa-text-height"></i> {labels[index]}
    </button>
  );
}

export default TextSize;