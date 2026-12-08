import type { AreaForecast, Forecast } from '@/lib/jma/forecast';
import { formatDate, formatHour, formatReport, tempLabel, weatherEmoji, weatherLabel } from '@/lib/jma/format';
import { Heading, HeadingTitle } from '@/components/dads/Heading';

// テーブルのクラスはデジタル庁デザインシステムのテーブル作例を参考にしている
const th = 'border-b border-solid-gray-500 px-4 py-3 text-start align-top';
const td = 'px-4 py-3 align-top';
const tr = 'border-b border-solid-gray-420';

const AreaSection = ({ area }: { area: AreaForecast }) => (
  <section className='grid gap-4 rounded-16 border border-solid-gray-420 bg-white px-6 py-5'>
    <Heading size='24'>
      <HeadingTitle level='h3'>{area.area.name}</HeadingTitle>
    </Heading>

    <ul className='grid gap-3 sm:grid-cols-3'>
      {area.days.map((d) => (
        <li key={d.date} className='grid content-start gap-1 rounded-8 bg-solid-gray-50 p-4'>
          <span className='text-std-16B-170'>{formatDate(d.date)}</span>
          <span className='text-std-32B-150' aria-hidden='true'>
            {weatherEmoji(d.code)}
          </span>
          <span className='text-std-16N-170'>{d.weather}</span>
          <span className='text-dns-14N-130 text-solid-gray-700'>{d.wind}</span>
        </li>
      ))}
    </ul>

    <div className='grid gap-6 md:max-w-md'>
      {area.pops.length > 0 && (
        <table className='w-full text-std-16N-170'>
          <caption className='text-start text-std-16B-170 pb-2'>降水確率（6時間ごと）</caption>
          <thead>
            <tr>
              <th scope='col' className={th}>時間帯</th>
              <th scope='col' className={th}>降水確率</th>
            </tr>
          </thead>
          <tbody>
            {area.pops.map((p) => (
              <tr key={p.time} className={tr}>
                <td className={td}>{formatHour(p.time)}〜</td>
                <td className={td}>{p.pop === '' ? '−' : `${p.pop}%`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

    </div>
  </section>
);

/** 府県予報区 1 つ分の予報を表示する。どの地域でも同じ形のデータ（Forecast）を props で受け取る */
export const ForecastView = ({ forecast }: { forecast: Forecast }) => (
  <div className='grid gap-8'>
    <p className='text-std-16N-170 text-solid-gray-800'>
      {formatReport(forecast.reportDatetime)} {forecast.publishingOffice} 発表
    </p>

    {forecast.areas.map((a) => (
      <AreaSection key={a.area.code} area={a} />
    ))}

    {forecast.temps.length > 0 && (
      <section className='grid gap-4'>
        <Heading size='24'>
          <HeadingTitle level='h2'>気温</HeadingTitle>
        </Heading>
        <div className='overflow-x-auto'>
          <table className='w-full text-std-16N-170'>
            <thead>
              <tr className='bg-solid-gray-100'>
                <th scope='col' className={th}>地点</th>
                {forecast.temps[0].temps.map((t) => (
                  <th key={t.time} scope='col' className={th}>
                    {formatDate(t.time)} {tempLabel(t.time)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {forecast.temps.map((p) => (
                <tr key={p.point.code} className={`${tr} even:bg-solid-gray-50`}>
                  <th scope='row' className={`${td} text-start font-normal`}>{p.point.name}</th>
                  {p.temps.map((t) => (
                    <td key={t.time} className={td}>{t.temp === '' ? '−' : `${t.temp}℃`}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    )}

    {forecast.weeks.map((week) => (
      <section key={week.area.code} className='grid gap-4'>
        <Heading size='24'>
          <HeadingTitle level='h2'>週間予報（{week.area.name}）</HeadingTitle>
        </Heading>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[36rem] text-std-16N-170'>
            <thead>
              <tr className='bg-solid-gray-100'>
                <th scope='col' className={th}>日付</th>
                <th scope='col' className={th}>天気</th>
                <th scope='col' className={th}>降水確率</th>
                <th scope='col' className={th}>最低 / 最高（{week.tempPoint?.name}）</th>
              </tr>
            </thead>
            <tbody>
              {week.days.map((d) => (
                <tr key={d.date} className={`${tr} even:bg-solid-gray-50`}>
                  <th scope='row' className={`${td} text-start font-normal`}>{formatDate(d.date)}</th>
                  <td className={td}>
                    <span aria-hidden='true'>{weatherEmoji(d.code)} </span>
                    {weatherLabel(d.code)}
                  </td>
                  <td className={td}>{d.pop === '' ? '−' : `${d.pop}%`}</td>
                  <td className={td}>
                    {d.min === '' ? '−' : `${d.min}℃`} / {d.max === '' ? '−' : `${d.max}℃`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className='text-dns-14N-130 text-solid-gray-700'>
          ※週間予報の天気は天気コードから大まかに分類しています（晴れ・くもり・雨・雪）。
        </p>
      </section>
    ))}
  </div>
);
