<a id="readme-top"></a>

<div align="center">
  <img src="docs/icon.svg" alt="アイコン" width="96" height="96">

  <h1 align="center">江坂のお天気（と全国）</h1>

  <p align="center">
    気象庁の天気予報を表示するだけの、AWS Amplify のデモ用 Web アプリ
    <br />
    <a href="https://dev.classmethod.jp/articles/amplify-gen3-cli-deploy-and-delete/"><strong>ブログ記事を読む »</strong></a>
  </p>
</div>

> [!NOTE]
> このリポジトリは DevelopersIO のブログ記事の**付属品**です。記事の検証のために作ったもので、継続的なメンテナンスは予定していません。デプロイ先の環境は、検証のあとに削除しました。

<details>
  <summary>目次</summary>
  <ol>
    <li><a href="#このアプリについて">このアプリについて</a></li>
    <li><a href="#使っている技術">使っている技術</a></li>
    <li><a href="#始め方">始め方</a></li>
    <li><a href="#amplify-へのデプロイ">Amplify へのデプロイ</a></li>
    <li><a href="#ディレクトリ構成">ディレクトリ構成</a></li>
    <li><a href="#データの出典と注意事項">データの出典と注意事項</a></li>
    <li><a href="#ライセンス">ライセンス</a></li>
    <li><a href="#ブログ記事">ブログ記事</a></li>
    <li><a href="#謝辞">謝辞</a></li>
  </ol>
</details>

## このアプリについて

<!-- スクリーンショットを docs/screenshot.png に置いたら、下の行のコメントを外す -->
<!-- ![スクリーンショット](docs/screenshot.png) -->

2026 年 11 月 30 日に新しくなった AWS Amplify を試すために作った、天気予報のページです。

- トップページ：全国の主要 22 都市の今日・明日の天気をカードで表示します。江坂（吹田市）を含む大阪は先頭に出します
- 地域を選ぶ：58 の府県予報区をボタンで並べています。押した地域の予報だけを気象庁から取ってきます
- 詳細ページ（`/forecast/[府県予報区コード]`）：3 日分の天気、6 時間ごとの降水確率、気温、週間予報を表示します

気象庁へのアクセスはサーバー側で行い、結果を 1 時間キャッシュします。ブラウザから気象庁へ直接アクセスすることはありません。

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>

## 使っている技術

- [Next.js](https://nextjs.org/) 16（App Router、Cache Components）
- [React](https://react.dev/) 19 / TypeScript
- [Tailwind CSS](https://tailwindcss.com/) v4
- [デジタル庁デザインシステム](https://design.digital.go.jp/dads/)
  - [@digital-go-jp/tailwind-theme-plugin](https://www.npmjs.com/package/@digital-go-jp/tailwind-theme-plugin)（デザイントークン）
  - [コードスニペット（React 版）](https://github.com/digital-go-jp/design-system-example-components-react)（ボタン、見出し、リンクなど）
- [AWS Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html)（デプロイ先）

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>

## 始め方

### 必要なもの

- Node.js 22.12 以上（Node.js 24 で動作確認）
- npm 10 以上

### インストールと起動

```sh
git clone https://github.com/Riri-Inferno/esaka-weather.git
cd esaka-weather
npm install
npm run dev
```

ブラウザで <http://localhost:3000> を開きます。

### 環境変数

秘密情報（API キーなど）は使っていません。設定しなくても動きます。

| 変数名 | 用途 | 未設定のとき |
| --- | --- | --- |
| `JMA_FORECAST_BASE_URL` | 天気予報 JSON の取得先（モックサーバーに向けたいときなど） | `https://www.jma.go.jp/bosai/forecast/data/forecast` |

変更したいときは `.env.example` を `.env.local` にコピーして編集してください。

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>

## Amplify へのデプロイ

手順の詳細は[ブログ記事](https://dev.classmethod.jp/articles/amplify-gen3-cli-deploy-and-delete/)と、公式の [Tutorial: Deploy a website](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started.html) を参照してください。

```sh
# 前提：AWS CLI v2（aws amplifygen3 が使える版）と AWS の認証情報
aws amplifygen3 local init
aws amplifygen3 deploy                    # preview 環境
aws amplifygen3 deploy --env production   # production 環境

# 後片付け（元に戻せません）
aws amplifygen3 app delete --app esaka-weather --yes
```

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>

## ディレクトリ構成

```
app/
├── page.tsx                  # トップページ（全国サマリと地域ボタン）
├── forecast/[code]/page.tsx  # 詳細ページ
├── layout.tsx                # ヘッダー・フッター（出典表記）
└── icon.svg                  # ファビコン
components/
├── dads/                     # デジタル庁デザインシステムのコードスニペット（MIT）
└── weather/                  # このアプリの部品（カード、予報表示、地域ボタンなど）
lib/jma/
├── forecast.ts               # 気象庁 JSON の取得とキャッシュ、画面用の形への変換
├── offices.ts                # 58 の府県予報区コード（area.json から作成）
├── types.ts                  # 型定義
└── format.ts                 # 日付や天気の表示用の関数
```

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>

## データの出典と注意事項

- 天気予報のデータは[気象庁ホームページ](https://www.jma.go.jp/bosai/forecast/)のものを加工して表示しています
  - 出典：気象庁ホームページ（<https://www.jma.go.jp/bosai/forecast/>）を加工して作成
  - 利用条件：[気象庁ホームページについて](https://www.jma.go.jp/jma/kishou/info/coment.html)（公共データ利用規約 第 1.0 版）
- 使っている JSON は、気象庁が外部向けの API として公開しているものではありません。URL やデータの形が予告なく変わる可能性があります
- 気象庁の予報をそのまま表示しているだけで、独自の予報や警報は出していません
- 気象庁のサーバーに負荷をかけないよう、取得はサーバー側で行い 1 時間キャッシュしています。このコードを使う場合も、アクセス頻度に気をつけてください
- 十勝地方（014030）と奄美地方（460040）は単独の JSON がないため、それぞれ釧路・根室地方（014100）と鹿児島県（460100）の JSON を表示しています

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>

## ライセンス

- このリポジトリのコード：MIT License（[LICENSE](LICENSE)）
- `components/dads/` 以下：[デジタル庁デザインシステム コードスニペット（React 版）](https://github.com/digital-go-jp/design-system-example-components-react)をコピーしたものです。MIT License（[components/dads/LICENSE](components/dads/LICENSE)）
- 天気予報のデータ：気象庁ホームページの利用規約に従います（[データの出典と注意事項](#データの出典と注意事項)）

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>

## ブログ記事

[re:Invent 2026で発表された新しいAWS Amplifyを試してみた | DevelopersIO](https://dev.classmethod.jp/articles/amplify-gen3-cli-deploy-and-delete/)

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>

## 謝辞

- [気象庁](https://www.jma.go.jp/)
- [デジタル庁デザインシステム](https://design.digital.go.jp/dads/)
- [Best-README-Template](https://github.com/othneildrew/Best-README-Template)（この README の構成の参考）

<p align="right">(<a href="#readme-top">トップへ戻る</a>)</p>
