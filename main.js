(() => {
  "use strict";

  const config = window.STICKER_CONFIG;
  const imageElement = document.querySelector("#sticker-image");
  const resultNameElement = document.querySelector("#result-name");
  const statusElement = document.querySelector("#result-status");
  const saveStatusElement = document.querySelector("#save-status");
  const stage = document.querySelector("#opening-stage");
  const cutTrack = document.querySelector("#cut-track");
  const cutProgress = document.querySelector("#cut-progress");
  const skipButton = document.querySelector("#skip-button");
  const burst = document.querySelector("#spark-burst");
  const stars = document.querySelector("#sky-stars");
  const secretBanner = document.querySelector("#secret-banner");
  const saveButton = document.querySelector("#save-image");

  if (!config || !Array.isArray(config.stickers) || config.stickers.length === 0) {
    statusElement.textContent = "ステッカーの設定を読み込めませんでした。";
    return;
  }

  const url = new URL(window.location.href);
  const resetRequested = url.searchParams.get("reset") === "1";
  const forcedId = url.searchParams.get("force");

  if (resetRequested) {
    try {
      localStorage.removeItem(config.storageKey);
    } catch (_error) {
      // localStorage が利用できない環境でも、このページ内の結果表示は続けます。
    }
    url.searchParams.delete("reset");
    window.history.replaceState({}, "", url);
  }

  function chooseRandomSticker() {
    const eligible = config.stickers.filter((sticker) => sticker.probability > 0);
    const totalWeight = eligible.reduce((sum, sticker) => sum + sticker.probability, 0);
    if (totalWeight <= 0) return config.stickers[0];

    let roll = Math.random() * totalWeight;
    for (const sticker of eligible) {
      roll -= sticker.probability;
      if (roll < 0) return sticker;
    }
    return eligible[eligible.length - 1];
  }

  const findSticker = (id) => config.stickers.find((sticker) => sticker.id === id);
  let result = forcedId ? findSticker(forcedId) : null;
  if (!result && !resetRequested) {
    try {
      const savedId = localStorage.getItem(config.storageKey);
      result = savedId ? findSticker(savedId) : null;
    } catch (_error) {
      // 保存領域にアクセスできない場合は、新しく抽選します。
    }
  }
  if (!result) result = chooseRandomSticker();

  try {
    localStorage.setItem(config.storageKey, result.id);
  } catch (_error) {
    // 保存領域にアクセスできない場合も、選ばれた結果は表示します。
  }

  imageElement.src = result.image;
  imageElement.alt = result.name;
  resultNameElement.textContent = result.name;

  const imageBlobPromise = typeof fetch === "function"
    ? fetch(result.image).then((response) => response.ok ? response.blob() : null).catch(() => null)
    : Promise.resolve(null);

  const timing = config.timing || {};
  const cutFlightMs = Number(timing.cutFlightMs) || 750;
  const revealMs = Number(timing.revealMs) || 2800;
  const finishHoldMs = Number(timing.finishHoldMs) || 650;
  const secretDarkMs = Number(timing.secretDarkMs) || 400;
  const secretStarsMs = Number(timing.secretStarsMs) || 1100;
  const secretBannerMs = Number(timing.secretBannerMs) || 700;
  const secretConfettiMs = Number(timing.secretConfettiMs) || 2300;
  stage.style.setProperty("--cut-flight-duration", `${cutFlightMs}ms`);
  stage.style.setProperty("--reveal-duration", `${revealMs}ms`);
  stage.style.setProperty("--finish-hold-duration", `${finishHoldMs}ms`);

  let visitCount = 1;
  try {
    const visitKey = `${config.storageKey}:visits`;
    visitCount = Math.max(0, Number(localStorage.getItem(visitKey)) || 0) + 1;
    localStorage.setItem(visitKey, String(visitCount));
  } catch (_error) {
    // 訪問回数を保存できない場合はスキップボタンを表示しません。
  }
  if (visitCount > 1) skipButton.hidden = false;

  for (let index = 0; index < 22; index += 1) {
    const star = document.createElement("span");
    star.className = "sky-star";
    star.textContent = index % 4 === 0 ? "✦" : "★";
    star.style.left = `${4 + Math.random() * 92}%`;
    star.style.top = `${4 + Math.random() * 92}%`;
    star.style.setProperty("--twinkle-duration", `${2.2 + Math.random() * 3.4}s`);
    star.style.setProperty("--twinkle-delay", `${Math.random() * -5}s`);
    star.style.setProperty("--return-delay", `${(index % 8) * 55}ms`);
    stars.append(star);
  }

  function spawnTrailStar(clientX, clientY) {
    const bounds = stage.getBoundingClientRect();
    const star = document.createElement("span");
    star.className = "trail-star";
    star.textContent = Math.random() > 0.35 ? "✦" : "★";
    star.style.left = `${clientX - bounds.left}px`;
    star.style.top = `${clientY - bounds.top}px`;
    stage.append(star);
    window.setTimeout(() => star.remove(), 900);
  }

  function burstStars() {
    burst.replaceChildren();
    for (let index = 0; index < 18; index += 1) {
      const star = document.createElement("span");
      const angle = (Math.PI * 2 * index) / 18;
      const distance = 90 + Math.random() * 115;
      star.className = "burst-star";
      star.textContent = index % 3 === 0 ? "★" : "✦";
      star.style.setProperty("--burst-x", `${Math.cos(angle) * distance}px`);
      star.style.setProperty("--burst-y", `${Math.sin(angle) * distance}px`);
      star.style.setProperty("--burst-delay", `${Math.random() * 160}ms`);
      burst.append(star);
    }
    burst.classList.remove("is-active");
    void burst.offsetWidth;
    burst.classList.add("is-active");
  }

  function fallingSecretStars() {
    burst.replaceChildren();
    burst.classList.remove("is-active");
    burst.classList.add("is-falling");
    for (let index = 0; index < 32; index += 1) {
      const star = document.createElement("span");
      star.className = "confetti-star";
      star.textContent = index % 4 === 0 ? "★" : "✦";
      star.style.setProperty("--fall-left", `${Math.random() * 100}%`);
      star.style.setProperty("--fall-drift", `${Math.round((Math.random() - 0.5) * 90)}px`);
      star.style.setProperty("--fall-duration", `${Math.round(secretConfettiMs * (0.75 + Math.random() * 0.25))}ms`);
      star.style.setProperty("--fall-delay", `${Math.random() * 450}ms`);
      burst.append(star);
    }
  }

  let cutComplete = false;
  let finished = false;
  let isDragging = false;
  let activePointerId = null;
  let progress = 0;
  let motionStarted = false;

  function finishOpening(skipped = false) {
    if (finished) return;
    finished = true;
    cutComplete = true;
    isDragging = false;
    stage.classList.remove("is-cutting");
    stage.classList.add("is-finished");
    if (skipped) stage.classList.add("is-skipped");
    cutTrack.setAttribute("aria-disabled", "true");
    statusElement.textContent = "なかまをみつけた！";
    skipButton.hidden = true;
  }

  function startReveal() {
    if (finished) return;
    stage.classList.add("is-revealing");
    statusElement.textContent = "袋の中から光があふれてきた！";
    if (!result.secret) burstStars();
    window.setTimeout(finishOpening, revealMs + finishHoldMs);
  }

  function startSecretSequence() {
    stage.classList.add("is-secret-blackout");
    statusElement.textContent = "";
    window.setTimeout(() => {
      if (finished) return;
      stage.classList.remove("is-secret-blackout");
      stage.classList.add("is-secret-return");
      statusElement.textContent = "消えた星が夜空に戻ってきた！";
      fallingSecretStars();
      window.setTimeout(() => {
        if (finished) return;
        stage.classList.remove("is-secret-return");
        stage.classList.add("is-secret-revealing");
        secretBanner.setAttribute("aria-hidden", "false");
        statusElement.textContent = "SECRET！";
        window.setTimeout(startReveal, secretBannerMs);
      }, secretStarsMs);
    }, secretDarkMs);
  }

  function completeCut() {
    if (cutComplete) return;
    cutComplete = true;
    isDragging = false;
    stage.classList.remove("is-cutting");
    stage.classList.add("is-cut-complete");
    cutTrack.setAttribute("aria-disabled", "true");
    skipButton.hidden = true;
    statusElement.textContent = "袋が開いた！";
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(24);
    }
    if (result.secret) stage.classList.add("is-secret-cutting");
    window.setTimeout(result.secret ? startSecretSequence : startReveal, cutFlightMs);
  }

  function resetCut() {
    if (cutComplete) return;
    isDragging = false;
    stage.classList.remove("is-cutting");
    stage.classList.remove("is-secret-cutting");
    stage.classList.add("is-resetting");
    progress = 0;
    cutTrack.style.setProperty("--cut-progress", "0%");
    cutProgress.style.width = "0%";
    window.setTimeout(() => stage.classList.remove("is-resetting"), 240);
  }

  function updateProgress(clientX, clientY) {
    const bounds = cutTrack.getBoundingClientRect();
    progress = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    cutTrack.style.setProperty("--cut-progress", `${progress * 100}%`);
    cutProgress.style.width = `${progress * 100}%`;
    if (result.secret && progress >= 0.38) stage.classList.add("is-secret-cutting");
    else stage.classList.remove("is-secret-cutting");
    spawnTrailStar(clientX, clientY);
  }

  async function enableTilt() {
    if (motionStarted) return;
    motionStarted = true;
    try {
      if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== "granted") throw new Error("orientation permission denied");
      }
      if (typeof DeviceOrientationEvent !== "undefined") {
        window.addEventListener("deviceorientation", (event) => {
          if (event.gamma == null || event.beta == null) return;
          const x = Math.max(-12, Math.min(12, event.gamma * 0.35));
          const y = Math.max(-12, Math.min(12, (event.beta - 35) * 0.25));
          stage.style.setProperty("--tilt-x", `${x}deg`);
          stage.style.setProperty("--tilt-y", `${-y}deg`);
          stage.style.setProperty("--shine-position", `${50 + x * 2}% ${50 + y * 2}%`);
        });
      }
    } catch (_error) {
      stage.classList.add("motion-fallback");
    }
  }

  cutTrack.addEventListener("pointerdown", (event) => {
    if (cutComplete || event.button > 0) return;
    const bounds = cutTrack.getBoundingClientRect();
    const start = (event.clientX - bounds.left) / bounds.width;
    if (start > 0.22) return;
    event.preventDefault();
    isDragging = true;
    activePointerId = event.pointerId;
    cutTrack.setPointerCapture(event.pointerId);
    stage.classList.add("is-cutting");
    void enableTilt();
    updateProgress(event.clientX, event.clientY);
  });

  cutTrack.addEventListener("pointermove", (event) => {
    if (!isDragging || event.pointerId !== activePointerId) return;
    updateProgress(event.clientX, event.clientY);
  });

  cutTrack.addEventListener("pointerup", (event) => {
    if (!isDragging || event.pointerId !== activePointerId) return;
    const bounds = cutTrack.getBoundingClientRect();
    updateProgress(event.clientX, event.clientY);
    if ((event.clientX - bounds.left) / bounds.width >= 0.94) {
      completeCut();
    } else {
      resetCut();
    }
    activePointerId = null;
  });

  cutTrack.addEventListener("pointercancel", resetCut);
  cutTrack.addEventListener("lostpointercapture", () => {
    if (isDragging) resetCut();
  });
  cutTrack.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && !cutComplete) {
      event.preventDefault();
      completeCut();
    }
  });
  skipButton.addEventListener("click", () => finishOpening(true));

  function supportsFileSharing() {
    if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function" || typeof File === "undefined") {
      return false;
    }
    try {
      const sampleFile = new File([""], "sticker.png", { type: "image/png" });
      return navigator.canShare({ files: [sampleFile] });
    } catch (_error) {
      return false;
    }
  }

  function openImageForLongPress() {
    window.open(result.image, "_blank", "noopener");
    saveStatusElement.textContent = "画像を開きました。画像を長押しして保存してください。";
  }

  saveButton.addEventListener("click", async () => {
    if (!supportsFileSharing()) {
      openImageForLongPress();
      return;
    }

    saveButton.disabled = true;
    saveStatusElement.textContent = "画像を準備しています…";
    try {
      const imageBlob = await imageBlobPromise;
      if (!imageBlob) {
        saveStatusElement.textContent = "画像を読み込めませんでした。ページを再読み込みしてお試しください。";
        return;
      }

      const filename = result.image.split("/").pop() || "sticker.png";
      const imageFile = new File([imageBlob], filename, { type: "image/png" });
      if (!navigator.canShare({ files: [imageFile] })) {
        openImageForLongPress();
        return;
      }

      await navigator.share({ files: [imageFile], title: result.name, text: result.name });
      saveStatusElement.textContent = "共有シートを閉じました。保存先を選んでください。";
    } catch (error) {
      if (error && error.name === "AbortError") return;
      saveStatusElement.textContent = "共有を開始できませんでした。もう一度お試しください。";
    } finally {
      saveButton.disabled = false;
    }
  });

  const stickerShell = document.querySelector(".revealed-sticker__shell");
  stickerShell.addEventListener("pointermove", (event) => {
    if (!stage.classList.contains("is-revealing") && !stage.classList.contains("is-finished")) return;
    const bounds = stickerShell.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    stickerShell.style.setProperty("--tilt-x", `${(x - 0.5) * 14}deg`);
    stickerShell.style.setProperty("--tilt-y", `${(0.5 - y) * 14}deg`);
    stickerShell.style.setProperty("--shine-position", `${x * 100}% ${y * 100}%`);
  });
  stickerShell.addEventListener("pointerleave", () => {
    stickerShell.style.setProperty("--tilt-x", "0deg");
    stickerShell.style.setProperty("--tilt-y", "0deg");
  });
})();
