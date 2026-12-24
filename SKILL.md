---
name: anim-grid-reveal
description: "Geometric / pattern loading / hero animation (pure HTML/CSS/JS, no deps). Use when you need a loading / hero effect with a geometric / pattern feel — e.g. ファーストビュー、セクションの切り替わり. グリッド線が逐次描画され、コンテンツが面のなかに落ちてくるヒーロー演出。Stripe / Linear 風の静かな立ち上がり。"
---

# anim-grid-reveal (A·Lo · グリッドリビール)

Pure HTML + CSS + vanilla JS, **zero dependencies**. グリッド線が逐次描画され、コンテンツが面のなかに落ちてくるヒーロー演出。Stripe / Linear 風の静かな立ち上がり。

## When to use / 使いどころ
- **EN:** a *loading / hero* effect with a *geometric / pattern* feel.
- **JP:** 幾何学・パターン × ローディング／ヒーロー。推奨配置: ファーストビュー、セクションの切り替わり

## Bundled assets / 同梱アセット
This skill folder is the reference implementation — copy from these files:
- `index.html` — full working demo (open to preview)
- `style.css` — component styles
- `script.js` — the self-contained logic
- `README.md` — full human-facing doc (JP): mechanism, accessibility, constraints

## How to apply / 組み込み手順
Copy the component CSS block from `style.css` and the script from `script.js` (no build step), then follow the markup/parameters below.

### 1. 3 ファイルをコピー

```
your-project/
├── index.html
├── grid-reveal.css     # style.css の COMPONENT の印の中だけを写す
└── grid-reveal.js      # script.js をそのまま写す
```

### 2. マークアップ

```html
<!-- <head> の中。blocking="render" は、中身が一瞬見えてから消えるのを防ぐ -->
<link rel="stylesheet" href="./grid-reveal.css">
<script src="./grid-reveal.js" defer blocking="render"></script>

<!-- 置きたい所 -->
<section class="grid-reveal" data-grid-reveal>
  <div class="gr-grid" aria-hidden="true"></div>
  <div class="gr-content">
    <span class="gr-kicker" data-reveal="1">YOUR KICKER</span>
    <h1 class="gr-title">
      <span data-reveal="2">First line</span><br>
      <span data-reveal="3"><span class="accent">Second line</span></span>
    </h1>
    <p class="gr-lead" data-reveal="4">Description text...</p>
    <!-- 描き直すボタン（無くてもよい） -->
    <button class="gr-replay" type="button" data-reveal="5" data-replay><span class="dot"></span>REPLAY</button>
  </div>
</section>
```

### 3. data-reveal の使い方

`data-reveal="N"` の数値がリビール順。`N=1` が最初、数が大きいほど遅れて出現する（90ms 刻みのスタガー）。付けていない要素は最初から見える。
`data-replay` を付けたボタンは、押すたびに描き直す（押したボタン自身は消えない）。

## Customize / カスタマイズ
### カスタマイズ可能な CSS 変数
| 変数 | 役割 | デフォルト |
|---|---|---|
| `--gr-cell` | マス目の 1 辺サイズ | `72px` |
| `--gr-line` | グリッド線の色 | `rgba(10,10,10,.12)` |
| `--gr-line-strong` | 強調線（5 マス毎）の色 | `rgba(10,10,10,.30)` |
| `--gr-line-near` | カーソルや指が触れたマスを囲む線の色 | `rgba(10,10,10,.60)` |
| `--gr-draw` | 1 本を描く時間 | `700ms` |
| `--gr-stagger` | 線と線の間隔 | `40ms` |
| `--gr-content-delay` | 線描画完了 → コンテンツ開始までの間 | `200ms` |
| `--gr-reveal` | 1 コンテンツのフェード時間 | `800ms` |
| `--gr-bg` / `--gr-ink` / `--gr-muted` / `--gr-hi` | 地 / 文字 / 淡い文字 / 差し色 | 頁の `--bg` / `--ink` / `--muted` / `--hi`。無ければ `#f4f3ee` / `#0a0a0a` / `#6a6a6a` / `#ff2d55` |

### よくある調整例

```css
/* 速いバージョン（PV 重視） */
.grid-reveal{
  --gr-draw:400ms;
  --gr-stagger:18ms;
  --gr-content-delay:0ms;
}

/* マス目を細かく（線が増えるぶん、間隔を詰める） */
.grid-reveal{ --gr-cell:32px; --gr-stagger:18ms; }

/* ダークモード */
.grid-reveal{
  --gr-bg:#0a0a0a;
  --gr-ink:#f4f3ee;
  --gr-muted:#a8a69e;
  --gr-line:rgba(255,255,255,.08);
  --gr-line-strong:rgba(255,255,255,.22);
  --gr-line-near:rgba(255,255,255,.60);
}
```

## 流用するときの決まり / Rules when reusing
- **使う所 / Use for:** ファーストビューか章の頭に、1 画面に 1 つ。中身が現れ始めるまで既定の値で約 1.4 秒（幅 360px）〜約 1.9 秒（幅 1280px）かかるので、すぐ読ませたい記事・管理画面・何度も開く画面には使わない。
- **長さ / Limits:** 短い見出し＋説明 1〜2 文＋ボタン 1 つまで。見出しは英字で 1 行 14 字（日本語は 7 字）× 3 行、`data-reveal` は 6 つまで。長い強調行は折れてよい（赤い帯は行ごとに文字のある所だけに付く）。
- **指 / Touch:** カーソルや指が触れているマスの線だけが濃くなり、離すと戻る。縦の流しと拡大は止めないので、`touch-action:pan-y pinch-zoom` を消さない。
- **動きを減らす設定 / Reduced motion:** 自動では再生せず、線も中身も最初から全部見せる。REPLAY を押したときだけ、位置を動かさずに順に浮かび上がる。
- **軽さ / Performance:** 動かすのは `scale`・`translate`・`opacity` だけで、毎コマ動く JS は無い。画面に入ったら 1 回だけ再生し、画面の外では止まる。繰り返しにしない。
- **やってはいけないこと / Don't:** 中身を CSS で最初から隠さない（隠すのは `script.js` が `is-playing` を付けている間だけ。JS が動かなくても読める）。線は飾りなので意味を持たせず、`aria-hidden="true"` を外さない。

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
