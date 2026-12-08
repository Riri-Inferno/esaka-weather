import NextLink from 'next/link';
import type { SummaryItem } from '@/lib/jma/forecast';
import { formatDate, tempLabel, weatherEmoji } from '@/lib/jma/format';

// デジタル庁デザインシステムのカード作例 1（全体がリンクのカード）を参考にしたマークアップ
export const SummaryCard = ({ item, highlight = false }: { item: SummaryItem; highlight?: boolean }) => {
  const { today, tomorrow } = item;
  return (
    <NextLink
      href={`/forecast/${item.officeCode}`}
      className={`group/card flex h-full flex-col gap-3 rounded-16 border bg-white px-6 py-4 no-underline [overflow-wrap:anywhere] hover:bg-key-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-black focus-visible:outline-offset-[calc(2/16*1rem)] focus-visible:ring-[calc(2/16*1rem)] focus-visible:ring-yellow-300 ${
        highlight ? 'border-key-900 border-2' : 'border-solid-gray-420'
      }`}
    >
      <h3 className='text-std-20B-150 text-solid-gray-900 underline decoration-[calc(1/16*1rem)] underline-offset-[calc(3/16*1rem)] group-hover/card:decoration-[calc(3/16*1rem)]'>
        {item.name}
        {highlight && <span className='ml-2 text-dns-14N-130 text-key-900 no-underline'>江坂はここ</span>}
      </h3>
      <dl className='grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-std-16N-170 text-solid-gray-800'>
        <dt className='font-bold'>今日</dt>
        <dd>
          <span aria-hidden='true'>{weatherEmoji(today.code)} </span>
          {today.weather}
        </dd>
        {tomorrow && (
          <>
            <dt className='font-bold'>{formatDate(tomorrow.date)}</dt>
            <dd>
              <span aria-hidden='true'>{weatherEmoji(tomorrow.code)} </span>
              {tomorrow.weather}
            </dd>
          </>
        )}
      </dl>
      {item.temps.length > 0 && (
        <p className='text-dns-14N-130 text-solid-gray-700'>
          {item.tempPoint?.name}：
          {item.temps
            .filter((t) => t.temp !== '')
            .map((t) => `${formatDate(t.time)} ${tempLabel(t.time)} ${t.temp}℃`)
            .join(' / ')}
        </p>
      )}
    </NextLink>
  );
};
