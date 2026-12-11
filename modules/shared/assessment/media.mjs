export const imageTypes = ["image/png", "image/jpeg", "image/webp"];
export const maxImageBytes = 192 * 1024;
export const maxTestImageChars = 1024 * 1024;

export function validImageSource(src) {
  if (typeof src !== "string" || src.length > maxImageBytes * 4 / 3 + 24) return false;
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})(?![\s\S])/.exec(src);
  if (!match || match[2].length % 4 !== 0) return false;
  const header = atob(match[2].slice(0, 16));
  if (match[1] === "png") return header.startsWith("\x89PNG\r\n\x1a\n");
  if (match[1] === "jpeg") return header.startsWith("\xff\xd8\xff");
  return header.startsWith("RIFF") && header.slice(8, 12) === "WEBP";
}

export function imageChars(question) {
  return (question.image?.src.length ?? 0) +
    Object.values(question.optionImages ?? {}).reduce((total, image) => total + image.src.length, 0);
}
