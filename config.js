// ステッカー名・画像・排出確率はここで変更できます。
// probability は重みとして扱い、合計が100でなくても抽選できます。
window.STICKER_CONFIG = {
  storageKey: "tsukubaChristmasStickerResult",
  timing: {
    cutFlightMs: 850,
    revealMs: 3500,
    finishHoldMs: 650,
    secretDarkMs: 400,
    secretStarsMs: 1100,
    secretBannerMs: 700,
    secretConfettiMs: 2300,
  },
  stickers: [
    {
      id: "01",
      name: "きんいろのこぐま",
      image: "images/スタンプ-03.png",
      probability: 30,
      secret: false,
    },
    {
      id: "02",
      name: "ももいろのこぐま",
      image: "images/スタンプ-04.png",
      probability: 30,
      secret: false,
    },
    {
      id: "03",
      name: "そらいろのこぐま",
      image: "images/スタンプ-05.png",
      probability: 30,
      secret: false,
    },
    {
      id: "secret",
      name: "ほしいろのこぐま",
      image: "images/スタンプ-シークレット.png",
      probability: 10,
      secret: true,
    },
  ],
};
