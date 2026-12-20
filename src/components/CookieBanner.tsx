import React, { useState } from 'react';
import { Cookie } from 'lucide-react';
import { acceptCookieNotice, isCookieNoticeAccepted } from '../core/cookies';

export const CookieBanner: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => !isCookieNoticeAccepted());

  if (!visible) return null;

  const handleAccept = () => {
    acceptCookieNotice();
    setVisible(false);
  };

  return (
    <div className="cookie-banner" role="region" aria-label="Informativa cookie tecnici">
      <div className="cookie-banner__content">
        <div className="cookie-banner__icon">
          <Cookie size={18} />
        </div>
        <p className="cookie-banner__text">
          Questa piattaforma utilizza esclusivamente <strong>cookie tecnici</strong> (e memoria
          locale del browser) per salvare i tuoi progressi di studio, i voti in trentesimi delle
          esercitazioni d&apos;esame e il codice scritto senza bisogno di registrazione. Nessun
          cookie di profilazione o tracciamento di terze parti.
        </p>
      </div>
      <button type="button" className="btn btn--primary btn--sm" onClick={handleAccept}>
        Ho capito
      </button>
    </div>
  );
};
