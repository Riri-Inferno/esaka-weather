// 気象庁 area.json（https://www.jma.go.jp/bosai/common/const/area.json）の centers / offices から作成（2026-12-08 取得）
// 58 の府県予報区を、地方（気象台の管区）ごとにまとめたもの

/**
 * dataCode：予報の JSON が別の予報区にまとめられているもの。
 * 十勝地方は釧路・根室地方（014100）、奄美地方は鹿児島県（460100）の JSON に入っている（単独の JSON は 404）
 */
export type Office = { code: string; name: string; dataCode?: string };
export type Region = { name: string; offices: Office[] };

export const regions: Region[] = [
  {
    name: '北海道地方',
    offices: [
      { code: '011000', name: '宗谷地方' },
      { code: '012000', name: '上川・留萌地方' },
      { code: '013000', name: '網走・北見・紋別地方' },
      { code: '014030', name: '十勝地方', dataCode: '014100' },
      { code: '014100', name: '釧路・根室地方' },
      { code: '015000', name: '胆振・日高地方' },
      { code: '016000', name: '石狩・空知・後志地方' },
      { code: '017000', name: '渡島・檜山地方' },
    ],
  },
  {
    name: '東北地方',
    offices: [
      { code: '020000', name: '青森県' },
      { code: '030000', name: '岩手県' },
      { code: '040000', name: '宮城県' },
      { code: '050000', name: '秋田県' },
      { code: '060000', name: '山形県' },
      { code: '070000', name: '福島県' },
    ],
  },
  {
    name: '関東甲信地方',
    offices: [
      { code: '080000', name: '茨城県' },
      { code: '090000', name: '栃木県' },
      { code: '100000', name: '群馬県' },
      { code: '110000', name: '埼玉県' },
      { code: '120000', name: '千葉県' },
      { code: '130000', name: '東京都' },
      { code: '140000', name: '神奈川県' },
      { code: '190000', name: '山梨県' },
      { code: '200000', name: '長野県' },
    ],
  },
  {
    name: '東海地方',
    offices: [
      { code: '210000', name: '岐阜県' },
      { code: '220000', name: '静岡県' },
      { code: '230000', name: '愛知県' },
      { code: '240000', name: '三重県' },
    ],
  },
  {
    name: '北陸地方',
    offices: [
      { code: '150000', name: '新潟県' },
      { code: '160000', name: '富山県' },
      { code: '170000', name: '石川県' },
      { code: '180000', name: '福井県' },
    ],
  },
  {
    name: '近畿地方',
    offices: [
      { code: '250000', name: '滋賀県' },
      { code: '260000', name: '京都府' },
      { code: '270000', name: '大阪府' },
      { code: '280000', name: '兵庫県' },
      { code: '290000', name: '奈良県' },
      { code: '300000', name: '和歌山県' },
    ],
  },
  {
    name: '中国地方（山口県を除く）',
    offices: [
      { code: '310000', name: '鳥取県' },
      { code: '320000', name: '島根県' },
      { code: '330000', name: '岡山県' },
      { code: '340000', name: '広島県' },
    ],
  },
  {
    name: '四国地方',
    offices: [
      { code: '360000', name: '徳島県' },
      { code: '370000', name: '香川県' },
      { code: '380000', name: '愛媛県' },
      { code: '390000', name: '高知県' },
    ],
  },
  {
    name: '九州北部地方（山口県を含む）',
    offices: [
      { code: '350000', name: '山口県' },
      { code: '400000', name: '福岡県' },
      { code: '410000', name: '佐賀県' },
      { code: '420000', name: '長崎県' },
      { code: '430000', name: '熊本県' },
      { code: '440000', name: '大分県' },
    ],
  },
  {
    name: '九州南部・奄美地方',
    offices: [
      { code: '450000', name: '宮崎県' },
      { code: '460040', name: '奄美地方', dataCode: '460100' },
      { code: '460100', name: '鹿児島県（奄美地方除く）' },
    ],
  },
  {
    name: '沖縄地方',
    offices: [
      { code: '471000', name: '沖縄本島地方' },
      { code: '472000', name: '大東島地方' },
      { code: '473000', name: '宮古島地方' },
      { code: '474000', name: '八重山地方' },
    ],
  },
];

export const findOffice = (code: string): Office | undefined =>
  regions.flatMap((r) => r.offices).find((o) => o.code === code);
