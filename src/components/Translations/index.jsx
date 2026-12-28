import React from 'react';
import { useLocation } from '@docusaurus/router';

export default function Translations() {
  const { pathname } = useLocation();

  const languages = [
    { label: 'Deutsch', code: 'de' },
    { label: 'English', code: 'en' },
    { label: 'Español', code: 'es' },
    { label: 'Français', code: 'fr' },
    { label: 'Italiano', code: 'it' },
    { label: 'Polski', code: 'pl' },
    { label: 'Português', code: 'pt' },
    { label: 'Български', code: 'bg' },
    { label: 'Русский', code: 'ru' },
    { label: 'Українська', code: 'uk' },
    { label: '日本語', code: 'ja' },
    { label: '中文', code: 'zh-CN' },
    { label: 'فارسی', code: 'fa' },
  ];

  const domain = 'https://penguins--eggs-net.translate.goog';
  const safePath = pathname || '/';

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '0.25rem 0.5rem',
        marginBottom: '1.5rem',
        lineHeight: '1.6',
      }}
    >
      {languages.map((lang, idx) => {
        const url = `${domain}${safePath}?_x_tr_sl=auto&_x_tr_tl=${lang.code}&_x_tr_hl=${lang.code}&_x_tr_pto=wapp`;

        return (
          <React.Fragment key={lang.code}>
            <a
              href={url}
              target="_blank"
              rel="nofollow noopener noreferrer"
              style={{ fontSize: '0.9rem', fontWeight: 500 }}
            >
              {lang.label}
            </a>
            {idx < languages.length - 1 && (
              <span aria-hidden="true" style={{ opacity: 0.5 }}>
                •
              </span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
