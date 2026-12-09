(function () {
  "use strict";

  const root = new URL(".", document.currentScript.src);
  const encoder = new TextEncoder();
  const imagePattern = /^data:image\/(?:png|jpeg|webp|gif);base64,[\da-z+/=]+$/i;
  const rasterSize = 1600;
  let pdfModule;

  function rasterSource(src) {
    return typeof src === "string" && src.length < 8_000_000 && imagePattern.test(src);
  }

  function canvas(width, height) {
    const surface = document.createElement("canvas");
    surface.width = width;
    surface.height = height;
    return surface;
  }

  function asBlob(surface, type = "image/png", quality) {
    return new Promise((resolve, reject) => {
      surface.toBlob(blob => blob ? resolve(blob) : reject(new Error("Canvas export failed")), type, quality);
    });
  }

  function decode(src) {
    if (!rasterSource(src)) return Promise.reject(new Error("Invalid raster source"));
    const image = new Image();
    return new Promise((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Image decoding failed"));
      image.src = src;
    });
  }

  async function importImage(file) {
    if (file.size > 30 * 1024 * 1024 || !/^image\/(png|jpeg|webp|gif|bmp|avif)$/i.test(file.type)) {
      throw new Error("Unsupported image");
    }
    const image = await createImageBitmap(file);
    try {
      let scale = Math.min(1, rasterSize / Math.max(image.width, image.height));
      for (let attempt = 0; attempt < 5; attempt++) {
        const surface = canvas(Math.max(1, Math.round(image.width * scale)), Math.max(1, Math.round(image.height * scale)));
        surface.getContext("2d").drawImage(image, 0, 0, surface.width, surface.height);
        const src = surface.toDataURL("image/png");
        if (src.length <= 2_000_000) return { src, width: surface.width, height: surface.height };
        scale *= 0.7;
      }
      throw new Error("Image exceeds embedded size limit");
    } finally {
      image.close();
    }
  }

  async function importPdfPage(file, pageNumber) {
    if (!Number.isInteger(pageNumber) || pageNumber < 1 || file.size > 60 * 1024 * 1024) {
      throw new Error("Invalid PDF page or size");
    }
    const vendor = new URL("vendor/pdfjs/", root);
    pdfModule ||= import(new URL("pdf.min.mjs", vendor)).catch(error => {
      pdfModule = null;
      throw error;
    });
    const pdfjs = await pdfModule;
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs", vendor).href;
    const task = pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false,
      enableXfa: false, stopAtErrors: true, maxImageSize: 40_000_000, isOffscreenCanvasSupported: false,
      cMapUrl: new URL("cmaps/", vendor).href, cMapPacked: true,
      standardFontDataUrl: new URL("standard_fonts/", vendor).href,
      wasmUrl: new URL("wasm/", vendor).href
    });
    try {
      const pdf = await task.promise;
      const page = await pdf.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: rasterSize / Math.max(base.width, base.height) });
      const surface = canvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
      await page.render({ canvas: surface, viewport }).promise;
      const src = surface.toDataURL("image/jpeg", 0.87);
      if (!rasterSource(src)) throw new Error("PDF page too large");
      return { src, width: surface.width, height: surface.height };
    } finally {
      await task.destroy();
    }
  }

  // A PDF image XObject per page. Track byte offsets, including the JPEG streams.
  function pdf(pages) {
    if (!pages.length) throw new Error("Empty PDF");
    const pieces = [];
    const offsets = [0];
    let length = 0;
    function append(value) {
      const bytes = typeof value === "string" ? encoder.encode(value) : value;
      pieces.push(bytes);
      length += bytes.byteLength;
    }
    function object(id, ...values) {
      offsets[id] = length;
      append(id + " 0 obj\n");
      values.forEach(append);
      append("\nendobj\n");
    }
    append("%PDF-1.4\n");
    append(Uint8Array.of(37, 226, 227, 207, 211, 10));
    object(1, "<< /Type /Catalog /Pages 2 0 R >>");
    object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => (3 + 3 * i) + " 0 R").join(" ")}] >>`);
    pages.forEach(({ width, height, jpeg }, index) => {
      const id = 3 + 3 * index;
      const w = (width * 0.75).toFixed(2), h = (height * 0.75).toFixed(2);
      object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`);
      object(id + 1, `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>\nstream\n`, jpeg, "\nendstream");
      const command = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q\n`;
      object(id + 2, `<< /Length ${command.length} >>\nstream\n`, command, "endstream");
    });
    const index = length;
    append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
    offsets.slice(1).forEach(offset => append(String(offset).padStart(10, "0") + " 00000 n \n"));
    append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${index}\n%%EOF\n`);
    return new Blob(pieces, { type: "application/pdf" });
  }

  function download(blob, extension) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `mathkaa-kaadoska-${Date.now()}.${extension}`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }

  window.KAADoskaFiles = { canvas, asBlob, rasterSource, decode, importImage, importPdfPage, pdf, download };
})();
