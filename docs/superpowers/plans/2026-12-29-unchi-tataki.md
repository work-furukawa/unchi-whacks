# うんち叩き Implementation Plan

**Goal:** 30秒のうんち叩きゲームを、静的ファイルだけで動く形で作る。
**Architecture:** ルールは DOM に依存しない `engine.js` に置き、`main.js` がイベントを受けて絵と音に反映する。通常の `<script>` で読み、各ファイルは `globalThis.UT` に公開する（index.html を直接開いても動くように）。
**Tech Stack:** HTML / CSS / JavaScript、SVG、Web Audio、`node --test`（依存パッケージなし）
**Spec:** docs/superpowers/specs/2026-12-29-unchi-tataki-design.md

## Global Constraints
- プレイ時間 30s、通常1点、特殊5点、特殊の出現率 0.03、特殊の表示時間は 0.6 倍
- 穴 5/5/6/7/8、表示時間 1500/1150/900/700/550 ms
- 外部への通信なし。push・公開はしない

## Review Focus
- 同じうんちの連打・二本指同時タップ → 得点は1回だけ
- 長い停止のあとの大きな dt → 時間切れを正しく処理し、30秒を超えて得点できない
- localStorage が使えない／壊れている → 初期値で遊べる
- プレイ中にタブを離れる → 一時停止し、時間が進まない
- 小さい画面・横向き → 全部の穴が画面内に収まる

## Tasks
### Task 1: ルールと保存
Files: `js/config.js`, `js/engine.js`, `js/storage.js`, `tests/*.test.js`
- `UT.createGame({difficulty, random}) -> {tick(ms): Event[], hit(i): Event|null, state}`
- Event: `{type:'spawn'|'hide'|'hit'|'end', hole?, kind?, points?}`
- `UT.createStorage(backend) -> {data, recordScore(difficulty, score): boolean, setSetting(key, value)}`
- [x] テスト → 失敗確認 → 実装 → 成功 → コミット
### Task 2: 絵・音・画面
Files: `index.html`, `css/style.css`, `js/art.js`, `js/audio.js`, `js/main.js`, `assets/`
- `UT.art.hole(bg, special)`, `UT.art.poop(kind)`, `UT.audio.{unlock,play,startBgm,stopBgm,setMuted,suspend,resume}`
- [x] 実装 → 実ブラウザで確認（全難易度・全背景・全特殊、スマホ縦横、一時停止、保存）→ コミット
