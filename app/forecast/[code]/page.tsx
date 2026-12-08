import { notFound } from 'next/navigation';
import NextLink from 'next/link';
import { Suspense } from 'react';
import { BreadcrumbItem, BreadcrumbLink, BreadcrumbList, Breadcrumbs } from '@/components/dads/Breadcrumbs';
import { Heading, HeadingTitle } from '@/components/dads/Heading';
import { ForecastView } from '@/components/weather/ForecastView';
import { OfficeNav } from '@/components/weather/OfficeNav';
import { getForecast } from '@/lib/jma/forecast';
import { findOffice } from '@/lib/jma/offices';

// ビルド時に作っておくのは大阪府（江坂）だけ。ほかの地域は、押されたときに初めて気象庁から取ってくる
export function generateStaticParams() {
  return [{ code: '270000' }];
}

async function Detail({ params }: Pick<PageProps<'/forecast/[code]'>, 'params'>) {
  const { code } = await params;
  // 58 の予報区コード以外は気象庁に問い合わせない
  const office = findOffice(code);
  if (!office) notFound();

  const forecast = await getForecast(office.dataCode ?? office.code);

  return (
    <div className='grid gap-8'>
      <Breadcrumbs aria-labelledby='breadcrumb-label'>
        <span id='breadcrumb-label' className='sr-only'>現在位置</span>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <NextLink href='/'>全国の天気</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem isCurrent>{office.name}</BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumbs>

      <Heading size='32' hasChip>
        <HeadingTitle level='h1'>{office.name}の天気</HeadingTitle>
      </Heading>
      {office.code === '270000' && (
        <p className='text-std-16N-170'>※江坂（吹田市）は大阪府の予報区に含まれます。大阪府の予報は府全体で 1 つです。</p>
      )}

      {office.dataCode && (
        <p className='text-std-16N-170'>
          ※{office.name}の予報は、気象庁ではとなりの予報区とまとめて発表されています。その予報をそのまま表示しています。
        </p>
      )}

      <ForecastView forecast={forecast} />

      <section className='grid gap-4'>
        <Heading size='24' hasChip>
          <HeadingTitle level='h2'>ほかの地域</HeadingTitle>
        </Heading>
        <OfficeNav current={office.code} />
      </section>
    </div>
  );
}

export default function ForecastPage(props: PageProps<'/forecast/[code]'>) {
  return (
    <Suspense fallback={<p className='text-std-16N-170'>読み込み中…</p>}>
      <Detail params={props.params} />
    </Suspense>
  );
}
