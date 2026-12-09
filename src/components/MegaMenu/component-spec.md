# MegaMenu コンポーネント仕様

## コンポーネント設計

childrenによる合成とネイティブpropsを使用する。全構成要素を `MegaMenu.tsx` にまとめ、状態・effect・ref生成・位置計算はコンポーネント本体に置かない。

| 公開要素 | DOM・props | 役割 |
| --- | --- | --- |
| `MegaMenu` | `ComponentProps<'div'>` | Popoverパネル。`popover` の既定値は `'auto'`。`id` は利用側で一意に指定 |
| `MegaMenuTitle` | `ComponentProps<'div'>` | 幅・最小幅・縮小率・右境界線を持つタイトル領域 |
| `MegaMenuMenu` | `ComponentProps<'div'>` | 通常メニュー列の幅・最小幅・縮小率 |
| `MegaMenuBannerMenu` | `ComponentProps<'div'>` | バナー列の幅・最小幅・縮小率 |
| `MegaMenuBannerList` | `ComponentProps<'ul'>` | バナーの縦並び・間隔・文字組み |
| `MegaMenuBanner` | `ComponentProps<'a'>` | リンク全体のhover／focus-visibleと `group/mega-menu-banner` |
| `MegaMenuBannerInner` | `ComponentProps<'span'>` | ラベル・アイコンの横並びと余白 |
| `MegaMenuBannerLabel` | `ComponentProps<'span'>` | バナー内のラベル。バナーのホバーに応じて下線を表示 |

### 利用側での構成

- 見出し・説明・第2階層へのリンク・バナー画像・各種SVGはネイティブ要素として利用側で配置する。見出しレベルは文書構造に合わせて選択する。
- タイトルブロックを使わない場合も、パネル内には見出し（対応する水平メニュー項目と文言を揃える）と第2階層へのリンクを必ず含める。見出し自体をリンクにすることもできる。
- 見出しには `text-std-28B-150`、説明段落には `mt-2`、第2階層へのリンク段落には `mt-8`（上段全幅タイトル構成では `mt-1`）、画像には `block w-full h-auto rounded-8` を指定する。
- バナーラベルは `MegaMenuBannerLabel` で囲む。
- SVGの配置クラス: 先頭は `shrink-0`、ラベル末尾は `inline-block align-[-0.15em]`、項目末尾は `mt-0.5 -mr-1 ml-auto shrink-0`。例示用アイコンの通過ラッパーは公開しない。
- 閉じるボタンは利用側で `popoverTarget` と `popoverTargetAction="hide"` を指定して配置する。`MegaMenuCloseButton`、専用トリガー、items配列、モーダルAPI、独自の `open` propは設けない。
- `HorizontalMenu`・`MenuList`・`Link` との組み合わせは利用側（Story）で行い、`MegaMenu` 実装から他コンポーネントをimportしない。

## 振る舞い: `useMegaMenu`

- `useMegaMenu.ts` に分離した公開フック。引数なし、戻り値は `UseMegaMenuReturn`（`{ menuRef: RefCallback<HTMLDivElement> }`）。利用側のクライアント境界でパネルごとに呼び出し、`<MegaMenu ref={menuRef}>` に接続する。
- DOM構造の前提: 祖先に `data-js-mega-menu-navigation` を持つ水平メニュー（`ul`）を配置し、各パネルを `li` 内で対応する展開ボタンの直後に置く。
- ref callback（React 18 互換のため cleanup 関数は返さず、`null` で呼ばれたときに後片付けを行う方式）で描画前に `data-positioning-enabled` を付与する。
- ネイティブ `toggle` イベントを購読し、初期化時にも開閉状態を同期する。
- 展開ボタン探索: パネルの `id` と一致する最初の `button[popovertarget]`（`popovertargetaction="hide"` を除外、`CSS.escape` を使用）。見つかれば `aria-expanded` を `:popover-open` と同期する。
- 位置・幅計算:
  - 祖先の `[data-js-mega-menu-navigation]` とその先頭子要素（`firstElementChild`）を基準とする。いずれかが欠けている場合は `data-positioned` を除去したうえで `Error` を投げる。
  - ルート要素（`document.documentElement`）の実幅とルート `fontSize`（`1rem` 相当の余白）を使用する。
  - 幅は水平メニュー領域の幅を基準とし、左右に `1rem` の余白を収める（`Math.min(rect.width, Math.max(0, viewportWidth - margin * 2))`）。
  - `top` は水平メニューの下端（`rect.bottom`）、`left` は先頭項目の左端を基準に左右 `1rem` の余白内に収める。
  - CSS変数 `--mega-menu-viewport-width` / `--mega-menu-top` / `--mega-menu-left` / `--mega-menu-width` を更新し、完了後に `data-positioned` を付与する。
