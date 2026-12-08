/** サイトのアイコン（app/icon.svg と同じ絵）。ヘッダーに表示する */
export const SiteIcon = ({ className }: { className?: string }) => (
  <svg viewBox='0 0 64 64' aria-hidden='true' className={className}>
    <rect width='64' height='64' rx='14' fill='#0017c1' />
    <g stroke='#ffd43d' strokeWidth='3' strokeLinecap='round'>
      <line x1='24' y1='8' x2='24' y2='13' />
      <line x1='10' y1='22' x2='15' y2='22' />
      <line x1='14' y1='12' x2='17.5' y2='15.5' />
      <line x1='34' y1='12' x2='30.5' y2='15.5' />
    </g>
    <circle cx='24' cy='24' r='8' fill='#ffd43d' />
    <path d='M20 50h26a9 9 0 0 0 0-18 12 12 0 0 0-22.6 3.5A7.3 7.3 0 0 0 20 50z' fill='#ffffff' />
  </svg>
);
