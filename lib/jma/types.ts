// 気象庁の天気予報 JSON と、画面で使うデータの型

export type Area = { name: string; code: string };

// ---- 気象庁 JSON の形（使う項目だけ） ----

export type RawTimeSeries<T> = { timeDefines: string[]; areas: (T & { area: Area })[] };

export type RawShortTerm = {
  publishingOffice: string;
  reportDatetime: string;
  timeSeries: [
    RawTimeSeries<{ weatherCodes: string[]; weathers: string[]; winds: string[] }>,
    RawTimeSeries<{ pops: string[] }>,
    RawTimeSeries<{ temps: string[] }>,
  ];
};

export type RawWeekly = {
  publishingOffice: string;
  reportDatetime: string;
  timeSeries: [
    RawTimeSeries<{ weatherCodes: string[]; pops: string[] }>,
    RawTimeSeries<{ tempsMin: string[]; tempsMax: string[] }>,
  ];
};

// 全国サマリ（010000.json）は、各 timeSeries の areas が配列ではなく 1 つのオブジェクト
export type Single<T> = T extends { timeSeries: infer S }
  ? Omit<T, 'timeSeries'> & {
      timeSeries: { [K in keyof S]: S[K] extends RawTimeSeries<infer A> ? { timeDefines: string[]; areas: A & { area: Area } } : never };
    }
  : never;

export type RawSummaryEntry = {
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

// ---- 府県予報区 ----

/**
 * dataCode：予報の JSON が別の予報区にまとめられているもの。
 * 十勝地方は釧路・根室地方（014100）、奄美地方は鹿児島県（460100）の JSON に入っている（単独の JSON は 404）
 */
export type Office = { code: string; name: string; dataCode?: string };
export type Region = { name: string; offices: Office[] };
