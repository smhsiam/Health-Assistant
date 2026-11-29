const SIZES = [100, 115, 130];
const KEY = 'textSize';

const readIndex = () => {
  try {
    const saved = Number(localStorage.getItem(KEY));
    return SIZES.includes(saved) ? SIZES.indexOf(saved) : 0;
  } catch (error) {
    return 0;
  }
};

const apply = (index) => {
  document.documentElement.style.fontSize = `${SIZES[index]}%`;
};

const save = (index) => {
  try {
    localStorage.setItem(KEY, String(SIZES[index]));
  } catch (error) {
    return;
  }
};

apply(readIndex());

export { SIZES, readIndex, apply, save };