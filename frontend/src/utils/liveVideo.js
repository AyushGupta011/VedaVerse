// Browser camera & screen-share frame capture helper for Gemini 4 Live API
// Samples downscaled JPEG frames (~1 fps by default) to keep bandwidth and token usage low.

export function isScreenShareSupported() {
  return typeof navigator?.mediaDevices?.getDisplayMedia === 'function';
}

export function createVideoCapture({
  onFrame,
  onStreamChange,
  fps = 1,
  maxSize = 640,
  quality = 0.72,
} = {}) {
  let stream = null;
  let source = 'off'; // 'off' | 'camera' | 'screen'
  let facingMode = 'user'; // 'user' | 'environment'
  let paused = false;
  let destroyed = false;
  let timerId = null;
  let generation = 0;

  const videoEl = document.createElement('video');
  videoEl.playsInline = true;
  videoEl.muted = true;
  videoEl.autoplay = true;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  const clearTimer = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const stopTracks = (mediaStream) => {
    if (!mediaStream) return;
    mediaStream.getTracks().forEach((track) => {
      try {
        track.onended = null;
        track.stop();
      } catch {
        // ignore stop errors
      }
    });
  };

  const notify = (extra = {}) => {
    if (destroyed) return;
    onStreamChange?.({
      stream,
      source,
      facingMode,
      ...extra,
    });
  };

  const captureFrame = () => {
    if (destroyed || paused || !stream || source === 'off' || !ctx) return;
    if (videoEl.readyState < 2 || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) return;

    const srcW = videoEl.videoWidth;
    const srcH = videoEl.videoHeight;
    const scale = Math.min(1, maxSize / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    try {
      ctx.drawImage(videoEl, 0, 0, targetW, targetH);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx !== -1) {
        onFrame?.(dataUrl.slice(commaIdx + 1));
      }
    } catch {
      // Ignore transient canvas read errors while stream transitions
    }
  };

  const attachStream = async (nextStream, nextSource, nextFacing, myGen) => {
    clearTimer();
    const prevStream = stream;
    stream = nextStream;
    source = nextSource;
    facingMode = nextFacing;

    // Bind browser stop button (e.g., Chrome "Stop sharing")
    const videoTrack = nextStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.onended = () => {
        if (destroyed || stream !== nextStream) return;
        clearTimer();
        stopTracks(stream);
        stream = null;
        source = 'off';
        videoEl.srcObject = null;
        notify({ endedByBrowser: true });
      };
    }

    videoEl.srcObject = nextStream;
    try {
      await videoEl.play();
    } catch {
      // Autoplay fallback: play usually succeeds since videoEl is muted
    }

    if (destroyed || myGen !== generation) {
      stopTracks(nextStream);
      return;
    }

    if (prevStream && prevStream !== nextStream) {
      stopTracks(prevStream);
    }

    notify();

    // Send first frame promptly once dimensions are populated, then steady interval
    setTimeout(() => {
      if (!destroyed && myGen === generation) {
        captureFrame();
      }
    }, 250);

    const intervalMs = Math.max(400, Math.round(1000 / Math.max(0.25, fps)));
    timerId = setInterval(captureFrame, intervalMs);
  };

  const startCamera = async (nextFacingOverride) => {
    if (destroyed) return { ok: false };
    if (!navigator?.mediaDevices?.getUserMedia) {
      throw new Error('Camera access is not supported in this browser.');
    }

    const nextFacing = nextFacingOverride || facingMode || 'user';
    const myGen = ++generation;

    let camStream;
    try {
      camStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: nextFacing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
    } catch (err) {
      // Keep any previous stream intact if permission failed
      throw err;
    }

    if (destroyed || myGen !== generation) {
      stopTracks(camStream);
      return { ok: false };
    }

    await attachStream(camStream, 'camera', nextFacing, myGen);
    return { ok: true, source: 'camera', facingMode: nextFacing };
  };

  const startScreenShare = async () => {
    if (destroyed) return { ok: false };
    if (!isScreenShareSupported()) {
      throw new Error('Screen sharing is not supported in this browser.');
    }

    const myGen = ++generation;
    let screenStream;
    try {
      screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 5, max: 10 } },
        audio: false,
      });
    } catch (err) {
      // User cancelling the share picker shouldn't disrupt the active camera/call
      if (err?.name === 'NotAllowedError' || err?.name === 'AbortError') {
        return { ok: false, cancelled: true };
      }
      throw err;
    }

    if (destroyed || myGen !== generation) {
      stopTracks(screenStream);
      return { ok: false };
    }

    await attachStream(screenStream, 'screen', facingMode, myGen);
    return { ok: true, source: 'screen', facingMode };
  };

  const flipCamera = async () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    return startCamera(nextFacing);
  };

  const stopVideo = () => {
    generation += 1;
    clearTimer();
    if (stream) {
      stopTracks(stream);
      stream = null;
    }
    source = 'off';
    videoEl.srcObject = null;
    notify();
  };

  const setPaused = (nextPaused) => {
    paused = Boolean(nextPaused);
  };

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    generation += 1;
    clearTimer();
    if (stream) {
      stopTracks(stream);
      stream = null;
    }
    source = 'off';
    videoEl.srcObject = null;
  };

  return {
    startCamera,
    startScreenShare,
    flipCamera,
    stopVideo,
    setPaused,
    captureNow: captureFrame,
    getActiveSource: () => source,
    getFacingMode: () => facingMode,
    destroy,
  };
}
