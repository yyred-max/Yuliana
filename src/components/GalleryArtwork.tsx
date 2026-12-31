import React from 'react';

export function GalleryArtwork({
  svgKey,
  imageUrl,
  alt,
}: {
  svgKey: string | null;
  imageUrl: string | null;
  alt: string;
}) {
  if (imageUrl) {
    return <img src={imageUrl} alt={alt} />;
  }

  switch (svgKey) {
    case 'aws-flow':
      return (
        <svg viewBox="0 0 200 200" role="img" aria-label={alt}>
          <g fill="none" stroke="#2b2620" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <rect x="18" y="30" width="52" height="38" rx="4" fill="#bcd9f7" />
            <path d="M12 78h64l-6-10H18z" fill="#fffdf4" />
            <rect x="128" y="24" width="56" height="44" rx="6" fill="#ffe98a" />
            <path d="M140 46l10 10 22-24" stroke="#2e9e4f" />
            <rect x="18" y="126" width="58" height="42" rx="6" fill="#bfe3c0" />
            <path d="M30 147h34M47 133v28" />
            <rect x="126" y="122" width="58" height="48" rx="6" fill="#ffc9d6" />
            <path d="M140 158c-8-2-10-14-2-18 2-8 14-10 18-3 9-3 18 4 16 12 7 3 5 12-3 13z" fill="#fffdf4" />
            <path d="M74 49h44M110 41l9 8-9 8M156 72v40M148 104l8 9 8-9M122 147H84M92 139l-9 8 9 8" stroke="#b23a2e" />
          </g>
        </svg>
      );
    case 'peduli-donor':
      return (
        <svg viewBox="0 0 200 200" role="img" aria-label={alt}>
          <g fill="none" stroke="#2b2620" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <rect x="62" y="18" width="76" height="164" rx="12" fill="#fffdf4" />
            <path d="M88 32h24" stroke="#6f6455" />
            <path d="M100 58c14 20 24 32 24 46a24 24 0 1 1-48 0c0-14 10-26 24-46z" fill="#e05252" />
            <path d="M88 104a12 12 0 0 0 10 14" stroke="#fffdf4" />
            <rect x="80" y="146" width="40" height="16" rx="8" fill="#ffe98a" />
          </g>
        </svg>
      );
    case 'hushare':
      return (
        <svg viewBox="0 0 200 200" role="img" aria-label={alt}>
          <g fill="none" stroke="#2b2620" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <rect x="42" y="82" width="116" height="88" rx="6" fill="#bcd9f7" />
            <rect x="34" y="58" width="132" height="28" rx="6" fill="#3b82c4" />
            <path
              d="M100 58v112M100 58c-22 0-34-8-30-20 3-10 22-8 30 20 8-28 27-30 30-20 4 12-8 20-30 20z"
              fill="#ffe98a"
            />
            <circle cx="100" cy="126" r="17" fill="#fffdf4" />
            <path d="M100 118v10M100 136v2" stroke="#b23a2e" strokeWidth="4" />
          </g>
        </svg>
      );
    case 'splitbill':
      return (
        <svg viewBox="0 0 200 200" role="img" aria-label={alt}>
          <g fill="none" stroke="#2b2620" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M58 22h84v140l-12-9-12 9-12-9-12 9-12-9-12 9-12-9z" fill="#fffdf4" />
            <path d="M74 52h52M74 72h52M74 92h34" stroke="#6f6455" />
            <path d="M74 122h52" stroke="#b23a2e" strokeDasharray="6 6" />
            <circle cx="82" cy="146" r="9" fill="#ffe98a" />
            <circle cx="108" cy="146" r="9" fill="#ffc9d6" />
            <circle cx="134" cy="146" r="9" fill="#bfe3c0" />
          </g>
        </svg>
      );
    case 'cert-aws':
      return (
        <svg viewBox="0 0 200 200" role="img" aria-label={alt}>
          <g fill="none" stroke="#2b2620" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <rect x="26" y="40" width="148" height="112" rx="6" fill="#fffdf4" />
            <rect x="36" y="50" width="128" height="92" rx="4" stroke="#b23a2e" />
            <path d="M58 76h84M70 94h60M82 112h36" stroke="#6f6455" />
            <circle cx="142" cy="122" r="16" fill="#ffd94d" />
            <path d="M135 122l5 5 10-11" stroke="#2e9e4f" />
            <path d="M136 136l-4 22 10-7 10 7-4-22" fill="#ffc9d6" />
          </g>
        </svg>
      );
    case 'cert-kiro':
      return (
        <svg viewBox="0 0 200 200" role="img" aria-label={alt}>
          <g fill="none" stroke="#2b2620" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M48 24h76l28 28v124H48z" fill="#fffdf4" />
            <path d="M124 24v28h28" fill="#bcd9f7" />
            <path d="M66 78h68M66 98h68M66 118h44" stroke="#6f6455" />
            <path d="M66 58l6 6 12-13" stroke="#2e9e4f" />
            <path d="M118 158l34-34 14 14-34 34-18 4z" fill="#ffe98a" />
          </g>
        </svg>
      );
    case 'activity-pkm':
      return (
        <svg viewBox="0 0 200 200" role="img" aria-label={alt}>
          <g fill="none" stroke="#2b2620" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <rect x="34" y="28" width="132" height="86" rx="6" fill="#bfe3c0" />
            <path d="M52 92l24-26 18 14 30-34" stroke="#b23a2e" />
            <path d="M112 46h14v14" stroke="#b23a2e" />
            <path d="M100 114v22M76 160l24-24 24 24" />
            <circle cx="52" cy="146" r="12" fill="#ffe98a" />
            <circle cx="148" cy="146" r="12" fill="#ffc9d6" />
            <path d="M36 176c4-12 28-12 32 0M132 176c4-12 28-12 32 0" />
          </g>
        </svg>
      );
    case 'activity-roadshow':
    default:
      return (
        <svg viewBox="0 0 200 200" role="img" aria-label={alt}>
          <g fill="none" stroke="#2b2620" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M100 22v26M100 22l26 7-26 8" fill="#e05252" />
            <path d="M38 84L100 48l62 36z" fill="#ffe98a" />
            <rect x="48" y="84" width="104" height="82" fill="#fffdf4" />
            <rect x="88" y="122" width="24" height="44" fill="#bcd9f7" />
            <rect x="60" y="98" width="18" height="18" fill="#ffc9d6" />
            <rect x="122" y="98" width="18" height="18" fill="#bfe3c0" />
            <path d="M28 178h144" />
          </g>
        </svg>
      );
  }
}
