import NextLink from 'next/link';
import { Button } from '@/components/dads/Button';
import { regions } from '@/lib/jma/offices';

/** 58 の府県予報区へのリンク。ここではまだ気象庁にアクセスしない（押したページで初めて取得する） */
export const OfficeNav = ({ current }: { current?: string }) => (
  <nav aria-label='地域を選ぶ' className='grid gap-6'>
    {regions.map((region) => (
      <section key={region.name} className='grid gap-2'>
        <h3 className='text-std-16B-170 text-solid-gray-800'>{region.name}</h3>
        <ul className='flex flex-wrap gap-2'>
          {region.offices.map((o) => (
            <li key={o.code}>
              <Button asChild size='sm' variant={o.code === current ? 'solid-fill' : 'outline'}>
                <NextLink href={`/forecast/${o.code}`} aria-current={o.code === current ? 'page' : undefined}>
                  {o.name}
                </NextLink>
              </Button>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </nav>
);
