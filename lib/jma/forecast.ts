import { cacheLife } from 'next/cache';

import type {
  AreaForecast,
  DayWeather,
  Forecast,
  PointTemps,
  RawShortTerm,
  RawSummaryEntry,
  RawWeekly,
  SummaryItem,
  WeekDay,
} from './types';

// 気象庁サイト（https://www.jma.go.jp/bosai/forecast/）が読み込んでいる JSON。
// 公式に API として公開されているものではないため、形が予告なく変わる可能性がある。
// 取得先は環境変数で差し替えられる（未設定なら気象庁の URL）
const BASE = process.env.JMA_FORECAST_BASE_URL ?? 'https://www.jma.go.jp/bosai/forecast/data/forecast';

const zip = <T,>(times: string[], values: string[], f: (time: string, v: string) => T) =>
  times.map((t, i) => f(t, values[i] ?? ''));

const toWeek = (
  ts0: { timeDefines: string[]; weatherCodes: string[]; pops: string[] },
  ts1?: { tempsMin: string[]; tempsMax: string[] },
): WeekDay[] =>
  ts0.timeDefines.map((date, i) => ({
    date,
    code: ts0.weatherCodes[i] ?? '',
    pop: ts0.pops[i] ?? '',
    min: ts1?.tempsMin[i] ?? '',
    max: ts1?.tempsMax[i] ?? '',
  }));

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`気象庁のデータを取得できませんでした（${res.status}）: ${url}`);
  return res.json() as Promise<T>;
}

/** 府県予報区 1 つ分の予報。1 時間キャッシュし、気象庁へのアクセスを最小限にする */
export async function getForecast(officeCode: string): Promise<Forecast> {
  'use cache';
  cacheLife('hours');

  const [short, weekly] = await fetchJson<[RawShortTerm, RawWeekly?]>(`${BASE}/${officeCode}.json`);
  const [wx, pop, temp] = short.timeSeries;

  const areas = wx.areas.map((a): AreaForecast => {
    const p = pop.areas.find((x) => x.area.code === a.area.code);
    return {
      area: a.area,
      days: wx.timeDefines.map((date, j) => ({
        date,
        code: a.weatherCodes[j] ?? '',
        weather: a.weathers[j] ?? '',
        wind: a.winds[j] ?? '',
      })),
      pops: p ? zip(pop.timeDefines, p.pops, (time, v) => ({ time, pop: v })) : [],
    };
  });

  const temps: PointTemps[] = (temp?.areas ?? []).map((t) => ({
    point: t.area,
    temps: zip(temp.timeDefines, t.temps, (time, v) => ({ time, temp: v })),
  }));

  // 週間予報は地域が複数あることがある（例：鹿児島県は「奄美地方除く」と「奄美地方」）
  const weeks: Forecast['weeks'] = [];
  if (weekly) {
    const [w0, w1] = weekly.timeSeries;
    w0.areas.forEach((wa, i) => {
      const wt = w1?.areas[i];
      weeks.push({ area: wa.area, tempPoint: wt?.area, days: toWeek({ timeDefines: w0.timeDefines, ...wa }, wt) });
    });
  }

  return { publishingOffice: short.publishingOffice, reportDatetime: short.reportDatetime, areas, temps, weeks };
}

/** 全国の主要都市（22 地点）の予報。1 回のアクセスでまとめて取れる */
export async function getSummary(): Promise<SummaryItem[]> {
  'use cache';
  cacheLife('hours');

  const entries = await fetchJson<RawSummaryEntry[]>(`${BASE}/010000.json`);

  return entries.map((e) => {
    const wx = e.srf.timeSeries[0];
    const day = (j: number): DayWeather | undefined =>
      wx.timeDefines[j]
        ? {
            date: wx.timeDefines[j],
            code: wx.areas.weatherCodes[j] ?? '',
            weather: wx.areas.weathers[j] ?? '',
            wind: wx.areas.winds[j] ?? '',
          }
        : undefined;

    const t = e.srf.timeSeries[2];

    return {
      officeCode: e.officeCode,
      name: e.name,
      reportDatetime: e.srf.reportDatetime,
      today: day(0)!,
      tomorrow: day(1),
      tempPoint: t?.areas.area,
      temps: t ? zip(t.timeDefines, t.areas.temps, (time, v) => ({ time, temp: v })) : [],
    };
  });
}
