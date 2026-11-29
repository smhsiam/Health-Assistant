import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

function OfflineBar() {
  const { t } = useLanguage();
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (online) {
    return null;
  }

  return (
    <div className="offline-bar" role="status">
      <i className="fa-solid fa-wifi"></i> {t('ofNotice')}
    </div>
  );
}

export default OfflineBar;