- 位置・幅計算に成功した展開中のみ、`window` の `resize` と `document` のcaptureフェーズの `scroll`（`passive: true`）を `AbortController` で監視し、連続イベントは `requestAnimationFrame` で集約する。
- 閉じたときは監視を停止して `data-positioned` を除去する。条件付きマウント／アンマウントや要素の差し替えにも追従し、アンマウントまたは再接続時はリスナーと予約フレームを解放し、展開ボタンの `aria-expanded` を `'false'` に戻して `data-positioned` と `data-positioning-enabled` の両属性を除去する（`StrictMode` にも対応）。
- 非モーダルPopover挙動: クリック開閉、Enter／Spaceでの開閉、Escape、パネル外クリック、並列パネルの排他表示、Tab移動・フォーカス復帰はネイティブPopoverに委ねる。focus trap、強制的な先頭項目フォーカス、矢印キー用のメニュー操作は設けない。Tab／Shift+Tabによる外へのフォーカス移動やポインター離脱だけでは閉じない。
- パネル要素の `showPopover()` / `hidePopover()` / `togglePopover()` を直接呼んで開いた場合も、祖先の水平メニューを基準に位置・幅を計算し、展開ボタンの `aria-expanded` を同期する。
- 二重のReact開閉stateは設けない。

## スタイル・レイアウト

- TailwindユーティリティとDADSトークンで表現し、共有CSS／Tailwind設定へのコンポーネント固有追加は行わない。
- `MegaMenu`:
  - CSS変数の既定値: `--mega-menu-margin: 1rem`、`--mega-menu-top: var(--mega-menu-margin)`、`--mega-menu-left: var(--mega-menu-margin)`、`--mega-menu-viewport-width: 100vw`。
  - `fixed`、`top: var(--mega-menu-top)`、`left: var(--mega-menu-left)`、`right: auto`、`bottom: auto`、UAのPopover中央配置用marginを `0` にリセット。
  - `flex`、`gap-x-10`（40/16rem）・`gap-y-6`（24/16rem）、`px-20`（80/16rem）・`py-8`（32/16rem）。
  - 幅: `var(--mega-menu-width, max-content)`、最大幅: `max(0rem, calc(var(--mega-menu-viewport-width) - var(--mega-menu-margin) * 2))`。
  - 最大高さ: `max(0rem, calc(100vh - var(--mega-menu-top) - var(--mega-menu-margin)))`（`supports-[height:100dvh]` で `100dvh` 版を適用）。内容はパネル内でスクロールする（`overflow-auto`）。
  - 背景 `bg-white`、境界線 `1px solid-gray-420`、`shadow-2`、文字 `solid-gray-800`・`text-std-16N-170`・`overflow-wrap: anywhere`。
  - 表示制御: 閉状態は `[&[popover]:not(:popover-open)]:hidden` で非表示。展開中かつ位置調整が有効（`data-positioning-enabled`）なパネルのみ `data-positioned` 付与まで `opacity-0`（フック未使用時は透明にならない）。
- `MegaMenuTitle`: `my-2`、幅 `275/16rem`・最小幅 `200/16rem`・縮小率 `75`、右境界線 `solid-gray-420`・右余白 `32/16rem`。
- `MegaMenuMenu`: 幅 `248/16rem`・最小幅 `150/16rem`・縮小率 `98`。
- `MegaMenuBannerMenu`: 幅 `248/16rem`・最小幅 `200/16rem`・縮小率 `48`。狭幅でも列は横並びを保つ。
- `MegaMenuBannerList`: 縦並び `gap-y-2`（8/16rem）、`text-dns-16N-130`。
- `MegaMenuBanner`: `group/mega-menu-banner`、`block w-[stretch] rounded-8 text-left`。hoverは `outline-2 outline-key-900` と `bg-solid-gray-50`。focus-visibleは `outline-4 outline-black`・`outline-offset-[calc(2/16*1rem)]`・`ring-[calc(2/16*1rem)] ring-yellow-300`。
- `MegaMenuBannerInner`: `flex items-center gap-x-2`、余白は縦 `10/16rem`・横 `16/16rem`。
- `MegaMenuBannerLabel`: `group/mega-menu-banner` のホバーに応じて下線（太さ `1/16rem`、オフセット `3/16rem`）を表示する。
- アニメーションは持たない。閉じるボタン作例のアイコンのみ `forced-colors:text-[currentColor]` を指定する。

## ファイル構成

```
src/components/MegaMenu/
├── MegaMenu.tsx          # コンポーネント本体とProps型定義
├── useMegaMenu.ts        # 位置計算・ARIA同期フックと戻り値型定義
├── MegaMenu.stories.tsx  # Storybook作例
├── MegaMenu.mdx          # コンポーネントドキュメント
├── MegaMenu.test.tsx     # Vitestブラウザテスト
├── component-spec.md     # 本仕様書
└── index.ts              # 公開エクスポート
```

