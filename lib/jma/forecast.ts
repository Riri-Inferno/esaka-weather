import { cacheLife } from 'next/cache';

// 気象庁サイト（https://www.jma.go.jp/bosai/forecast/）が読み込んでいる JSON。
// 公式に API として公開されているものではないため、形が予告なく変わる可能性がある。
const BASE = 'https://www.jma.go.jp/bosai/forecast/data/forecast';

type Area = { name: string; code: string };

// ---- 気象庁 JSON の形（使う項目だけ） ----

type RawTimeSeries<T> = { timeDefines: string[]; areas: (T & { area: Area })[] };

type RawShortTerm = {
  publishingOffice: string;
  reportDatetime: string;
  timeSeries: [
    RawTimeSeries<{ weatherCodes: string[]; weathers: string[]; winds: string[] }>,
    RawTimeSeries<{ pops: string[] }>,
    RawTimeSeries<{ temps: string[] }>,
  ];
};

type RawWeekly = {
  publishingOffice: string;
  reportDatetime: string;
  timeSeries: [
    RawTimeSeries<{ weatherCodes: string[]; pops: string[] }>,
    RawTimeSeries<{ tempsMin: string[]; tempsMax: string[] }>,
  ];
};

// 全国サマリ（010000.json）は、各 timeSeries の areas が配列ではなく 1 つのオブジェクト
type Single<T> = T extends { timeSeries: infer S }
  ? Omit<T, 'timeSeries'> & {
      timeSeries: { [K in keyof S]: S[K] extends RawTimeSeries<infer A> ? { timeDefines: string[]; areas: A & { area: Area } } : never };
    }
  : never;

type RawSummaryEntry = {
  officeCode: string;
  name: string;
  srf: Single<RawShortTerm>;
  week: Single<RawWeekly>;
};

// ---- 画面で使う形 ----

export type DayWeather = { date: string; code: string; weather: string; wind: string };
export type Pop = { time: string; pop: string };
export type Temp = { time: string; temp: string };
export type WeekDay = { date: string; code: string; pop: string; min: string; max: string };

export type AreaForecast = {
  area: Area;
  days: DayWeather[];
  pops: Pop[];
};

export type PointTemps = { point: Area; temps: Temp[] };

export type Forecast = {
  publishingOffice: string;
  reportDatetime: string;
  areas: AreaForecast[];
  /** 気温は観測地点ごと。地域（areas）と 1 対 1 ではない（例：鹿児島県は 4 地域に 7 地点） */
  temps: PointTemps[];
  weeks: { area: Area; tempPoint?: Area; days: WeekDay[] }[];
};

export type SummaryItem = {
  officeCode: string;
  name: string;
  reportDatetime: string;
  today: DayWeather;
  tomorrow?: DayWeather;
  tempPoint?: Area;
  temps: Temp[];
};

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
