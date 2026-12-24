# A·Lo · グリッドリビール

> グリッド線が逐次描画され、コンテンツが面のなかに落ちてくるヒーロー演出。Stripe / Linear 風の静かな立ち上がり。

**Live demo**: https://torifo.github.io/animation-grid-reveal/

![動きの見本](./preview.gif)

## 概要

| 項目 | 内容 |
|---|---|
| ジャンル | A · 幾何学・パターン |
| 用途 | ① ローディング / ヒーロー |
| 主な参考 | Stripe, Linear |
| 依存 | なし（Pure HTML + CSS + Vanilla JS） |
| 推奨配置 | ファーストビュー、セクションの切り替わり |


## スキルとして導入 / Install as a skill

このリポジトリは Claude Code / Codex CLI 共通の **`SKILL.md`**（オープン標準）を同梱しており、AI エージェントのスキルとして使えます。リポジトリ自体をスキルディレクトリへリンクするだけです。

This repo ships a cross-agent **`SKILL.md`** (open standard) usable by both Claude Code and Codex CLI. Just link the repo into the agent's skills directory.

```bash
# Claude Code
ln -s "$(pwd)" ~/.claude/skills/anim-grid-reveal
# Codex CLI
ln -s "$(pwd)" ~/.codex/skills/anim-grid-reveal
```

エージェントを再起動すると `description` に基づき自動でマッチします（スキル名: `anim-grid-reveal`）。
Restart the agent; it is matched automatically by the skill's `description` (skill name: `anim-grid-reveal`).

## 仕組み

1. JS が `.grid-reveal` の実寸を測り、`--gr-cell` 間隔で線（幅 1px の `<i>`）を並べる（水平線は上端から、垂直線は左右の余りが同じになる所から）
2. 水平線（上 → 下）→ 垂直線（左 → 右）の順に `--i` インデックスを振り、CSS の `scale` アニメーションで一本ずつ描画
3. JS は線の本数を `--gr-lines` に入れるだけ。コンテンツが現れ始める時刻 = `(線本数 × --gr-stagger + --gr-draw + --gr-content-delay)` は CSS が計算する
4. CSS が `data-reveal="N"` のついたコンテンツ要素をその時刻から順番に、少し上から落としながらフェードイン
5. 画面に入ったときに 1 回だけ再生。画面の外にある間は一時停止し、戻ると続きから動く
6. カーソルや指が触れているマスを囲む線を `--gr-line-near` の色にし、離れるとゆっくり戻す

## 組み込み手順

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

## カスタマイズ可能な CSS 変数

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

## アクセシビリティ

- `prefers-reduced-motion: reduce` のときは自動で再生せず、線も中身も最初から全部見せる。REPLAY を押したときだけ、位置を動かさずに順に浮かび上がる
- 隠すのは JS が `is-playing` を付けている間だけ。JS が動かないとき・印刷では、最初から全部読める
- REPLAY は `<button>`。Tab で届き、Enter と Space で描き直せる。再生の途中でも、キーで選んだ要素はすぐ見える
- グリッド線は飾りなので `aria-hidden="true"`

## 制約 / 既知の挙動

- 大きさが変わったとき（画面の向き・書体の到着・文字の差し替え）は、引き直さずに線の位置と本数だけを合わせる
- 線が多いほど中身が遅れる。既定の値では幅 360px で約 1.4 秒、幅 1280px で約 1.9 秒
- `--gr-cell` は `px` のほか `rem` や `clamp()` でも書ける（16px 未満は 16px として扱う）
- 時間の変数は `0ms` のように単位を付けて書く（`0` だけだと動かない）

## ライセンス

[MIT](LICENSE) © 2026 torifo

ANIMATION DESIGN STUDY の一部として公開（コピペ自由）。