- `types.ts`、汎用Popoverフック、コンポーネント固有CSSは設けない。
- `src/index.ts` から公開エクスポートし、`.storybook/preview.ts` に「メガメニュー」として登録する。

## Story・ドキュメント構成

| Story export | 内容 |
| --- | --- |
| `Normal`（主作例） | タイトル領域（見出し・説明・第2階層へのリンク）＋カテゴリータイトル付き通常メニュー2列×5項目 |
| `Decorated` | 背景色（`#fffafa`）＋背景SVG装飾、見出し自体をリンクにしたタイトル領域、リンク色・下線付き通常メニュー2列×5項目 |
| `WithBanners` | タイトル領域＋バナー2列（248×186が1枚、248×67が2枚） |
| `WithCloseButton` | `[&:popover-open]:block` で上段に全幅タイトル領域（見出し・説明・第2階層へのリンク）＋下段に通常メニュー4列×5項目＋右上に閉じるボタン（`absolute top-8 right-20`） |

- 全作例とも `layout: 'fullscreen'`、`nav`（下境界線）＋ `HorizontalMenu`（`data-js-mega-menu-navigation`、中央配置・最大幅 `1013/16rem`・下境界線なし）の3項目にそれぞれパネルを接続する。
- 各StoryのIDは `useId` で一意にし、`beforeEach` のクリーンアップで展開中Popoverを閉じる。全作例とも `play` で先頭ボタンをクリックして展開状態を表示する。
- `MegaMenu.mdx` は `Meta`、`Unstyled`＋`prose`、`Title` / `Subtitle` / `Description`、`Normal` の `Canvas`、残りの `Stories`、仕様、使い方、参考情報の順に日本語で記述する。
- 未対応ブラウザ向けのポリフィル（Popover Attribute Polyfill）は依存パッケージに追加せず、利用側の選択肢としてドキュメントに参照リンクを記載する。

## テスト構成

`MegaMenu.test.tsx` にてVitestブラウザモード（`composeStories`＋`vitest-browser-react`）で以下を検証する。

- 初期非表示・`aria-expanded="false"` と開閉時のARIA同期
- フック未使用時にネイティブPopoverが透明にならないこと
- `data-js-mega-menu-navigation` がない場合にパネルを開くと例外を投げ、`resize` / `scroll` 監視が開始されないこと
- 並列パネル切り替え時の排他表示と前後ボタンの `aria-expanded` 更新
- 各パネルが先頭項目の左端に揃い、ナビゲーションと同じ幅でその直下に表示されること
- `showPopover()` 直接呼び出し時の位置・幅計算とARIA同期
- ナビゲーションが画面右端にある場合の左寄せ補正と余白確保
- 画面幅・高さ超過時の収まりとパネル内スクロール
- Enter／Spaceでの開閉、Escapeでの閉鎖と展開ボタンへのフォーカス復帰
- パネル外クリックでの閉鎖と `data-positioned` 除去
- Tab／Shift+Tabでフォーカスがパネル／ナビゲーション外へ移動しても閉じないこと
- スクロールおよびウィンドウリサイズ時の位置・幅・左右余白の追従
- アンマウント時の予約フレーム取り消し・リスナー解放・`data-positioned` / `data-positioning-enabled` 除去
- `StrictMode` での再マウント後の初期化と位置調整
- 条件付きで後からマウント・アンマウントされるパネルでの初期化・位置調整・クリーンアップ

## HTML版との意図的な差異

| 差異 | 理由 |
| --- | --- |
| Custom Elementの代わりにネイティブ `div` コンポーネント群＋公開フック `useMegaMenu` を使用する | コンポーネント本体のサーバー互換性とコピー可能性を維持するため |
| BEMクラス名は持ち込まず、TailwindユーティリティとDADSトークンで表現する（`data-js-mega-menu-navigation` は基準要素探索のためHTML版と同じ属性を使用） | React版のスタイリング方針に合わせるため。UAのPopover margin等を除きPreflightのリセットを重複させない |
| CSSカスタムプロパティの先頭アンダースコアを除き `--mega-menu-*` とする | Tailwind 3のarbitrary valueがアンダースコアを空白へ変換するため |
| `viewportWidth` の変数はルート要素の実幅を計測して更新する | `scrollbar-gutter` により `100vw` とルート実幅が異なる場合も実幅から位置・幅を計算するため |
| 画像・SVGの通過ラッパーコンポーネントを設けない | 利用側がネイティブ要素に必要クラスを直接指定する合成方針に合わせるため |
| hover media queryの代わりにTailwindの `hover:` を使用する | プロジェクトのスタイリング規則に合わせるため |
| Story内の見出しレベルを文書構造に合わせる | Markuplintの見出しレベル規則に適合させるため |
