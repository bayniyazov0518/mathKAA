(function () {
  "use strict";

  const files = window.KAADoskaFiles;
  const recorder = window.KAADoskaRecorder;
  const data = window.KAADoskaData;

  function create(tr, actions) {
    const get = id => document.getElementById("eboard" + id);
    const text = key => tr("eboard." + key);
    const quality = get("RecordQuality"), format = get("RecordFormat"), mic = get("RecordMic");
    const start = get("RecordStart"), pause = get("RecordPause"), stop = get("RecordStop"), mute = get("RecordMute");
    const timer = get("RecordTime"), level = get("RecordLevel"), status = get("RecordStatus");
    const preview = get("RecordPreview"), download = get("RecordDownload");
    const picker = get("FilePicker");
    const fileButtons = [...get("FileMenu").querySelectorAll("[data-eb-file]")];
    const capture = files.canvas(1280, 720);
    capture.className = "eb-record-source";
    capture.setAttribute("aria-hidden", "true");
    document.getElementById("eboardShell").append(capture);
    let current = { phase: "idle", status: "recordIdle", elapsed: 0, level: 0 };
    let fileStatus, storageError, mode, videoUrl;
    for (const [first, second] of [[get("RecordMenu"), get("FileMenu")], [get("FileMenu"), get("RecordMenu")]]) {
      first.addEventListener("toggle", () => {
        if (first.open) second.open = false;
      });
    }
    const supported = [...format.options].filter(option => {
      option.disabled = !capture.captureStream || !recorder.mime(option.value);
      return !option.disabled;
    });
    if (supported.length) format.value = supported[0].value;
    else current.status = "recordUnsupported";
    mic.disabled = !navigator.mediaDevices?.getUserMedia;

    function translated(element, key) {
      element.dataset.i18n = "eboard." + key;
      element.textContent = text(key);
    }

    function update(next = current) {
      current = next;
      const idle = next.phase === "idle";
      const time = Math.floor(next.elapsed / 1000);
      timer.textContent = Math.floor(time / 60).toString().padStart(2, "0") + ":" + (time % 60).toString().padStart(2, "0");
      get("RecordMenu").dataset.recording = String(!idle);
      level.value = next.level;
      start.disabled = !idle || !supported.length;
      quality.disabled = format.disabled = !idle;
      mic.disabled = !idle || !navigator.mediaDevices?.getUserMedia;
      stop.disabled = idle || next.phase === "stopping";
      pause.disabled = !["recording", "paused"].includes(next.phase);
      mute.disabled = pause.disabled || !next.audio;
      translated(pause, next.phase === "paused" ? "recordResume" : "recordPause");
      translated(mute, next.muted ? "recordUnmute" : "recordMute");
      const message = text(({ pending: "recordPending", starting: "recordPending", stopping: "recordStopping",
        recording: "recordActive", paused: "recordPaused" })[next.status] || next.status);
      if (status.textContent !== message) status.textContent = message;
    }

    function clearPreview() {
      if (!videoUrl) return;
      preview.pause();
      preview.removeAttribute("src");
      preview.load();
      URL.revokeObjectURL(videoUrl);
      videoUrl = null;
      download.removeAttribute("href");
      download.hidden = preview.hidden = true;
    }

    const controller = recorder.create(capture, actions.paint, update, (blob, extension) => {
      clearPreview();
      videoUrl = URL.createObjectURL(blob);
      preview.src = download.href = videoUrl;
      download.download = "mathkaa-kaadoska-" + Date.now() + "." + extension;
      download.hidden = preview.hidden = false;
    });
    start.addEventListener("click", () => controller.start({
      height: Number(quality.value), format: format.value, microphone: mic.checked
    }));
    stop.addEventListener("click", () => controller.stop());
    pause.addEventListener("click", () => current.phase === "paused" ? controller.resume() : controller.pause());
    mute.addEventListener("click", () => controller.mute());
    const section = document.getElementById("section-eboard");
    new MutationObserver(() => {
      if (!section.classList.contains("active")) controller.stop();
    }).observe(section, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("pagehide", () => {
      controller.dispose();
      clearPreview();
      update({ phase: "idle", status: "recordIdle", elapsed: 0, level: 0 });
    });

    function localize() {
      update();
      get("FileStatus").textContent = fileStatus ? text(fileStatus) : "";
      get("StorageStatus").textContent = storageError ? text("fileStorage") : "";
      get("Recovery").hidden = !storageError || data.recoverable() === null;
    }

    get("RecoverDownload").addEventListener("click", () => {
      const raw = data.recoverable();
      if (raw !== null) files.download(new Blob([raw], { type: "text/plain;charset=utf-8" }), "recovery.txt");
    });
    get("RecoverReplace").addEventListener("click", () => {
      const raw = data.recoverable();
      if (raw === null) return;
      actions.confirm("eboard.recoverConfirm", "eboard.recoverReplace", () => {
        storageError = !data.recover(raw, actions.board);
        localize();
      });
    });

    async function work(task) {
      fileButtons.forEach(button => { button.disabled = true; });
      fileStatus = "fileWorking";
      localize();
      try {
        await task();
        fileStatus = "fileDone";
      } catch {
        fileStatus = "fileError";
      } finally {
        fileButtons.forEach(button => { button.disabled = false; });
        localize();
      }
    }

    async function exportFile(kind) {
      const render = actions.renderer();
      if (kind === "project") {
        files.download(new Blob([data.project(actions.board)], { type: "application/json" }), "kaadoska.json");
      } else if (kind === "pdf") {
        const rendered = [];
        const snapshot = structuredClone(actions.board.pages);
        for (const page of snapshot) {
          const canvas = await render(page, false, 1920);
          const jpeg = new Uint8Array(await (await files.asBlob(canvas, "image/jpeg", 0.92)).arrayBuffer());
          rendered.push({ width: canvas.width, height: canvas.height, jpeg });
        }
        files.download(files.pdf(rendered), "pdf");
      } else if (kind === "svg") {
        const svg = await render(actions.board.page, true);
        files.download(new Blob([svg], { type: "image/svg+xml" }), "svg");
      } else {
        files.download(await files.asBlob(await render(actions.board.page)), "png");
      }
    }

    const accept = { open: ".json,application/json", image: "image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif",
      insert: ".pdf,application/pdf" };
    fileButtons.forEach(button => button.addEventListener("click", () => {
      const kind = button.dataset.ebFile;
      if (kind in accept) {
        mode = kind;
        picker.accept = accept[kind];
        picker.value = "";
        picker.click();
      } else {
        work(() => exportFile(kind));
      }
    }));
    picker.addEventListener("change", () => {
      const file = picker.files[0];
      if (!file) return;
      const kind = mode;
      const target = actions.board.page;
      work(async () => {
        if (kind === "open") {
          const project = file.size <= 64_000_000 && data.importProject(await file.text());
          if (!project) throw new Error("Invalid KAADoska project");
          const all = new Set(project.pages.flatMap(page => [
            ...(page.snapshot ? [page.snapshot.src] : []),
            ...page.objects.filter(obj => obj.type === "image").map(obj => obj.src)
          ]));
          for (const src of all) await files.decode(src);
          actions.open(project);
        } else {
          const image = kind === "insert"
            ? await files.importPdfPage(file, get("PdfPage").valueAsNumber)
            : await files.importImage(file);
          await actions.insert(image, target);
        }
      });
    });
    localize();
    return { localize, frame: controller.frame, exportPng: () => work(() => exportFile("png")), storage(saved) {
      storageError = !saved;
      localize();
    } };
  }

  window.KAADoskaMediaUI = { create };
})();
