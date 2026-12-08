import { Link } from '@/components/dads/Link';

/** 出典表記（公共データ利用規約に沿って、加工したことも書く） */
export const Attribution = () => (
  <p className='text-dns-14N-130 text-solid-gray-700'>
    出典：
    <Link href='https://www.jma.go.jp/bosai/forecast/' target='_blank' rel='noreferrer'>
      気象庁ホームページ
    </Link>
    の天気予報を加工して作成
  </p>
);
