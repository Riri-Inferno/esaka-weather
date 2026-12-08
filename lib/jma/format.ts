// 表示用の小さな関数たち

const jst = (iso: string) => new Date(iso);

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', ...opts }).format(jst(iso));

/** 12月9日(水) */
export const formatDate = (iso: string) => fmt(iso, { month: 'long', day: 'numeric', weekday: 'short' });

/** 9日 18時 */
export const formatHour = (iso: string) => `${fmt(iso, { day: 'numeric' })} ${fmt(iso, { hour: 'numeric', hour12: false })}`;

/** 2026年12月8日 17時 */
export const formatReport = (iso: string) =>
  `${fmt(iso, { year: 'numeric', month: 'long', day: 'numeric' })} ${fmt(iso, { hour: 'numeric', hour12: false })}`;

/**
 * 気温の時刻ラベル。気象庁の JSON では 0 時の値が「朝の最低気温」、9 時の値が「日中の最高気温」
 */
export const tempLabel = (iso: string) => {
  const h = Number(fmt(iso, { hour: 'numeric', hour12: false }).replace(/\D/g, ''));
  return h < 9 ? '朝の最低' : '日中の最高';
};

/**
 * 天気コードの先頭の数字でざっくり絵文字にする（1xx 晴れ / 2xx くもり / 3xx 雨 / 4xx 雪）。
 * 正確な天気は文章（weathers）のほうを表示する
 */
export const weatherEmoji = (code: string) =>
  ({ '1': '☀️', '2': '☁️', '3': '☔', '4': '⛄' })[code.charAt(0)] ?? '';

export const weatherLabel = (code: string) =>
  ({ '1': '晴れ', '2': 'くもり', '3': '雨', '4': '雪' })[code.charAt(0)] ?? '';
