import { validImageSource } from "./media.mjs";

export const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

export const mathText = text => window.MathEngine?.renderMathInText(text) ?? escapeHtml(text);

export function imageHtml(image) {
  return image && validImageSource(image.src)
    ? '<img class="assessment-image" src="' + escapeHtml(image.src) + '" alt="' + escapeHtml(image.alt) + '">'
    : "";
}
