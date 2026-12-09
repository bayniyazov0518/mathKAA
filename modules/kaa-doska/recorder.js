(function () {
  "use strict";

  const formats = {
    webm: ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm"],
    mp4: ["video/mp4;codecs=avc1.42001E,mp4a.40.2", "video/mp4"]
  };
  const maxBytes = 192 * 1024 * 1024;
  const maxTime = 45 * 60 * 1000;

  function mime(format, Recorder = window.MediaRecorder) {
    return formats[format]?.find(type => Recorder?.isTypeSupported?.(type));
  }

  function stopTracks(stream) {
    stream?.getTracks().forEach(track => track.stop());
  }

  function create(canvas, paint, update, completed, env = window) {
    let active;
    const now = () => env.performance.now();
    const elapsed = s => s.elapsed + (s.phase === "recording" ? now() - s.started : 0);
    const show = (s, status = s.phase) => update({
      phase: s.phase, status, elapsed: elapsed(s), muted: Boolean(s.audio && !s.audio.enabled),
      audio: Boolean(s.audio), level: s.level || 0
    });

    function cleanup(s) {
      env.clearInterval(s.timer);
      env.clearTimeout(s.watchdog);
      env.clearTimeout(s.startWatchdog);
      const tracks = new Set([...(s.stream?.getTracks() || []), ...(s.mic?.getTracks() || [])]);
      tracks.forEach(track => track.stop());
      s.context?.close().catch(() => {});
      s.stream = s.mic = s.context = s.analyser = s.samples = null;
      if (s.recorder) {
        s.recorder.onstart = s.recorder.onstop = s.recorder.onerror = s.recorder.ondataavailable = null;
      }
      s.audio = null;
      s.level = 0;
      canvas.width = canvas.height = 1;
      s.phase = "idle";
    }

    function finish(s, status) {
      if (active !== s) return;
      active = null;
      cleanup(s);
      const recorded = Boolean(s.chunks.length);
      if (recorded) {
        const type = s.recorder?.mimeType || s.type;
        completed(new Blob(s.chunks, { type }), type.includes("mp4") ? "mp4" : "webm");
      }
      s.chunks.length = 0;
      s.recorder = null;
      show(s, status || s.reason || (recorded ? "recordComplete" : "recordError"));
    }

    function stop(reason) {
      const s = active;
      if (!s || s.phase === "stopping") return;
      if (s.phase === "pending") {
        finish(s, "recordIdle");
        return;
      }
      s.elapsed = elapsed(s);
      s.phase = "stopping";
      s.reason = reason;
      show(s);
      try {
        if (s.recorder.state !== "inactive") s.recorder.stop();
        s.watchdog = env.setTimeout(() => finish(s), 5000);
      } catch {
        finish(s, "recordError");
      }
    }

    function tick(s) {
      if (active !== s || !["starting", "recording", "paused"].includes(s.phase)) return;
      try {
        if (s.phase !== "paused") {
          s.stream.getVideoTracks?.()[0]?.requestFrame?.();
          paint(canvas.getContext("2d"), s.phase === "starting");
        }
        if (s.analyser && s.audio.enabled && s.phase === "recording") {
          s.analyser.getByteTimeDomainData(s.samples);
          const average = s.samples.reduce((total, value) => total + ((value - 128) / 128) ** 2, 0) / s.samples.length;
          s.level = Math.min(1, Math.sqrt(average) * 3);
        } else s.level = 0;
        if (now() - s.created >= maxTime || s.bytes >= maxBytes) stop("recordLimit");
        else if (now() - s.lastUpdate > 125) {
          s.lastUpdate = now();
          show(s);
        }
      } catch {
        stop("recordError");
      }
    }

    async function start({ height, format, microphone }) {
      if (active) return;
      const type = mime(format, env.MediaRecorder);
      const s = { phase: "pending", chunks: [], type, elapsed: 0, bytes: 0, lastUpdate: 0 };
      if (!canvas.captureStream || !type || (microphone && !env.navigator.mediaDevices?.getUserMedia)) {
        s.phase = "idle";
        show(s, "recordUnsupported");
        return;
      }
      active = s;
      show(s);
      try {
        if (microphone) {
          // Start the audio context during the user gesture, before waiting for permission.
          const AudioContext = env.AudioContext || env.webkitAudioContext;
          if (AudioContext) {
            try {
              s.context = new AudioContext();
              s.context.resume().catch(() => {});
            } catch { /* The audio track can still be recorded without the meter. */ }
          }
          const mic = await env.navigator.mediaDevices.getUserMedia({ audio: true, video: false });
          if (active !== s) {
            stopTracks(mic);
            return;
          }
          s.mic = mic;
          [s.audio] = mic.getAudioTracks();
          if (!s.audio) throw new Error("No audio track");
          if (s.context) {
            s.analyser = s.context.createAnalyser();
            s.analyser.fftSize = 512;
            s.samples = new Uint8Array(s.analyser.fftSize);
            s.context.createMediaStreamSource(mic).connect(s.analyser);
          }
        }
        canvas.height = height === 1080 ? 1080 : 720;
        canvas.width = canvas.height * 16 / 9;
        paint(canvas.getContext("2d"), true);
        s.stream = canvas.captureStream(30);
        if (s.audio) s.stream.addTrack(s.audio);
        const recorder = s.recorder = new env.MediaRecorder(s.stream, { mimeType: type,
          videoBitsPerSecond: canvas.height === 1080 ? 5_000_000 : 2_500_000 });
        recorder.ondataavailable = ({ data }) => {
          if (active !== s || !data?.size) return;
          s.bytes += data.size;
          s.chunks.push(data);
          if (s.bytes >= maxBytes) stop("recordLimit");
        };
        recorder.onstop = () => finish(s);
        recorder.onerror = () => {
          if (active !== s) return;
          s.reason = "recordError";
          if (recorder.state !== "inactive") stop(s.reason);
          else s.watchdog = env.setTimeout(() => finish(s), 1000);
        };
        recorder.onstart = () => {
          if (active !== s || s.phase !== "starting") return;
          env.clearTimeout(s.startWatchdog);
          s.started = now();
          s.phase = "recording";
          show(s);
        };
        s.phase = "starting";
        s.created = now();
        recorder.start(1000);
        s.startWatchdog = env.setTimeout(() => {
          if (active === s && s.phase === "starting") stop("recordError");
        }, 6000);
        s.stream.getVideoTracks?.()[0]?.requestFrame?.();
        paint(canvas.getContext("2d"), true);
        s.timer = env.setInterval(() => tick(s), 1000 / 30);
        show(s);
      } catch (error) {
        finish(s, microphone && ["NotAllowedError", "PermissionDeniedError", "SecurityError"].includes(error?.name)
          ? "recordDenied" : "recordError");
      }
    }

    return {
      start, stop,
      frame() {
        const s = active;
        if (s?.phase !== "recording") return;
        try {
          s.stream.getVideoTracks?.()[0]?.requestFrame?.();
          paint(canvas.getContext("2d"));
        } catch { stop("recordError"); }
      },
      pause() {
        const s = active;
        if (s?.phase !== "recording") return;
        try {
          s.recorder.pause();
          s.elapsed = elapsed(s);
          s.phase = "paused";
          s.level = 0;
          show(s);
        } catch { stop("recordError"); }
      },
      resume() {
        const s = active;
        if (s?.phase !== "paused") return;
        try {
          s.recorder.resume();
          s.started = now();
          s.phase = "recording";
          show(s);
        } catch { stop("recordError"); }
      },
      mute() {
        const s = active;
        if (!s?.audio) return;
        s.audio.enabled = !s.audio.enabled;
        s.level = 0;
        show(s);
      },
      dispose() {
        const s = active;
        active = null;
        if (!s) return;
        if (s.recorder && s.recorder.state !== "inactive") {
          try { s.recorder.stop(); } catch { /* The stream is closed below. */ }
        }
        cleanup(s);
        s.chunks.length = 0;
        s.recorder = null;
      }
    };
  }

  window.KAADoskaRecorder = { create, mime };
})();
