// ゲームバランスの調整はこのファイルだけで完結する。
globalThis.UT = globalThis.UT || {};

UT.config = {
  playTimeMs: 30000,
  countdownStepMs: 800,
  alarmMs: 5000, // 終了前の警報（背景の点滅・警告音・BGMの加速）が続く時間
  alarmTempo: 1.35, // 警報中のBGMの速さ（通常比）
  points: { normal: 1, special: 5 },
  specialChance: 0.03, // 特殊なうんちが出る確率
  // 1プレイに最低1回は特殊を出す。この範囲（経過割合）から選んだ時刻までに出ていなければ、次を特殊にする
  specialGuarantee: { from: 0.2, to: 0.85 },
  specialStayRatio: 0.6, // 特殊なうんちの表示時間（通常比）
  holeCooldownMs: 250, // 引っ込んだ穴から次が出るまでの最短時間

  // holes: 穴の数 / stayMs: 出ている時間 / spawnMs: 出現間隔の平均 / maxUp: 同時に出る最大数
  difficulties: {
    easy: { holes: 5, stayMs: 1500, spawnMs: 900, maxUp: 2 },
    normal: { holes: 5, stayMs: 1150, spawnMs: 720, maxUp: 2 },
    hard: { holes: 6, stayMs: 900, spawnMs: 560, maxUp: 3 },
    super: { holes: 7, stayMs: 700, spawnMs: 430, maxUp: 3 },
    hell: { holes: 8, stayMs: 550, spawnMs: 330, maxUp: 4 },
  },

  backgrounds: { ground: '地面', cardboard: 'ダンボール', toilet: 'トイレ', garbage: 'ゴミ捨て場' },
  costumes: { classic: 'ふつう', beggar: 'ボロボロ', clown: 'ピエロ', king: '王様' },
  specials: { gold: '金色', silver: '銀色', rainbow: '虹色', white: '真っ白' },
};
