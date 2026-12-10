import { validAttempt } from "./attempt.mjs";
import { record, schemaVersion, validRubric, validScale } from "./grading.mjs";
import { validAssessment, validQuestion } from "./model.mjs";

export const assessmentStorageKey = "mathkaa.assessment.v1";
const maxJsonLength = 8 * 1024 * 1024;

const collections = {
  assessments: validAssessment,
  attempts: validAttempt,
  questions: validQuestion,
  gradingScales: validScale,
  rubrics: validRubric
};

export function emptyAssessmentData() {
  return {
    version: schemaVersion, assessments: [], attempts: [], questions: [], gradingScales: [], rubrics: [],
    preferences: { questionLayout: "single" }
  };
}

function validData(data) {
  if (!record(data) || data.version !== schemaVersion || !record(data.preferences) ||
      !["single", "full"].includes(data.preferences.questionLayout)) return false;
  return Object.entries(collections).every(([key, validate]) => {
    const items = data[key];
    return Array.isArray(items) && items.length <= 1000 && Array.from(items).every(validate) &&
      new Set(items.map(item => item.id)).size === items.length;
  });
}

function decode(raw, kind, validate) {
  if (typeof raw !== "string" || raw.length > maxJsonLength) throw new RangeError("invalid-package-size");
  const parsed = JSON.parse(raw);
  if (!record(parsed) || parsed.kind !== kind || parsed.version !== schemaVersion || !validate(parsed.data)) {
    throw new TypeError("invalid-package");
  }
  return parsed.data;
}

function encode(data, kind, validate) {
  if (!validate(data)) throw new TypeError("invalid-data");
  const raw = JSON.stringify({ kind, version: schemaVersion, data });
  // Validate the serialized shape as well, since only JSON values survive a round trip.
  decode(raw, kind, validate);
  return raw;
}

export const exportAssessment = assessment => encode(assessment, "mathkaa-assessment", validAssessment);
export const importAssessment = raw => decode(raw, "mathkaa-assessment", validAssessment);

function definitionSignature({ id, ...definition }) {
  // Property order and the top-level storage ID do not distinguish equivalent packages.
  return JSON.stringify(definition, (_, value) => record(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
    : value);
}

export function assessmentForImport(existing, incoming, newId) {
  const signature = definitionSignature(incoming);
  if (existing.some(item => definitionSignature(item) === signature)) return null;
  if (!existing.some(item => item.id === incoming.id)) return incoming;
  return { ...incoming, id: newId() };
}
export const exportBackup = data => encode(data, "mathkaa-assessment-backup", validData);
export const importBackup = raw => decode(raw, "mathkaa-assessment-backup", validData);

// Access to window.localStorage itself can throw. Inject a getter so the adapter owns that boundary.
export function assessmentStore(getStorage) {
  return localRecordStore(getStorage, assessmentStorageKey, {
    empty: emptyAssessmentData, load: importBackup, serialize: exportBackup
  });
}

export { decode as decodeRecordPackage, encode as encodeRecordPackage };

export function localRecordStore(getStorage, key, { empty, load, serialize }) {
  return {
    read() {
      let raw;
      try {
        raw = getStorage().getItem(key);
      } catch {
        return { status: "unavailable" };
      }
      if (raw === null) return { status: "empty", data: empty(), revision: null };
      try {
        return { status: "ok", data: load(raw), revision: raw };
      } catch {
        return { status: "invalid-data", raw };
      }
    },

    save(data, expectedRevision) {
      let raw;
      try {
        raw = serialize(data);
      } catch {
        return { status: "invalid-data" };
      }
      try {
        const storage = getStorage();
        if (storage.getItem(key) !== expectedRevision) return { status: "conflict" };
        storage.setItem(key, raw);
        return { status: "ok", revision: raw };
      } catch (error) {
        return { status: error?.name === "QuotaExceededError" ? "quota-exceeded" : "unavailable" };
      }
    }
  };
}
