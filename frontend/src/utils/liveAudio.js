// Real-time bidirectional PCM audio helpers for Gemini 4 Live API
// Input expected by Gemini Live: 16-bit LE mono PCM @ 16kHz
// Output emitted by Gemini Live: 16-bit LE mono PCM @ 24kHz

const TARGET_INPUT_RATE = 16000;
const CHUNK_SAMPLES = 1600; // 100ms @ 16kHz

function float32ToBase64Pcm16(float32Array) {
  const bytes = new Uint8Array(float32Array.length * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const sampleCount = Math.floor(bytes.length / 2);
  const view = new DataView(bytes.buffer);
  const float32 = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

// Converts Gemini Live's 24kHz base64 PCM16 mono output into 16kHz PCM16 bytes for Simli avatars
export function base64Pcm16ResampleToUint8(
  base64,
  inputSampleRate = 24000,
  outputSampleRate = 16000
) {
  if (!base64) return new Uint8Array(0);
  const floatIn = base64Pcm16ToFloat32(base64);
  if (floatIn.length === 0) return new Uint8Array(0);
  const floatOut = downsampleLinear(floatIn, inputSampleRate, outputSampleRate);
  const bytes = new Uint8Array(floatOut.length * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < floatOut.length; i++) {
    const s = Math.max(-1, Math.min(1, floatOut[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return bytes;
}

function downsampleLinear(input, inputRate, outputRate) {
  if (inputRate === outputRate) return input;
  const ratio = inputRate / outputRate;
  const outputLength = Math.floor(input.length / ratio);
  const output = new Float32Array(outputLength);
  for (let i = 0; i < outputLength; i++) {
    const idx = i * ratio;
    const low = Math.floor(idx);
    const high = Math.min(low + 1, input.length - 1);
    const frac = idx - low;
    output[i] = input[low] * (1 - frac) + input[high] * frac;
  }
  return output;
}

function computeRms(samples) {
  if (!samples || samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.min(1, Math.sqrt(sum / samples.length) * 3.2);
}

const WORKLET_CODE = `
class PcmCaptureProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];
    if (input && input[0] && input[0].length) {
      this.port.postMessage(input[0].slice(0));
    }
    return true;
  }
}
registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
`;

export async function createMicCapture({ onChunk, onLevel }) {
  if (!navigator?.mediaDevices?.getUserMedia) {
    throw new Error('Microphone access is not supported in this browser.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
      channelCount: 1,
    },
  });

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }

  const source = ctx.createMediaStreamSource(stream);
  const silentGain = ctx.createGain();
  silentGain.gain.value = 0;
  silentGain.connect(ctx.destination);

  let muted = false;
  let stopped = false;
  let pending = new Float32Array(0);
  let workletNode = null;
  let scriptNode = null;
  let blobUrl = null;

  const handleFloatBlock = (block) => {
    if (stopped) return;
    if (muted) {
      onLevel?.(0);
      return;
    }

    const resampled = downsampleLinear(block, ctx.sampleRate, TARGET_INPUT_RATE);
    onLevel?.(computeRms(resampled));

    const merged = new Float32Array(pending.length + resampled.length);
    merged.set(pending, 0);
    merged.set(resampled, pending.length);

    let offset = 0;
    while (offset + CHUNK_SAMPLES <= merged.length) {
      const slice = merged.subarray(offset, offset + CHUNK_SAMPLES);
      onChunk?.(float32ToBase64Pcm16(slice));
      offset += CHUNK_SAMPLES;
    }
    pending = merged.slice(offset);
  };

  if (ctx.audioWorklet) {
    try {
      const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(blobUrl);
      workletNode = new AudioWorkletNode(ctx, 'pcm-capture-processor');
      workletNode.port.onmessage = (event) => handleFloatBlock(event.data);
      source.connect(workletNode);
      workletNode.connect(silentGain);
    } catch {
      workletNode = null;
    }
  }

  if (!workletNode) {
    scriptNode = ctx.createScriptProcessor(4096, 1, 1);
    scriptNode.onaudioprocess = (event) => {
      handleFloatBlock(event.inputBuffer.getChannelData(0));
    };
    source.connect(scriptNode);
    scriptNode.connect(silentGain);
  }

  return {
    setMuted(nextMuted) {
      muted = Boolean(nextMuted);
      if (muted) {
        pending = new Float32Array(0);
        onLevel?.(0);
      }
    },
    stop() {
      if (stopped) return;
      stopped = true;
      onLevel?.(0);
      try {
        workletNode?.disconnect();
        scriptNode?.disconnect();
        source?.disconnect();
        silentGain?.disconnect();
      } catch {
        // ignore disconnect errors
      }
      stream.getTracks().forEach((track) => track.stop());
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
      ctx.close().catch(() => {});
    },
  };
}

export function createLiveAudioPlayer({ sampleRate = 24000, onLevel, onSpeakingChange } = {}) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let analyser = null;
  let nextPlayTime = 0;
  let rafId = null;
  let speaking = false;
  const activeSources = new Set();
  const idleWaiters = new Set();

  const resolveIdleWaiters = () => {
    idleWaiters.forEach((resolve) => resolve());
    idleWaiters.clear();
  };

  const ensureContext = () => {
    if (!ctx) {
      try {
        ctx = new AudioCtx({ sampleRate });
      } catch {
        ctx = new AudioCtx();
      }
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(ctx.destination);
    }
    return ctx;
  };

  const setSpeaking = (next) => {
    if (speaking !== next) {
      speaking = next;
      onSpeakingChange?.(next);
    }
  };

  const startMeter = () => {
    if (rafId || !analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      if (activeSources.size === 0) {
        onLevel?.(0);
        setSpeaking(false);
        rafId = null;
        return;
      }
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        sum += v * v;
      }
      onLevel?.(Math.min(1, Math.sqrt(sum / data.length) * 3.5));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  };

  return {
    async unlock() {
      const audioCtx = ensureContext();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
    },
    enqueue(base64Pcm, chunkSampleRate = sampleRate) {
      if (!base64Pcm) return;
      const audioCtx = ensureContext();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }

      const samples = base64Pcm16ToFloat32(base64Pcm);
      if (samples.length === 0) return;

      const buffer = audioCtx.createBuffer(1, samples.length, chunkSampleRate);
      buffer.copyToChannel(samples, 0);

      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(analyser);

      const startAt = Math.max(audioCtx.currentTime + 0.025, nextPlayTime);
      nextPlayTime = startAt + buffer.duration;

      activeSources.add(source);
      setSpeaking(true);
      startMeter();

      source.onended = () => {
        activeSources.delete(source);
        try {
          source.disconnect();
        } catch {
          // ignore
        }
        if (activeSources.size === 0) {
          nextPlayTime = 0;
          setSpeaking(false);
          onLevel?.(0);
          resolveIdleWaiters();
        }
      };

      source.start(startAt);
    },
    clear() {
      activeSources.forEach((source) => {
        try {
          source.onended = null;
          source.stop();
          source.disconnect();
        } catch {
          // ignore already-stopped sources
        }
      });
      activeSources.clear();
      nextPlayTime = 0;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      setSpeaking(false);
      onLevel?.(0);
      resolveIdleWaiters();
    },
    isSpeaking() {
      return activeSources.size > 0;
    },
    whenIdle() {
      if (activeSources.size === 0) {
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        idleWaiters.add(resolve);
      });
    },
    close() {
      this.clear();
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
        analyser = null;
      }
    },
  };
}
