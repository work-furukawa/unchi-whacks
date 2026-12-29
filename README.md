# うんち叩き

飛び出してくるうんちを、引っ込む前に叩くゲームです。1回30秒で遊べます。

**▶ 遊ぶ: https://work-furukawa.github.io/unchi-whacks/**

| <img src="assets/icon-pc.svg" width="72" alt=""> | <img src="assets/icon-phone.svg" width="72" alt=""> |
|:---:|:---:|
| PC | スマホ |

PCでもスマホでも、ブラウザだけで遊べます。インストールは不要です。

## 遊び方

- 難易度(easy / normal / hard / super / hell)を選ぶと、カウントダウンのあとに始まります
- うんちを叩くと1点、たまに出る特殊なうんちは5点です
- 難しいほど、うんちは早く出て早く引っ込みます
- ラスト5秒は、背景の点滅と警告音でお知らせします
- タイトルの「設定」で、背景・うんちの種類・特殊なうんちを変えられます
- 自己ベストは難易度ごとに、遊んでいるブラウザに保存されます

## 開発

ビルドは不要です。外部ライブラリも使っていません。

```sh
python3 -m http.server   # http://localhost:8000 で開く
npm test                 # テスト(Node.jsが必要)
```

速度、穴の数、出現率などの数値は `js/config.js` で調整できます。

同梱フォント Mochiy Pop One のライセンスは SIL Open Font License です(`assets/mochiy-pop-one-OFL.txt`)。画面で使う文字だけを抜き出しているため、新しい漢字を足すとその字は端末のフォントで表示されます。
