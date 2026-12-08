import { Suspense } from 'react';
import { Heading, HeadingTitle } from '@/components/dads/Heading';
import { OfficeNav } from '@/components/weather/OfficeNav';
import { SummaryCard } from '@/components/weather/SummaryCard';
import { getSummary } from '@/lib/jma/forecast';
import { formatReport } from '@/lib/jma/format';

const ESAKA_OFFICE = '270000'; // 江坂（吹田市）は大阪府の予報区

async function Summary() {
  const items = await getSummary();
  // 大阪を先頭に出す
  const sorted = [...items].sort((a, b) => Number(b.officeCode === ESAKA_OFFICE) - Number(a.officeCode === ESAKA_OFFICE));
  return (
    <>
      <p className='text-std-16N-170'>{formatReport(items[0].reportDatetime)} 発表</p>
      <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {sorted.map((item) => (
          <li key={item.officeCode}>
            <SummaryCard item={item} highlight={item.officeCode === ESAKA_OFFICE} />
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Home() {
  return (
    <div className='grid gap-12'>
      <section className='grid gap-4'>
        <Heading size='32' hasChip>
          <HeadingTitle level='h1'>全国の天気</HeadingTitle>
        </Heading>
        <p className='text-std-16N-170'>主要 22 都市の今日と明日の天気です。カードを押すと詳しい予報が見られます。</p>
        <Suspense fallback={<p className='text-std-16N-170'>読み込み中…</p>}>
          <Summary />
        </Suspense>
      </section>

      <section className='grid gap-4'>
        <Heading size='28' hasChip>
          <HeadingTitle level='h2'>地域を選ぶ</HeadingTitle>
        </Heading>
        <OfficeNav />
      </section>
    </div>
  );
}
