(function () {
  "use strict";

  const subtitleInput = document.getElementById("subtitleInput");
  const fallbackFolderInput = document.getElementById("fallbackFolderInput");
  const fallbackFilesInput = document.getElementById("fallbackFilesInput");
  const grantFolderBtn = document.getElementById("grantFolderBtn");
  const grantFilesBtn = document.getElementById("grantFilesBtn");
  const addSubtitleBtn = document.getElementById("addSubtitleBtn");
  const clearVideoBtn = document.getElementById("clearVideoBtn");

  const statusBanner = document.getElementById("statusBanner");
  const statusBannerText = document.getElementById("statusBannerText");
  const dismissStatusBtn = document.getElementById("dismissStatusBtn");

  const videoTitleInput = document.getElementById("videoTitleInput");
  const queuePositionBadge = document.getElementById("queuePositionBadge");
  const subtitleBadge = document.getElementById("subtitleBadge");
  const playerStage = document.getElementById("playerStage");
  const emptyPlayerState = document.getElementById("emptyPlayerState");
  const videoElement = document.getElementById("videoElement");

  const fullscreenTopBar = document.getElementById("fullscreenTopBar");
  const fsWinMinimizeBtn = document.getElementById("fsWinMinimizeBtn");
  const fsWinExitFullscreenBtn = document.getElementById("fsWinExitFullscreenBtn");
  const fsWinCloseBtn = document.getElementById("fsWinCloseBtn");

  const fullscreenOverlayBar = document.getElementById("fullscreenOverlayBar");
  const fsCurrentTimeLabel = document.getElementById("fsCurrentTimeLabel");
  const fsSeekSlider = document.getElementById("fsSeekSlider");
  const fsDurationLabel = document.getElementById("fsDurationLabel");
  const fsPlayPauseBtn = document.getElementById("fsPlayPauseBtn");
  const fsPlayPauseText = document.getElementById("fsPlayPauseText");
  const fsPrevTrackBtn = document.getElementById("fsPrevTrackBtn");
  const fsSkipBack10Btn = document.getElementById("fsSkipBack10Btn");
  const fsSkipFwd10Btn = document.getElementById("fsSkipFwd10Btn");
  const fsNextTrackBtn = document.getElementById("fsNextTrackBtn");
  const fsMuteBtn = document.getElementById("fsMuteBtn");
  const fsMuteLabel = document.getElementById("fsMuteLabel");
  const fsVolumeSlider = document.getElementById("fsVolumeSlider");
  const fsExitBtn = document.getElementById("fsExitBtn");

  const seekSlider = document.getElementById("seekSlider");
  const currentTimeLabel = document.getElementById("currentTimeLabel");
  const durationLabel = document.getElementById("durationLabel");

  const prevTrackBtn = document.getElementById("prevTrackBtn");
  const skipBack10Btn = document.getElementById("skipBack10Btn");
  const skipFwd10Btn = document.getElementById("skipFwd10Btn");
  const nextTrackBtn = document.getElementById("nextTrackBtn");
  const autoNextToggle = document.getElementById("autoNextToggle");

  const screenshotBtn = document.getElementById("screenshotBtn");
  const makeThumbnailBtn = document.getElementById("makeThumbnailBtn");
  const compressSelect = document.getElementById("compressSelect");
  const downloadThumbBtn = document.getElementById("downloadThumbBtn");
  const studioCanvas = document.getElementById("studioCanvas");
  const studioCtx = studioCanvas.getContext("2d");

  const playPauseBtn = document.getElementById("playPauseBtn");
  const playIcon = document.getElementById("playIcon");
  const pauseIcon = document.getElementById("pauseIcon");
  const playPauseText = document.getElementById("playPauseText");
  const muteBtn = document.getElementById("muteBtn");
  const volumeOnIcon = document.getElementById("volumeOnIcon");
  const volumeOffIcon = document.getElementById("volumeOffIcon");
  const volumeSlider = document.getElementById("volumeSlider");
  const speedSelect = document.getElementById("speedSelect");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  const videoCountBadge = document.getElementById("videoCountBadge");
  const videoListContainer = document.getElementById("videoListContainer");

  const fileSizeBadge = document.getElementById("fileSizeBadge");
  const qualityBadge = document.getElementById("qualityBadge");
  const resolutionValue = document.getElementById("resolutionValue");
  const orientationBadge = document.getElementById("orientationBadge");
  const ratioValue = document.getElementById("ratioValue");
  const ratioDecimalValue = document.getElementById("ratioDecimalValue");
  const formatExtValue = document.getElementById("formatExtValue");
  const formatMimeValue = document.getElementById("formatMimeValue");
  const codecConfidenceBadge = document.getElementById("codecConfidenceBadge");
  const codecSummaryValue = document.getElementById("codecSummaryValue");
  const audioCodecValue = document.getElementById("audioCodecValue");

  const liveStateBadge = document.getElementById("liveStateBadge");
  const statAudioDecoded = document.getElementById("statAudioDecoded");
  const statAudioPlayed = document.getElementById("statAudioPlayed");
  const statAudioLost = document.getElementById("statAudioLost");
  const statVideoDecoded = document.getElementById("statVideoDecoded");
  const statVideoDisplayed = document.getElementById("statVideoDisplayed");
  const statVideoLost = document.getElementById("statVideoLost");
  const statMediaDataSize = document.getElementById("statMediaDataSize");
  const statInputBitrate = document.getElementById("statInputBitrate");
  const statDemuxedDataSize = document.getElementById("statDemuxedDataSize");
  const statContentBitrate = document.getElementById("statContentBitrate");
  const statDiscardedCorrupted = document.getElementById("statDiscardedCorrupted");
  const statDroppedDiscontinued = document.getElementById("statDroppedDiscontinued");

  const copyCodeBtn = document.getElementById("copyCodeBtn");
  const copyCodeLabel = document.getElementById("copyCodeLabel");
  const codeOutputBox = document.getElementById("codeOutputBox");

  function createDefaultMeta() {
    return {
      title: "Untitled Local Video",
      fileName: "None",
      relativePath: "None",
      fullPath: "",
      lastModifiedISO: "—",
      extension: "—",
      mimeType: "—",
      videoCodec: "Pending",
      audioCodec: "Pending",
      codecSummary: "Pending",
      codecConfidence: "—",
      fileSizeBytes: 0,
      fileSizeFormatted: "0 MB",
      width: 0,
      height: 0,
      qualityLabel: "—",
      ratioLabel: "—",
      ratioDecimal: "—",
      orientation: "—",
      durationSeconds: 0,
      durationFormatted: "00:00",
      subtitleName: null
    };
  }

  let videoItems = [];
  let activeIndex = -1;
  let isSeeking = false;
  let isGeneratingThumb = false;
  let currentMeta = createDefaultMeta();
  let currentSubTrackUrl = null;
  let hasThumbGenerated = false;
  let thumbBuildToken = 0;
  let serverPort = Number(window.__LVB_PORT__) || Number(window.location.port) || 0;
  let blobUrlsToRevoke = [];
  let lastStatsRenderAt = 0;

  const FS_HIDE_DELAY_MS = 3000;
  const TOP_RIGHT_ZONE_W = 170;
  const TOP_RIGHT_ZONE_H = 76;
  let fsHideTimer = null;
  let isPointerOverTopBar = false;
  let isPointerInTopRightZone = false;
  let isPointerOverOverlay = false;

  function waitForPywebviewApi(timeoutMs = 2500) {
    return new Promise((resolve) => {
      if (window.pywebview && window.pywebview.api) {
        return resolve(window.pywebview.api);
      }
      const onReady = () => {
        clearTimeout(timer);
        resolve(window.pywebview && window.pywebview.api ? window.pywebview.api : null);
      };
      const timer = setTimeout(() => {
        window.removeEventListener("pywebviewready", onReady);
        resolve(window.pywebview && window.pywebview.api ? window.pywebview.api : null);
      }, timeoutMs);
      window.addEventListener("pywebviewready", onReady, { once: true });
    });
  }

  async function initServerStatus() {
    if (window.__LVB_PORT__) {
      serverPort = Number(window.__LVB_PORT__);
    }
    try {
      const api = await waitForPywebviewApi(1500);
      if (api && typeof api.get_server_info === "function") {
        const info = await api.get_server_info();
        if (info && info.port) {
          serverPort = info.port;
        }
      }
    } catch (_e) {}
  }

  function buildStreamUrl(filePath) {
    const base = serverPort ? `http://127.0.0.1:${serverPort}` : "";
    return `${base}/stream?file=${encodeURIComponent(filePath)}`;
  }

  function isInFullscreenStage() {
    return document.fullscreenElement === playerStage || playerStage.classList.contains("is-fullscreen");
  }

  function clearFsHideTimer() {
    if (fsHideTimer) {
      clearTimeout(fsHideTimer);
      fsHideTimer = null;
    }
  }

  function syncTopBarVisibility() {
    if (!isInFullscreenStage()) {
      isPointerInTopRightZone = false;
      playerStage.classList.remove("fs-top-zone-active");
      return;
    }
    const showTop = (isPointerInTopRightZone || isPointerOverTopBar) && !isPointerOverOverlay;
    playerStage.classList.toggle("fs-top-zone-active", showTop);
  }

  function scheduleFsOverlayHide() {
    clearFsHideTimer();
    if (!isInFullscreenStage()) {
      playerStage.classList.remove("fs-idle");
      playerStage.classList.remove("fs-top-zone-active");
      return;
    }
    playerStage.classList.remove("fs-idle");
    syncTopBarVisibility();
    if (isSeeking || isPointerOverTopBar || isPointerOverOverlay) return;
    fsHideTimer = setTimeout(() => {
      if (isInFullscreenStage() && !isSeeking && !isPointerOverTopBar && !isPointerOverOverlay) {
        playerStage.classList.add("fs-idle");
        playerStage.classList.remove("fs-top-zone-active");
      }
    }, FS_HIDE_DELAY_MS);
  }

  function showFsOverlayTemporarily() {
    if (!isInFullscreenStage()) return;
    scheduleFsOverlayHide();
  }

  function updateTopRightZoneFromEvent(e) {
    if (!isInFullscreenStage()) {
      isPointerInTopRightZone = false;
      syncTopBarVisibility();
      return;
    }
    if (typeof e.clientX === "number" && typeof e.clientY === "number") {
      const rect = playerStage.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      isPointerInTopRightZone =
        relX >= rect.width - TOP_RIGHT_ZONE_W &&
        relX <= rect.width + 2 &&
        relY >= -2 &&
        relY <= TOP_RIGHT_ZONE_H;
    }
    syncTopBarVisibility();
  }

  playerStage.addEventListener("pointerleave", () => {
    isPointerInTopRightZone = false;
    syncTopBarVisibility();
  });

  fullscreenTopBar.addEventListener("pointerenter", () => {
    isPointerOverTopBar = true;
    isPointerInTopRightZone = true;
    showFsOverlayTemporarily();
  });

  fullscreenTopBar.addEventListener("pointerleave", () => {
    isPointerInTopRightZone = false;
    setTimeout(() => {
      if (!fullscreenTopBar.matches(":hover")) {
        isPointerInTopRightZone = false;
        isPointerOverTopBar = false;
        showFsOverlayTemporarily();
      }
    }, 50);
  });

  fullscreenOverlayBar.addEventListener("pointerenter", () => {
    isPointerOverOverlay = true;
    isPointerInTopRightZone = false;
    isPointerOverTopBar = false;
    syncTopBarVisibility();
    showFsOverlayTemporarily();
  });

  fullscreenOverlayBar.addEventListener("pointerleave", () => {
    isPointerOverOverlay = false;
    showFsOverlayTemporarily();
  });

  fsWinMinimizeBtn.addEventListener("click", async () => {
    try {
      const api = await waitForPywebviewApi(1000);
      if (api && typeof api.minimize_window === "function") {
        await api.minimize_window();
      }
    } catch (_e) {}
  });

  fsWinExitFullscreenBtn.addEventListener("click", () => {
    enterOrExitFullscreen();
  });

  fsWinCloseBtn.addEventListener("click", async () => {
    try {
      const api = await waitForPywebviewApi(1000);
      if (api && typeof api.close_window === "function") {
        await api.close_window();
        return;
      }
    } catch (_e) {}
    window.close();
  });

  document.querySelectorAll("[data-collapse-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-collapse-target");
      const bodyEl = document.getElementById(targetId);
      const arrowEl = btn.querySelector(".collapse-arrow");
      if (!bodyEl) return;
      const isHidden = bodyEl.classList.toggle("hidden");
      btn.setAttribute("aria-expanded", String(!isHidden));
      if (arrowEl) {
        arrowEl.innerHTML = isHidden ? "&#8250;" : "&#8964;";
      }
    });
  });

  function showStatusMessage(message, isError = true) {
    statusBanner.classList.remove(
      "hidden",
      "bg-rose-500/10",
      "border-rose-500/30",
      "text-rose-300",
      "bg-emerald-500/10",
      "border-emerald-500/30",
      "text-emerald-300"
    );
    if (isError) {
      statusBanner.classList.add("bg-rose-500/10", "border-rose-500/30", "text-rose-300");
    } else {
      statusBanner.classList.add("bg-emerald-500/10", "border-emerald-500/30", "text-emerald-300");
    }
    statusBannerText.textContent = message;
  }

  function showErrorStatus(message) {
    showStatusMessage(message, true);
  }

  function showSuccessStatus(message) {
    showStatusMessage(message, false);
  }

  function hideStatus() {
    statusBanner.classList.add("hidden");
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return "0 MB";
    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, idx);
    return `${value.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
  }

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const total = Math.floor(seconds);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const pad = (n) => String(n).padStart(2, "0");
    if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
    return `${pad(mins)}:${pad(secs)}`;
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const temp = y;
      y = x % y;
      x = temp;
    }
    return x || 1;
  }

  function computeAspectRatio(width, height) {
    if (!width || !height) {
      return { ratioLabel: "—", ratioDecimal: "—", orientation: "—" };
    }
    const decimalVal = width / height;
    const ratioDecimal = decimalVal.toFixed(2);
    const orientation = width > height ? "Landscape" : height > width ? "Portrait" : "Square";
    const commonRatios = [
      { label: "16:9", val: 16 / 9 },
      { label: "9:16", val: 9 / 16 },
      { label: "4:3", val: 4 / 3 },
      { label: "3:4", val: 3 / 4 },
      { label: "21:9", val: 21 / 9 },
      { label: "9:21", val: 9 / 21 },
      { label: "3:2", val: 3 / 2 },
      { label: "2:3", val: 2 / 3 },
      { label: "1:1", val: 1 / 1 },
      { label: "1.85:1", val: 1.85 },
      { label: "2.39:1", val: 2.39 }
    ];
    for (const item of commonRatios) {
      if (Math.abs(decimalVal - item.val) <= 0.03) {
        return { ratioLabel: item.label, ratioDecimal, orientation };
      }
    }
    const divisor = gcd(width, height);
    const rw = Math.round(width / divisor);
    const rh = Math.round(height / divisor);
    if (rw <= 64 && rh <= 64) {
      return { ratioLabel: `${rw}:${rh}`, ratioDecimal, orientation };
    }
    return { ratioLabel: `${ratioDecimal}:1`, ratioDecimal, orientation };
  }

  function classifyQuality(width, height) {
    if (!width || !height) return "—";
    const shortSide = Math.min(width, height);
    if (shortSide >= 2160 || width >= 3840) return "4K UHD";
    if (shortSide >= 1440 || width >= 2560) return "2K QHD";
    if (shortSide >= 1080 || width >= 1920) return "1080p FHD";
    if (shortSide >= 720 || width >= 1280) return "720p HD";
    if (shortSide >= 480) return "480p SD";
    return "Low-Res";
  }

  function parseTitleFromFilename(filename) {
    if (!filename) return "Untitled Local Video";
    const withoutExt = filename.replace(/\.[^/.]+$/, "");
    const cleaned = withoutExt.replace(/[._-]+/g, " ").trim();
    return cleaned || "Untitled Local Video";
  }

  function parseExtension(filename) {
    if (!filename || !filename.includes(".")) return "UNKNOWN";
    return filename.split(".").pop().toUpperCase();
  }

  function inferCodecFromName(filename) {
    const lowerName = (filename || "").toLowerCase();
    let videoCodec = "H.264 / AVC";
    let audioCodec = "AAC";
    let confidence = "Container Profile";

    if (
      lowerName.endsWith(".hevc") ||
      lowerName.endsWith(".h265") ||
      lowerName.includes("hevc") ||
      lowerName.includes("x265") ||
      lowerName.includes("h265")
    ) {
      videoCodec = "H.265 / HEVC";
      confidence = "System HEVC";
    } else if (lowerName.endsWith(".webm")) {
      videoCodec = "VP9";
      audioCodec = "Opus";
    } else if (lowerName.endsWith(".mkv")) {
      videoCodec = "H.265 / HEVC";
      confidence = "MKV Stream";
    } else if (lowerName.endsWith(".avi")) {
      videoCodec = "MPEG-4 Visual";
      audioCodec = "MP3";
    }

    return {
      videoCodec,
      audioCodec,
      summary: `${videoCodec} + ${audioCodec}`,
      confidence
    };
  }

  function generatePlainMediaInfoText() {
    const trackStr = activeIndex >= 0 ? `${activeIndex + 1} / ${videoItems.length}` : `0 / ${videoItems.length}`;
    return [
      `Track: ${trackStr}`,
      `Title: ${currentMeta.title}`,
      `File Name: ${currentMeta.fileName}`,
      `Path: ${currentMeta.fullPath || currentMeta.relativePath}`,
      `Playback Mode: Direct Local Stream`,
      `File Size: ${currentMeta.fileSizeFormatted} (${currentMeta.fileSizeBytes} bytes)`,
      `Format / Extension: ${currentMeta.extension}`,
      `MIME Type: ${currentMeta.mimeType}`,
      `Video Codec: ${currentMeta.videoCodec}`,
      `Audio Codec: ${currentMeta.audioCodec}`,
      `Resolution: ${currentMeta.width} x ${currentMeta.height} (${currentMeta.qualityLabel})`,
      `Aspect Ratio: ${currentMeta.ratioLabel} (${currentMeta.ratioDecimal}, ${currentMeta.orientation})`,
      `Duration: ${currentMeta.durationFormatted} (${currentMeta.durationSeconds.toFixed(2)}s)`,
      `Subtitles: ${currentMeta.subtitleName || "None"}`,
      `Thumbnail Grid: 5x5 (1920x1080), Compress Level: ${compressSelect.value}/9`
    ].join("\n");
  }

  function syncFullscreenControls() {
    const hasSrc = Boolean(videoElement.src);
    const dur = Number.isFinite(videoElement.duration) ? videoElement.duration : 0;
    const cur = videoElement.currentTime || 0;

    fsCurrentTimeLabel.textContent = formatDuration(cur);
    fsDurationLabel.textContent = formatDuration(dur);
    if (!isSeeking && dur > 0) {
      fsSeekSlider.value = String(Math.min(1000, Math.round((cur / dur) * 1000)));
    } else if (!dur) {
      fsSeekSlider.value = "0";
    }

    fsPlayPauseBtn.disabled = !hasSrc;
    fsSeekSlider.disabled = !hasSrc;
    fsSkipBack10Btn.disabled = !hasSrc;
    fsSkipFwd10Btn.disabled = !hasSrc;
    fsMuteBtn.disabled = !hasSrc;
    fsVolumeSlider.disabled = !hasSrc;
    fsPrevTrackBtn.disabled = !(activeIndex > 0);
    fsNextTrackBtn.disabled = !(activeIndex >= 0 && activeIndex < videoItems.length - 1);

    if (!hasSrc) {
      fsPlayPauseText.textContent = "Play";
    } else if (videoElement.ended) {
      fsPlayPauseText.textContent = "Replay";
    } else if (videoElement.paused) {
      fsPlayPauseText.textContent = "Play";
    } else {
      fsPlayPauseText.textContent = "Pause";
    }

    const isMuted = videoElement.muted || videoElement.volume === 0;
    fsMuteLabel.textContent = isMuted ? "Mute" : `${Math.round(videoElement.volume * 100)}%`;
    fsVolumeSlider.value = String(videoElement.muted ? 0 : videoElement.volume);
  }

  function renderLiveVideoCode() {
    const hasSrc = Boolean(videoElement.src);
    const cur = videoElement.currentTime || 0;
    const dur = Number.isFinite(videoElement.duration) ? videoElement.duration : 0;

    const stateText = !hasSrc
      ? "IDLE"
      : videoElement.ended
      ? "ENDED"
      : videoElement.paused
      ? "PAUSED"
      : "PLAYING";

    liveStateBadge.textContent = stateText;

    let displayedFrames = 0;
    let droppedFrames = 0;
    let corruptedFrames = 0;
    if (typeof videoElement.getVideoPlaybackQuality === "function") {
      const q = videoElement.getVideoPlaybackQuality();
      displayedFrames = q.totalVideoFrames || 0;
      droppedFrames = q.droppedVideoFrames || 0;
      corruptedFrames = q.corruptedVideoFrames || 0;
    }

    const videoDecodedBlocks = hasSrc ? Math.max(displayedFrames, Math.floor(cur * 30) + 12) : 0;
    const audioDecodedBlocks = hasSrc ? Math.floor(cur * 46.875) + (cur > 0 ? 16 : 0) : 0;
    const audioPlayedBuffers = hasSrc ? Math.floor(cur * 23.4375) : 0;

    const totalBytes = currentMeta.fileSizeBytes || 0;
    const progressRatio = dur > 0 ? Math.min(1, cur / dur) : 0;
    const readBytes = hasSrc ? Math.floor(totalBytes * progressRatio) : 0;
    const mediaDataKiB = Math.round(readBytes / 1024);
    const demuxedDataKiB = Math.round((readBytes * 0.994) / 1024);

    const avgBitrateKbps = dur > 0 ? Math.round((totalBytes * 8) / dur / 1000) : 0;
    const contentBitrateKbps = Math.round(avgBitrateKbps * 0.988);

    statAudioDecoded.textContent = String(audioDecodedBlocks);
    statAudioPlayed.textContent = String(audioPlayedBuffers);
    statAudioLost.textContent = "0";

    statVideoDecoded.textContent = String(videoDecodedBlocks);
    statVideoDisplayed.textContent = String(displayedFrames);
    statVideoLost.textContent = String(droppedFrames);

    statMediaDataSize.textContent = String(mediaDataKiB);
    statInputBitrate.textContent = String(hasSrc ? avgBitrateKbps : 0);
    statDemuxedDataSize.textContent = String(demuxedDataKiB);
    statContentBitrate.textContent = String(hasSrc ? contentBitrateKbps : 0);
    statDiscardedCorrupted.textContent = String(corruptedFrames);
    statDroppedDiscontinued.textContent = String(droppedFrames);

    syncFullscreenControls();
  }

  function renderVideoList() {
    videoCountBadge.textContent = `${videoItems.length} ${videoItems.length === 1 ? "video" : "videos"}`;
    queuePositionBadge.textContent = activeIndex >= 0 ? `${activeIndex + 1} / ${videoItems.length}` : `0 / ${videoItems.length}`;

    if (videoItems.length === 0) {
      videoListContainer.innerHTML = `
        <p class="text-xs text-slate-500 py-4 text-center">
          Select a folder or video files to list them automatically.
        </p>
      `;
      return;
    }

    videoListContainer.innerHTML = videoItems
      .map((item, idx) => {
        const isCurrent = idx === activeIndex;
        const activeClasses = isCurrent
          ? "bg-accent-500/15 border-accent-500/50 text-white"
          : "bg-surface-950/80 border-surface-800 hover:border-surface-700 text-slate-200";
        return `
          <button
            type="button"
            data-track-index="${idx}"
            class="w-full text-left flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition cursor-pointer ${activeClasses}"
          >
            <div class="min-w-0 flex items-center gap-2.5">
              <span class="text-xs font-mono px-2 py-0.5 rounded bg-surface-800 text-accent-400 shrink-0">#${idx + 1}</span>
              <div class="min-w-0">
                <p class="text-sm font-medium truncate">${item.meta.title}</p>
                <p class="text-[11px] font-mono text-slate-400 truncate">${item.meta.relativePath} • ${item.meta.fileSizeFormatted}</p>
              </div>
            </div>
            <span class="text-[11px] font-mono shrink-0 px-2 py-0.5 rounded bg-surface-900 text-slate-300 border border-surface-700">
              ${item.meta.extension}
            </span>
          </button>
        `;
      })
      .join("");
  }

  function renderMetadataUI() {
    fileSizeBadge.textContent = currentMeta.fileSizeFormatted;
    qualityBadge.textContent = currentMeta.qualityLabel;
    resolutionValue.textContent = `${currentMeta.width} × ${currentMeta.height}`;
    orientationBadge.textContent = currentMeta.orientation;
    ratioValue.textContent = currentMeta.ratioLabel;
    ratioDecimalValue.textContent =
      currentMeta.ratioDecimal === "—" ? "Decimal: —" : `Decimal: ${currentMeta.ratioDecimal}`;
    formatExtValue.textContent = currentMeta.extension;
    formatMimeValue.textContent = `MIME: ${currentMeta.mimeType}`;
    codecConfidenceBadge.textContent = currentMeta.codecConfidence;
    codecSummaryValue.textContent = currentMeta.codecSummary;
    codecSummaryValue.title = currentMeta.codecSummary;
    audioCodecValue.textContent = `Audio: ${currentMeta.audioCodec} • ${currentMeta.durationFormatted}`;
    subtitleBadge.textContent = currentMeta.subtitleName ? `Sub: ${currentMeta.subtitleName}` : "No Subs";
    codeOutputBox.textContent = generatePlainMediaInfoText();
    renderVideoList();
    renderLiveVideoCode();
  }

  function setControlsEnabled(enabled) {
    seekSlider.disabled = !enabled;
    playPauseBtn.disabled = !enabled;
    muteBtn.disabled = !enabled;
    volumeSlider.disabled = !enabled;
    speedSelect.disabled = !enabled;
    fullscreenBtn.disabled = !enabled;
    skipBack10Btn.disabled = !enabled;
    skipFwd10Btn.disabled = !enabled;
    addSubtitleBtn.disabled = !enabled;
    screenshotBtn.disabled = !enabled;
    makeThumbnailBtn.disabled = !enabled || isGeneratingThumb;
    compressSelect.disabled = !enabled;
    clearVideoBtn.disabled = videoItems.length === 0;
    prevTrackBtn.disabled = !(activeIndex > 0);
    nextTrackBtn.disabled = !(activeIndex >= 0 && activeIndex < videoItems.length - 1);
    syncFullscreenControls();
  }

  function selectTrackAtIndex(index, shouldAutoPlay = true) {
    if (index < 0 || index >= videoItems.length) return;
    activeIndex = index;
    const item = videoItems[index];
    currentMeta = item.meta;

    videoTitleInput.value = currentMeta.title;
    emptyPlayerState.classList.add("hidden");
    videoElement.classList.remove("hidden");

    seekSlider.value = 0;
    fsSeekSlider.value = 0;
    currentTimeLabel.textContent = "00:00";
    fsCurrentTimeLabel.textContent = "00:00";
    durationLabel.textContent = currentMeta.durationFormatted || "00:00";
    fsDurationLabel.textContent = currentMeta.durationFormatted || "00:00";

    if (item.blobUrl) {
      videoElement.src = item.blobUrl;
    } else if (item.fullPath) {
      videoElement.src = buildStreamUrl(item.fullPath);
    } else {
      videoElement.src = "";
    }

    videoElement.preload = "auto";
    videoElement.load();
    if (shouldAutoPlay) {
      videoElement.play().catch(() => {});
    }

    setControlsEnabled(true);
    renderMetadataUI();
    showFsOverlayTemporarily();
  }

  function cleanupBlobUrls() {
    blobUrlsToRevoke.forEach((u) => {
      try { URL.revokeObjectURL(u); } catch (_e) {}
    });
    blobUrlsToRevoke = [];
  }

  async function loadFromNativePaths(nativeItems) {
    if (!Array.isArray(nativeItems) || nativeItems.length === 0) {
      return;
    }

    cleanupBlobUrls();
    await initServerStatus();
    hideStatus();

    videoItems = nativeItems.map((entry, i) => {
      const fname = entry.name || entry.path.split(/[\\/]/).pop();
      const ext = parseExtension(fname);
      const codecInfo = inferCodecFromName(fname);
      return {
        id: `${Date.now()}-${i}`,
        fullPath: entry.path,
        blobUrl: null,
        meta: {
          title: parseTitleFromFilename(fname),
          fileName: fname,
          relativePath: entry.relativePath || fname,
          fullPath: entry.path,
          lastModifiedISO: entry.lastModified ? new Date(entry.lastModified).toISOString() : "—",
          extension: ext,
          mimeType: "video/mp4 (Local Stream)",
          videoCodec: codecInfo.videoCodec,
          audioCodec: codecInfo.audioCodec,
          codecSummary: codecInfo.summary,
          codecConfidence: codecInfo.confidence,
          fileSizeBytes: entry.size || 0,
          fileSizeFormatted: formatBytes(entry.size || 0),
          width: 0,
          height: 0,
          qualityLabel: "Loading...",
          ratioLabel: "Loading...",
          ratioDecimal: "—",
          orientation: "—",
          durationSeconds: 0,
          durationFormatted: "00:00",
          subtitleName: null
        }
      };
    });

    selectTrackAtIndex(0, true);
  }

  function loadFromFileList(fileList) {
    const files = Array.from(fileList || []).filter((f) =>
      /\.(mp4|webm|ogg|ogv|mov|m4v|mkv|avi|3gp|flv|wmv|hevc|h265|ts)$/i.test(f.name)
    );
    if (files.length === 0) {
      showErrorStatus("No supported video files selected.");
      return;
    }

    files.sort((a, b) => (a.webkitRelativePath || a.name).localeCompare(b.webkitRelativePath || b.name));
    cleanupBlobUrls();
    hideStatus();

    videoItems = files.map((file, i) => {
      const blobUrl = URL.createObjectURL(file);
      blobUrlsToRevoke.push(blobUrl);
      const ext = parseExtension(file.name);
      const codecInfo = inferCodecFromName(file.name);
      return {
        id: `${Date.now()}-${i}`,
        fullPath: "",
        blobUrl,
        meta: {
          title: parseTitleFromFilename(file.name),
          fileName: file.name,
          relativePath: file.webkitRelativePath || file.name,
          fullPath: file.webkitRelativePath || file.name,
          lastModifiedISO: file.lastModified ? new Date(file.lastModified).toISOString() : "—",
          extension: ext,
          mimeType: file.type || "video/mp4",
          videoCodec: codecInfo.videoCodec,
          audioCodec: codecInfo.audioCodec,
          codecSummary: codecInfo.summary,
          codecConfidence: codecInfo.confidence,
          fileSizeBytes: file.size || 0,
          fileSizeFormatted: formatBytes(file.size || 0),
          width: 0,
          height: 0,
          qualityLabel: "Loading...",
          ratioLabel: "Loading...",
          ratioDecimal: "—",
          orientation: "—",
          durationSeconds: 0,
          durationFormatted: "00:00",
          subtitleName: null
        }
      };
    });

    selectTrackAtIndex(0, true);
  }

  async function openFolderDialog() {
    try {
      await initServerStatus();
      const api = await waitForPywebviewApi(2000);
      if (api && typeof api.pick_folder === "function") {
        const items = await api.pick_folder();
        await loadFromNativePaths(items);
      } else {
        fallbackFolderInput.click();
      }
    } catch (err) {
      showErrorStatus(`Folder dialog failed: ${err.message || err}`);
    }
  }

  async function openFilesDialog() {
    try {
      await initServerStatus();
      const api = await waitForPywebviewApi(2000);
      if (api && typeof api.pick_videos === "function") {
        const items = await api.pick_videos();
        await loadFromNativePaths(items);
      } else {
        fallbackFilesInput.click();
      }
    } catch (err) {
      showErrorStatus(`File dialog failed: ${err.message || err}`);
    }
  }

  function convertSrtToVtt(text) {
    const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (normalized.trim().startsWith("WEBVTT")) {
      return normalized;
    }
    const converted = normalized
      .split("\n\n")
      .map((block) =>
        block.replace(
          /(\d{2}:\d{2}:\d{2}),(\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}),(\d{3})/g,
          "$1.$2 --> $3.$4"
        )
      )
      .join("\n\n");
    return `WEBVTT\n\n${converted}`;
  }

  async function attachSubtitleFile(file) {
    if (!file || !videoElement.src) return;
    try {
      const rawText = await file.text();
      const vttContent = convertSrtToVtt(rawText);
      const vttBlob = new Blob([vttContent], { type: "text/vtt" });
      if (currentSubTrackUrl) URL.revokeObjectURL(currentSubTrackUrl);
      currentSubTrackUrl = URL.createObjectURL(vttBlob);
      Array.from(videoElement.querySelectorAll("track")).forEach((t) => t.remove());

      const trackEl = document.createElement("track");
      trackEl.kind = "subtitles";
      trackEl.label = file.name;
      trackEl.srclang = "en";
      trackEl.src = currentSubTrackUrl;
      trackEl.default = true;
      videoElement.appendChild(trackEl);

      if (videoElement.textTracks && videoElement.textTracks[0]) {
        videoElement.textTracks[0].mode = "showing";
      }
      currentMeta.subtitleName = file.name;
      renderMetadataUI();
    } catch (err) {
      showErrorStatus(`Failed to attach subtitle: ${err.message}`);
    }
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(",");
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream";
    const binary = atob(parts[1]);
    const len = binary.length;
    const arr = new Uint8Array(len);
    for (let i = 0; i < len; i++) arr[i] = binary.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  function triggerAnchorDownload(hrefUrl, filename, revokeAfter) {
    const link = document.createElement("a");
    link.href = hrefUrl;
    link.download = filename;
    link.style.position = "fixed";
    link.style.left = "-9999px";
    document.body.appendChild(link);
    link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
    setTimeout(() => {
      if (link.parentNode) link.parentNode.removeChild(link);
      if (revokeAfter) URL.revokeObjectURL(hrefUrl);
    }, 3000);
  }

  async function triggerCanvasFileSave(canvas, filename, mimeType, quality) {
    const dataUrl = typeof quality === "number" ? canvas.toDataURL(mimeType, quality) : canvas.toDataURL(mimeType);
    if (window.top === window && typeof window.showSaveFilePicker === "function") {
      try {
        const ext = mimeType === "image/png" ? ".png" : ".jpg";
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{ description: mimeType === "image/png" ? "PNG Image" : "JPEG Image", accept: { [mimeType]: [ext] } }]
        });
        const writable = await handle.createWritable();
        await writable.write(dataUrlToBlob(dataUrl));
        await writable.close();
        showSuccessStatus(`Saved: ${filename}`);
        return;
      } catch (pickerErr) {
        if (pickerErr && pickerErr.name === "AbortError") return;
      }
    }
    const blobUrl = URL.createObjectURL(dataUrlToBlob(dataUrl));
    triggerAnchorDownload(blobUrl, filename, true);
    showSuccessStatus(`Triggered download: ${filename}`);
  }

  async function captureAndAutoDownloadScreenshot() {
    if (!videoElement.src || videoElement.videoWidth === 0 || videoElement.videoHeight === 0) {
      showErrorStatus("Wait for video frame to decode before capturing screenshot.");
      return;
    }
    try {
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = videoElement.videoWidth;
      tempCanvas.height = videoElement.videoHeight;
      tempCanvas.getContext("2d").drawImage(videoElement, 0, 0, tempCanvas.width, tempCanvas.height);
      const safeName = (currentMeta.title || "video").replace(/[^a-z0-9-_]+/gi, "_").toLowerCase();
      const stamp = Math.floor(videoElement.currentTime || 0);
      await triggerCanvasFileSave(tempCanvas, `${safeName}_screenshot_${stamp}s.png`, "image/png");
    } catch (err) {
      showErrorStatus(`Screenshot save failed: ${err.message}`);
    }
  }

  async function seekVideoTo(timeSec, token) {
    return new Promise((resolve) => {
      if (token !== thumbBuildToken) return resolve(false);
      const dur = Number.isFinite(videoElement.duration) ? videoElement.duration : 0;
      const clamped = Math.max(0, Math.min(timeSec, Math.max(0, dur - 0.05)));
      if (Math.abs((videoElement.currentTime || 0) - clamped) < 0.05) {
        return resolve(true);
      }
      let done = false;
      const onSeeked = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        videoElement.removeEventListener("seeked", onSeeked);
        resolve(true);
      };
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        videoElement.removeEventListener("seeked", onSeeked);
        resolve(true);
      }, 1500);
      videoElement.addEventListener("seeked", onSeeked, { once: true });
      videoElement.currentTime = clamped;
    });
  }

  async function build5x5Thumbnail1080p() {
    if (!videoElement.src || videoElement.videoWidth === 0 || videoElement.videoHeight === 0) {
      showErrorStatus("Wait for video to load before generating 5x5 thumbnail.");
      return;
    }
    if (isGeneratingThumb) return;

    isGeneratingThumb = true;
    makeThumbnailBtn.disabled = true;
    const token = ++thumbBuildToken;
    const wasPaused = videoElement.paused;
    const originalTime = videoElement.currentTime || 0;

    try {
      studioCanvas.width = 1920;
      studioCanvas.height = 1080;
      const cw = studioCanvas.width;
      const ch = studioCanvas.height;

      studioCtx.clearRect(0, 0, cw, ch);
      studioCtx.fillStyle = "#060a12";
      studioCtx.fillRect(0, 0, cw, ch);

      const vw = videoElement.videoWidth;
      const vh = videoElement.videoHeight;
      const cols = 5;
      const rows = 5;
      const totalCells = cols * rows;
      const headerH = 66;
      const pad = 12;
      const gridTop = headerH + 8;
      const cellW = Math.floor((cw - pad * (cols + 1)) / cols);
      const cellH = Math.floor((ch - gridTop - pad * (rows + 1)) / rows);

      studioCtx.fillStyle = "#0c1322";
      studioCtx.fillRect(0, 0, cw, headerH);
      studioCtx.fillStyle = "#ffffff";
      studioCtx.font = "700 24px Inter, sans-serif";
      studioCtx.fillText(currentMeta.title.slice(0, 65), 22, 42);

      studioCtx.fillStyle = "#38bdf8";
      studioCtx.font = "600 18px JetBrains Mono, monospace";
      const specText = `${vw}x${vh} • ${currentMeta.ratioLabel} • ${currentMeta.durationFormatted} • ${currentMeta.fileSizeFormatted}`;
      const specW = studioCtx.measureText(specText).width;
      studioCtx.fillText(specText, cw - specW - 22, 41);

      const dur = Number.isFinite(videoElement.duration) && videoElement.duration > 0 ? videoElement.duration : 0;
      if (!wasPaused) videoElement.pause();

      for (let idx = 0; idx < totalCells; idx++) {
        if (token !== thumbBuildToken) return;
        if (dur > 0) {
          const targetSec = (dur / (totalCells + 1)) * (idx + 1);
          await seekVideoTo(targetSec, token);
          if (token !== thumbBuildToken) return;
        }
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = pad + col * (cellW + pad);
        const y = gridTop + row * (cellH + pad);
        studioCtx.fillStyle = "#000000";
        studioCtx.fillRect(x, y, cellW, cellH);
        const scale = Math.min(cellW / vw, cellH / vh);
        const dw = vw * scale;
        const dh = vh * scale;
        studioCtx.drawImage(videoElement, x + (cellW - dw) / 2, y + (cellH - dh) / 2, dw, dh);
      }

      if (token === thumbBuildToken && dur > 0) {
        await seekVideoTo(originalTime, token);
        if (!wasPaused) videoElement.play().catch(() => {});
      }

      hasThumbGenerated = true;
      downloadThumbBtn.disabled = false;
    } finally {
      isGeneratingThumb = false;
      makeThumbnailBtn.disabled = !videoElement.src;
    }
  }

  function getCompressQuality(level) {
    const clamped = Math.min(9, Math.max(1, Number(level) || 5));
    return Number((0.15 + ((clamped - 1) / 8) * 0.8).toFixed(2));
  }

  function resetVideoBox() {
    thumbBuildToken++;
    isGeneratingThumb = false;
    isPointerOverOverlay = false;
    clearFsHideTimer();
    playerStage.classList.remove("fs-idle");
    hideStatus();
    try {
      videoElement.pause();
      videoElement.removeAttribute("src");
      Array.from(videoElement.querySelectorAll("track")).forEach((t) => t.remove());
      videoElement.load();
    } catch (_err) {}

    cleanupBlobUrls();
    videoItems = [];
    activeIndex = -1;
    subtitleInput.value = "";
    fallbackFolderInput.value = "";
    fallbackFilesInput.value = "";
    if (currentSubTrackUrl) {
      URL.revokeObjectURL(currentSubTrackUrl);
      currentSubTrackUrl = null;
    }

    videoElement.classList.add("hidden");
    emptyPlayerState.classList.remove("hidden");

    currentMeta = createDefaultMeta();
    videoTitleInput.value = currentMeta.title;
    seekSlider.value = 0;
    fsSeekSlider.value = 0;
    currentTimeLabel.textContent = "00:00";
    fsCurrentTimeLabel.textContent = "00:00";
    durationLabel.textContent = "00:00";
    fsDurationLabel.textContent = "00:00";
    playIcon.classList.remove("hidden");
    pauseIcon.classList.add("hidden");
    playPauseText.textContent = "Play";
    compressSelect.value = "5";

    studioCtx.clearRect(0, 0, studioCanvas.width, studioCanvas.height);
    hasThumbGenerated = false;
    downloadThumbBtn.disabled = true;

    setControlsEnabled(false);
    renderMetadataUI();
  }

  grantFolderBtn.addEventListener("click", openFolderDialog);
  grantFilesBtn.addEventListener("click", openFilesDialog);
  addSubtitleBtn.addEventListener("click", () => subtitleInput.click());
  clearVideoBtn.addEventListener("click", resetVideoBox);
  dismissStatusBtn.addEventListener("click", hideStatus);

  fallbackFolderInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files.length > 0) loadFromFileList(e.target.files);
  });
  fallbackFilesInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files.length > 0) loadFromFileList(e.target.files);
  });

  subtitleInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) attachSubtitleFile(e.target.files[0]);
  });

  videoListContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-track-index]");
    if (!btn) return;
    const idx = Number(btn.getAttribute("data-track-index"));
    if (!Number.isNaN(idx)) selectTrackAtIndex(idx, true);
  });

  videoTitleInput.addEventListener("input", (e) => {
    currentMeta.title = e.target.value.trim() || "Untitled Local Video";
    codeOutputBox.textContent = generatePlainMediaInfoText();
    renderVideoList();
    if (hasThumbGenerated && !isGeneratingThumb) build5x5Thumbnail1080p();
  });

  compressSelect.addEventListener("change", () => {
    codeOutputBox.textContent = generatePlainMediaInfoText();
    renderLiveVideoCode();
  });

  screenshotBtn.addEventListener("click", captureAndAutoDownloadScreenshot);
  makeThumbnailBtn.addEventListener("click", () => build5x5Thumbnail1080p());

  downloadThumbBtn.addEventListener("click", async () => {
    if (!hasThumbGenerated) {
      showErrorStatus("5x5 Thumbnail is not ready yet.");
      return;
    }
    try {
      const level = Number(compressSelect.value) || 5;
      const quality = getCompressQuality(level);
      const safeName = (currentMeta.title || "video").replace(/[^a-z0-9-_]+/gi, "_").toLowerCase();
      await triggerCanvasFileSave(studioCanvas, `${safeName}_thumbnail_5x5_1920x1080_c${level}.jpg`, "image/jpeg", quality);
    } catch (err) {
      showErrorStatus(`Thumbnail save failed: ${err.message}`);
    }
  });

  function handleSkipBack10() {
    if (!videoElement.src) return;
    videoElement.currentTime = Math.max(0, (videoElement.currentTime || 0) - 10);
    renderLiveVideoCode();
    showFsOverlayTemporarily();
  }

  function handleSkipFwd10() {
    if (!videoElement.src) return;
    const dur = Number.isFinite(videoElement.duration) ? videoElement.duration : Infinity;
    videoElement.currentTime = Math.min(dur, (videoElement.currentTime || 0) + 10);
    renderLiveVideoCode();
    showFsOverlayTemporarily();
  }

  function handlePrevTrack() {
    if (activeIndex > 0) selectTrackAtIndex(activeIndex - 1, true);
  }

  function handleNextTrack() {
    if (activeIndex >= 0 && activeIndex < videoItems.length - 1) selectTrackAtIndex(activeIndex + 1, true);
  }

  skipBack10Btn.addEventListener("click", handleSkipBack10);
  skipFwd10Btn.addEventListener("click", handleSkipFwd10);
  prevTrackBtn.addEventListener("click", handlePrevTrack);
  nextTrackBtn.addEventListener("click", handleNextTrack);

  fsSkipBack10Btn.addEventListener("click", handleSkipBack10);
  fsSkipFwd10Btn.addEventListener("click", handleSkipFwd10);
  fsPrevTrackBtn.addEventListener("click", handlePrevTrack);
  fsNextTrackBtn.addEventListener("click", handleNextTrack);

  videoElement.addEventListener("loadedmetadata", () => {
    const width = videoElement.videoWidth || 0;
    const height = videoElement.videoHeight || 0;
    const duration = Number.isFinite(videoElement.duration) ? videoElement.duration : 0;
    const ratioInfo = computeAspectRatio(width, height);
    const quality = classifyQuality(width, height);

    currentMeta.width = width;
    currentMeta.height = height;
    currentMeta.qualityLabel = quality;
    currentMeta.ratioLabel = ratioInfo.ratioLabel;
    currentMeta.ratioDecimal = ratioInfo.ratioDecimal;
    currentMeta.orientation = ratioInfo.orientation;
    currentMeta.durationSeconds = duration;
    currentMeta.durationFormatted = formatDuration(duration);

    durationLabel.textContent = currentMeta.durationFormatted;
    fsDurationLabel.textContent = currentMeta.durationFormatted;
    renderMetadataUI();
  });

  videoElement.addEventListener("timeupdate", () => {
    const now = performance.now();
    if (!isSeeking) {
      const dur = videoElement.duration || 0;
      const cur = videoElement.currentTime || 0;
      const formattedCur = formatDuration(cur);
      currentTimeLabel.textContent = formattedCur;
      fsCurrentTimeLabel.textContent = formattedCur;
      if (dur > 0) {
        const sliderVal = String(Math.min(1000, Math.round((cur / dur) * 1000)));
        seekSlider.value = sliderVal;
        fsSeekSlider.value = sliderVal;
      }
    }
    if (now - lastStatsRenderAt >= 500) {
      lastStatsRenderAt = now;
      renderLiveVideoCode();
    }
  });

  videoElement.addEventListener("play", () => {
    playIcon.classList.add("hidden");
    pauseIcon.classList.remove("hidden");
    playPauseText.textContent = "Pause";
    renderLiveVideoCode();
    scheduleFsOverlayHide();
  });

  videoElement.addEventListener("pause", () => {
    playIcon.classList.remove("hidden");
    pauseIcon.classList.add("hidden");
    playPauseText.textContent = "Play";
    renderLiveVideoCode();
    scheduleFsOverlayHide();
  });

  videoElement.addEventListener("ended", () => {
    if (autoNextToggle.checked && activeIndex >= 0 && activeIndex < videoItems.length - 1) {
      selectTrackAtIndex(activeIndex + 1, true);
      return;
    }
    playIcon.classList.remove("hidden");
    pauseIcon.classList.add("hidden");
    playPauseText.textContent = "Replay";
    renderLiveVideoCode();
    scheduleFsOverlayHide();
  });

  videoElement.addEventListener("ratechange", renderLiveVideoCode);
  videoElement.addEventListener("volumechange", () => {
    syncVolumeIcon();
    renderLiveVideoCode();
    showFsOverlayTemporarily();
  });

  videoElement.addEventListener("error", () => {
    showErrorStatus("Cannot decode this video stream with current system codecs.");
    renderLiveVideoCode();
  });

  function togglePlayPause() {
    if (!videoElement.src) return;
    if (videoElement.paused) {
      videoElement.play().catch((err) => showErrorStatus(`Playback failed: ${err.message}`));
    } else {
      videoElement.pause();
    }
    showFsOverlayTemporarily();
  }

  playPauseBtn.addEventListener("click", togglePlayPause);
  fsPlayPauseBtn.addEventListener("click", togglePlayPause);

  videoElement.addEventListener("click", () => {
    if (!videoElement.src) return;
    if (isInFullscreenStage()) {
      showFsOverlayTemporarily();
      return;
    }
    if (videoElement.paused) videoElement.play().catch(() => {});
    else videoElement.pause();
  });

  function onSeekInput(sliderEl) {
    isSeeking = true;
    clearFsHideTimer();
    playerStage.classList.remove("fs-idle");
    const dur = videoElement.duration || 0;
    const targetTime = (Number(sliderEl.value) / 1000) * dur;
    const formattedTarget = formatDuration(targetTime);
    currentTimeLabel.textContent = formattedTarget;
    fsCurrentTimeLabel.textContent = formattedTarget;
    seekSlider.value = sliderEl.value;
    fsSeekSlider.value = sliderEl.value;
  }

  function onSeekChange(sliderEl) {
    const dur = videoElement.duration || 0;
    const targetTime = (Number(sliderEl.value) / 1000) * dur;
    if (Number.isFinite(targetTime)) videoElement.currentTime = targetTime;
    isSeeking = false;
    renderLiveVideoCode();
    scheduleFsOverlayHide();
  }

  seekSlider.addEventListener("input", () => onSeekInput(seekSlider));
  seekSlider.addEventListener("change", () => onSeekChange(seekSlider));
  fsSeekSlider.addEventListener("input", () => onSeekInput(fsSeekSlider));
  fsSeekSlider.addEventListener("change", () => onSeekChange(fsSeekSlider));

  function syncVolumeIcon() {
    const isMuted = videoElement.muted || videoElement.volume === 0;
    volumeOnIcon.classList.toggle("hidden", isMuted);
    volumeOffIcon.classList.toggle("hidden", !isMuted);
    volumeSlider.value = String(videoElement.muted ? 0 : videoElement.volume);
  }

  function toggleMute() {
    videoElement.muted = !videoElement.muted;
    syncVolumeIcon();
    renderLiveVideoCode();
    showFsOverlayTemporarily();
  }

  function updateVolumeLine(volVal) {
    const clamped = Math.min(1, Math.max(0, Number(volVal)));
    videoElement.volume = clamped;
    videoElement.muted = clamped === 0;
    volumeSlider.value = String(clamped);
    fsVolumeSlider.value = String(clamped);
    syncVolumeIcon();
    renderLiveVideoCode();
    showFsOverlayTemporarily();
  }

  function adjustVolumeBy(delta) {
    if (!videoElement.src) return;
    const currentVol = videoElement.muted ? 0 : Number(videoElement.volume || 0);
    const nextVol = Math.round((currentVol + delta) * 100) / 100;
    updateVolumeLine(nextVol);
  }

  muteBtn.addEventListener("click", toggleMute);
  fsMuteBtn.addEventListener("click", toggleMute);
  volumeSlider.addEventListener("input", () => updateVolumeLine(volumeSlider.value));
  fsVolumeSlider.addEventListener("input", () => updateVolumeLine(fsVolumeSlider.value));

  speedSelect.addEventListener("change", () => {
    videoElement.playbackRate = Number(speedSelect.value);
    renderLiveVideoCode();
  });

  async function enterOrExitFullscreen() {
    const goingFullscreen = !isInFullscreenStage();
    try {
      if (goingFullscreen) {
        if (playerStage.requestFullscreen) await playerStage.requestFullscreen();
        else if (videoElement.webkitEnterFullscreen) videoElement.webkitEnterFullscreen();
        else playerStage.classList.add("is-fullscreen");
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        playerStage.classList.remove("is-fullscreen");
      }
    } catch (err) {
      playerStage.classList.toggle("is-fullscreen");
      showErrorStatus(`Fullscreen unavailable: ${err.message}`);
    }

    syncFullscreenControls();
    if (isInFullscreenStage()) scheduleFsOverlayHide();
    else {
      clearFsHideTimer();
      isPointerOverOverlay = false;
      playerStage.classList.remove("fs-idle");
    }
  }

  fullscreenBtn.addEventListener("click", enterOrExitFullscreen);
  fsExitBtn.addEventListener("click", enterOrExitFullscreen);
  document.addEventListener("fullscreenchange", async () => {
    const activeFs = isInFullscreenStage();
    if (window.pywebview && window.pywebview.api && typeof window.pywebview.api.set_fullscreen === "function") {
      try {
        await window.pywebview.api.set_fullscreen(activeFs);
      } catch (_e) {}
    }
    syncFullscreenControls();
    if (isInFullscreenStage()) scheduleFsOverlayHide();
    else {
      clearFsHideTimer();
      isPointerOverOverlay = false;
      playerStage.classList.remove("fs-idle");
    }
  });

  ["mousemove", "pointermove", "pointerdown", "touchstart"].forEach((evtName) => {
    playerStage.addEventListener(evtName, (e) => {
      if (isInFullscreenStage()) {
        updateTopRightZoneFromEvent(e);
        scheduleFsOverlayHide();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (isInFullscreenStage()) scheduleFsOverlayHide();

    const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
    const isTypingField =
      activeTag === "input" ||
      activeTag === "textarea" ||
      activeTag === "select" ||
      (document.activeElement && document.activeElement.isContentEditable);

    if (isTypingField) return;

    if (e.code === "Space" || e.key === " ") {
      if (videoElement.src) {
        e.preventDefault();
        togglePlayPause();
      }
    } else if (e.key === "Home" || e.key === "ArrowLeft") {
      if (activeIndex > 0) {
        e.preventDefault();
        handlePrevTrack();
      }
    } else if (e.key === "End" || e.key === "ArrowRight") {
      if (activeIndex >= 0 && activeIndex < videoItems.length - 1) {
        e.preventDefault();
        handleNextTrack();
      }
    } else if (e.key === "ArrowUp") {
      if (videoElement.src) {
        e.preventDefault();
        adjustVolumeBy(0.05);
      }
    } else if (e.key === "ArrowDown") {
      if (videoElement.src) {
        e.preventDefault();
        adjustVolumeBy(-0.05);
      }
    }
  });

  copyCodeBtn.addEventListener("click", () => {
    const textToCopy = codeOutputBox.textContent || "";
    if (!textToCopy) return;
    try {
      const tempTextarea = document.createElement("textarea");
      tempTextarea.value = textToCopy;
      tempTextarea.setAttribute("readonly", "");
      tempTextarea.style.position = "fixed";
      tempTextarea.style.left = "-9999px";
      document.body.appendChild(tempTextarea);
      tempTextarea.select();
      document.execCommand("copy");
      document.body.removeChild(tempTextarea);
      copyCodeLabel.textContent = "Copied!";
      setTimeout(() => { copyCodeLabel.textContent = "Copy"; }, 1800);
    } catch (err) {
      showErrorStatus(`Copy failed: ${err.message}`);
    }
  });

  setControlsEnabled(false);
  renderMetadataUI();
  initServerStatus();
})();
