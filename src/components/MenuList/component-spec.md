# MenuList 仕様

Storybook の利用者向け仕様と使用例は [`MenuList.mdx`](./MenuList.mdx) に記載する。

## コンポーネント構成

| 要素 | DOM | 役割・独自 Props |
|---|---|---|
| `MenuList` | `div` | タイトルとリストをまとめる外郭。 |
| `MenuListTitle` | `h1`〜`h6` | カテゴリー見出し。`level` は見出しレベル、`size` は `regular` または `small`。いずれも必須。 |
| `MenuListItems` | `ul` | 項目をまとめるリスト。`indent?: number` でインデントの段数を指定。 |
| `MenuListItem` | `li` | リスト項目。子メニューがある場合は、親項目のボタンまたはリンクの後に `MenuListItems` を配置。 |
| `MenuListItemButton` | `button type='button'` | アクションを実行する項目。 |
| `MenuListItemLink` | `a` | ナビゲーション用の項目。 |
| `MenuListItemLabel` | `span` | ボタンまたはリンク内のラベル。項目のホバーに応じて下線を表示。 |

各コンポーネントは対応するネイティブ要素の属性を受け取る。リストの `id`、`role`、`aria-labelledby` は `MenuListItems` に指定する。

`MenuListItemButton` と `MenuListItemLink` はネイティブの `type` に代えて、次の Props を共有する。

- `type: 'standard' | 'box'`（必須）: 角丸または矩形。
- `size: 'regular' | 'small'`（必須）: 最小高 `44px` または `36px`。
- `current?: boolean`: 現在位置の視覚表示。

## 表示と状態

- 項目の文字組み、余白、背景、フォーカス表示は `MenuListItemButton` と `MenuListItemLink` の共通スタイルで指定する。項目のバリエーションは `data-type` と `data-size`、現在位置は `data-current` の有無で表す。
- `MenuListItems` は `indent` を CSS カスタムプロパティ `--menu-list-indentation` に設定する。1段は `1rem`。`standard` では項目全体の左余白、`box` では項目内の左余白を増やす。
- 子メニュー内に `current` の項目があると、その親項目も薄くハイライトされる。現在位置の意味を伝える `aria-current`、`aria-selected`、`aria-checked` は、利用側が用途に合わせて指定する。
- 子メニューの開閉処理は利用側が実装し、展開状態は `aria-expanded` で表す。展開アイコンは `group-aria-expanded/menu-list-item:rotate-180` で回転を指定できる。
- `MenuListItemLabel` は項目全体のホバー状態を `group/menu-list-item` 経由で参照し、ラベルに太さ `1/16rem`、オフセット `3/16rem` の下線を表示する。先頭と項目末尾のアイコンはラベルの外側に配置する。
- アイコンは利用側が `svg` として配置する。装飾アイコンは `aria-hidden` を指定し、新規タブで開くことなどを伝えるアイコンには用途を説明するアクセシブルな名前を付ける。

## Storybook

| ストーリー | 内容 |
|---|---|
| `Playground` | 項目の種類、サイズ、現在位置、アイコン、ラベル、インデントを変更できる。 |
| `Basic` | ラベルを持つ基本の項目。 |
| `HasChildren` | 子メニュー、インデント、現在位置、展開アイコン。 |
| `WithCategoryTitle` | カテゴリー見出し付きのリスト。 |

[`MenuList.stories.tsx`](./MenuList.stories.tsx) が作例を、[`MenuList.mdx`](./MenuList.mdx) が Docs ページを定義する。

## HTML版との意図的な差異

以下は、[公開HTML版の実装](https://github.com/digital-go-jp/design-system-example-components-html/tree/main/src/components/menu-list) との比較。

- **展開状態**: HTML版は `data-expanded` で展開アイコンを回転させる。React版は `aria-expanded` を支援技術とアイコン表示の両方に使う。
- **下線の対象**: HTML版は項目本体にホバー時の下線を指定する。React版は `MenuListItemLabel` に下線を指定する。太さ `1/16rem` とオフセット `3/16rem` は共通。
- **アイコン**: HTML版はアイコンの位置ごとに専用クラスを使う。React版は利用側で `svg` に Tailwind のユーティリティクラスを指定する。
- **リセット**: HTML版がリストやボタンなどに明示する余白・枠線・ボックスモデルのリセットは、React版では Tailwind Preflight を利用する。
- **ホバーの適用条件**: HTML版はホバースタイルを `@media (hover: hover)` 内で指定する。React版は Tailwind 3 の既定の `hover:` と `group-hover:` を使い、このメディアクエリは付けない。

## 参考情報

- [メニューリスト｜デジタル庁デザインシステム](https://design.digital.go.jp/dads/components/menu-list/)
- [HTML版の実装](https://github.com/digital-go-jp/design-system-example-components-html/tree/main/src/components/menu-list)
