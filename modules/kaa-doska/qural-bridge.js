(function () {
  "use strict";

  const ns = "http://www.w3.org/2000/svg";
  const xml = "http://www.w3.org/XML/1998/namespace";
  const xmlns = "http://www.w3.org/2000/xmlns/";
  const base = new URL("../../", document.currentScript.src);
  const allowedTool = /^QR-0(?:09|1[0-9]|2[0-5]|3[0-3])$/;
  const requestId = /^[\w-]{1,100}$/;
  const fragment = /^[A-Za-z_][\w.-]{0,79}$/;
  const number = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
  const numberToken = /[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi;
  const shapes = new Set("svg g defs marker path rect circle ellipse line polyline polygon text tspan title desc".split(" "));
  const numericAttributes = new Set("width height x y x1 x2 y1 y2 cx cy r rx ry stroke-width stroke-miterlimit stroke-dashoffset opacity fill-opacity stroke-opacity font-size markerWidth markerHeight refX refY dx dy".split(" "));
  const enums = {
    "fill-rule": ["nonzero", "evenodd"],
    "stroke-linecap": ["butt", "round", "square"],
    "stroke-linejoin": ["miter", "round", "bevel"],
    "text-anchor": ["start", "middle", "end"],
    "dominant-baseline": ["auto", "middle", "central", "hanging", "alphabetic", "text-before-edge"],
    "font-weight": ["normal", "bold", "400", "500", "600", "700", "800", "900"],
    "font-style": ["normal", "italic"],
    "paint-order": ["stroke"],
    markerUnits: ["strokeWidth", "userSpaceOnUse"]
  };
  const documentRequests = new WeakMap();

  function fail() {
    throw new Error("Invalid board SVG");
  }

  function scalar(value) {
    return number.test(value) && Math.abs(Number(value)) <= 1e7;
  }

  function list(value, maximum = 10000) {
    if (!value.trim()) return [];
    const values = value.trim().split(/[\s,]+/);
    if (values.length > maximum || !values.every(scalar)) fail();
    return values.map(Number);
  }

  function dimensions(value, max) {
    return typeof value === "number" && Number.isFinite(value) && value > 0 && value <= max;
  }

  function keepAttribute(node, attr, markers, ids) {
    const { name, value } = attr;
    if (attr.namespaceURI === xmlns) {
      if (node.localName === "svg" && name === "xmlns" && value === ns) return;
      fail();
    }
    if (attr.namespaceURI === xml && name === "xml:space" && ["default", "preserve"].includes(value)) return;
    if (attr.namespaceURI || value.length > 250000) fail();
    if (node === node.ownerDocument.documentElement &&
        (name === "role" && value === "img" || name === "aria-label" && value.length <= 240)) return;
    if (numericAttributes.has(name) && scalar(value)) return;
    if (node.localName !== "svg" && ["width", "height"].includes(name) &&
        /^\d+(?:\.\d+)?%$/.test(value) && Number.parseFloat(value) <= 100) return;
    if (Object.hasOwn(enums, name) && enums[name].includes(value)) return;
    if (name === "id" && fragment.test(value) && !ids.has(value)) {
      ids.set(value, node);
      return;
    }
    if (["fill", "stroke", "color"].includes(name) &&
        /^(?:#[0-9a-f]{3,8}|[a-z]{1,24})$/i.test(value) &&
        (value === "none" || CSS.supports("color", value))) return;
    if (name === "font-family" && /^[\w ,'-]{1,100}$/.test(value)) return;
    if (["points", "stroke-dasharray", "viewBox"].includes(name)) {
      if (name === "stroke-dasharray" && value === "none") return;
      const values = list(value);
      if (name === "viewBox" ? values.length === 4 && values[2] > 0 && values[3] > 0 :
          values.length > 0 && (name !== "points" || values.length % 2 === 0)) return;
    }
    if (name === "d" && /^[Mm]/.test(value.trim()) &&
        /^[MmZzLlHhVvCcSsQqTtAaEe0-9+\-.,\s]+$/.test(value)) {
      const values = value.match(numberToken) || [];
      if (values.length <= 30000 && values.every(scalar)) return;
    }
    if (name === "transform" &&
        /^(?:(?:matrix|translate|scale|rotate|skewX|skewY)\([\dEe+\-.,\s]+\)[\s,]*)+$/.test(value) &&
        list(value.replace(/(?:matrix|translate|scale|rotate|skewX|skewY)\(|\)/g, " "), 60).length) return;
    if (name === "orient" && (value === "auto" || value === "auto-start-reverse" || scalar(value))) return;
    if (name === "preserveAspectRatio" && /^(?:none|x(?:Min|Mid|Max)Y(?:Min|Mid|Max)(?: (?:meet|slice))?)$/.test(value)) return;
    if (["marker-start", "marker-mid", "marker-end"].includes(name) && !node.closest("marker")) {
      const match = /^url\(#([A-Za-z_][\w.-]{0,79})\)$/.exec(value);
      if (match) {
        markers.push(match[1]);
        return;
      }
    }
    fail();
  }

  function sanitize({ svg, width, height }) {
    if (typeof svg !== "string" || svg.length > 2_000_000 ||
        new TextEncoder().encode(svg).byteLength > 2_000_000 ||
        /<!\s*(?:DOCTYPE|ENTITY)/i.test(svg) ||
        !dimensions(width, 12000) || !dimensions(height, 5000)) fail();
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    const root = doc.documentElement;
    if (root.namespaceURI !== ns || root.localName !== "svg") fail();
    const actualWidth = root.getAttribute("width") || "";
    const actualHeight = root.getAttribute("height") || "";
    const view = list(root.getAttribute("viewBox") || "", 4);
    if (!scalar(actualWidth) || !scalar(actualHeight) || Number(actualWidth) !== width ||
        Number(actualHeight) !== height || view.length !== 4 || view[2] !== width || view[3] !== height) fail();

    const ids = new Map(), markers = [];
    let count = 0, pathBytes = 0;
    function check(node, depth) {
      if (++count > 6000 || depth > 24) fail();
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.data.trim() && !["text", "tspan", "title", "desc"].includes(node.parentNode.localName)) fail();
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE || node.namespaceURI !== ns || !shapes.has(node.localName) ||
          (node.localName === "svg" && node !== root) || node.attributes.length > 35) fail();
      if (node.localName === "marker" && node.parentNode.localName !== "defs") fail();
      for (const attr of node.attributes) {
        if (attr.name === "d" && (pathBytes += attr.value.length) > 600000) fail();
        keepAttribute(node, attr, markers, ids);
      }
      for (const child of node.childNodes) check(child, depth + 1);
    }
    if ([...doc.childNodes].some(node => node !== root && node.nodeType !== Node.COMMENT_NODE)) fail();
    check(root, 0);
    if (markers.some(id => ids.get(id)?.localName !== "marker")) fail();
    return new XMLSerializer().serializeToString(root);
  }

  async function rasterize(request) {
    const svg = sanitize(request);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      let scale = Math.min(1, 1200 / Math.max(request.width, request.height));
      for (let i = 0; i < 4; i++) {
        canvas.width = Math.max(1, Math.round(request.width * scale));
        canvas.height = Math.max(1, Math.round(request.height * scale));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        const src = canvas.toDataURL("image/png");
        if (src.length <= 2_000_000) return { src, width: request.width, height: request.height };
        scale *= 0.65;
      }
      fail();
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function frameAt(frame, source, path) {
    try {
      return frame?.contentWindow === source && frame.contentDocument &&
        new URL(frame.src).pathname === path && frame.contentWindow.location.origin === location.origin &&
        frame.contentWindow.location.pathname === path;
    } catch {
      return false;
    }
  }

  function locate(event, toolId, relay) {
    const tool = window.KAA_TOOLS?.find(entry => entry.id === toolId && entry.status === "active");
    if (!tool) return null;
    const pathname = new URL("modules/kaa-qural/" + tool.file, base).pathname;
    const dock = document.getElementById("kaaquralHostPane");
    const dockFrame = [...(dock?.querySelectorAll("iframe") || [])].find(frame => frame.contentWindow === event.source);
    const visible = frame => Boolean(frame?.isConnected && frame.getClientRects().length && frame.offsetWidth);
    if (relay) {
      const catalogPath = new URL("modules/kaa-qural/index.html", base).pathname;
      if (!frameAt(dockFrame, event.source, catalogPath)) return null;
      const frame = dockFrame.contentDocument.getElementById("frame");
      if (!frameAt(frame, frame?.contentWindow, pathname)) return null;
      return { frame, active: visible(dockFrame) && visible(frame) && frame.closest("dialog")?.open };
    }
    if (frameAt(dockFrame, event.source, pathname)) return { frame: dockFrame, active: visible(dockFrame) };
    const modal = document.getElementById("kaaquralToolIframe");
    if (frameAt(modal, event.source, pathname)) {
      return { frame: modal, active: visible(modal) && modal.closest(".kaaqural-modal-backdrop")?.classList.contains("open") };
    }
    return null;
  }

  function start(insert) {
    window.addEventListener("message", async event => {
      if (event.origin !== location.origin || location.origin === "null" || !event.source) return;
      const relay = event.data?.type === "KAAQURAL_RELAY_TO_BOARD";
      const message = relay ? event.data.request : event.data;
      if (message?.type !== "KAAQURAL_EXPORT_TO_BOARD" ||
          typeof message.toolId !== "string" || !allowedTool.test(message.toolId) ||
          typeof message.requestId !== "string" || !requestId.test(message.requestId)) return;
      const sender = locate(event, message.toolId, relay);
      if (!sender) return;
      const doc = sender.frame.contentDocument;
      let ledger = documentRequests.get(doc);
      if (!ledger) {
        ledger = { requests: new Map(), pending: false };
        documentRequests.set(doc, ledger);
      }
      let reply = ledger.requests.get(message.requestId);
      if (!reply && ledger.requests.size < 256) {
        reply = Promise.resolve(false);
        if (sender.active && !ledger.pending && message.version === 1 && message.mimeType === "image/svg+xml") {
          ledger.pending = true;
          const deadline = performance.now() + 3500;
          const current = () => {
            const result = locate(event, message.toolId, relay);
            return performance.now() < deadline && !!result?.active && result.frame.contentDocument === doc;
          };
          reply = Promise.resolve().then(() => insert(() => rasterize(message), current))
            .then(result => result === true, () => false)
            .finally(() => { ledger.pending = false; });
        }
        ledger.requests.set(message.requestId, reply);
      }
      const ok = reply ? await reply : false;
      if (locate(event, message.toolId, relay)?.frame.contentDocument !== doc) return;
      event.source.postMessage({
        type: relay ? "KAAQURAL_RELAY_ACK" : "KAAQURAL_EXPORT_ACK", requestId: message.requestId, ok
      }, location.origin);
    });
  }

  window.KAADoskaQuralBridge = { start };
})();
