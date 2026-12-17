/**
 * MathKAA — Trusted KAASabaq Lesson Host Adapter v1 (modules/kaa-sabaq/host-adapter.mjs)
 * Validates module & resource IDs strictly against live platform registries
 * (ModuleRegistry, CentralLabRegistry, KAA_TOOLS) and manages verified launch
 * and exact state-preserving return paths for KAADoska, KAAQural, and KAALab.
 *
 * Security invariants:
 * - Never spoofs QR IDs or bypasses KAADoskaQuralBridge validation.
 * - Never accepts arbitrary URLs, unverified IDs, or inactive/coming-soon resources.
 * - Preserves lessonId, slideId, locale, theme, modelState, and reveal on return.
 */

const MODULE_TO_ROUTE = Object.freeze({
  KAADoska: "eboard",
  KAAQural: "tools",
  KAALab: "visuals"
});

const VALID_LOCALES = new Set(["kaa", "uz", "ru"]);
const VALID_THEMES = new Set(["light", "dark"]);
const TOPIC_ID_RE = /^G(0[5-9]|1[01])-P0[1-4]-C(0[1-9]|1[0-9])-P\d{3}$/;
const SLIDE_ID_RE = /^G(0[5-9]|1[01])-P0[1-4]-C(0[1-9]|1[0-9])-P\d{3}-S\d{2}$/;
const LAB_ID_RE = /^LAB-\d{3}$/;
const TOOL_ID_RE = /^QR-\d{3}$/;

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export function createLessonHostAdapter({
  getLessonById,
  getModuleRegistry,
  getLabRegistry,
  getToolsList,
  getShell,
  getLabCatalogUI,
  getQuralHost,
  getQuralCatalog,
  onSuspendLesson,
  onResumeLesson
}) {
  let activeHandoff = null;

  function validateResource(moduleName, resourceId) {
    if (resourceId === null) {
      return { ok: true, record: null };
    }
    if (typeof resourceId !== "string") {
      return { ok: false, reason: "invalid_resource_type" };
    }
    if (moduleName === "KAADoska") {
      // Generic board opening never spoofs QR IDs or accepts direct resource URLs/IDs.
      return { ok: false, reason: "kaadoska_resource_unsupported" };
    }
    if (moduleName === "KAAQural") {
      if (!TOOL_ID_RE.test(resourceId)) {
        return { ok: false, reason: "invalid_tool_id_format" };
      }
      const tools = getToolsList?.() || [];
      const tool = Array.isArray(tools) ? tools.find((item) => item && item.id === resourceId) : null;
      if (!tool || tool.status !== "active") {
        return { ok: false, reason: "inactive_or_unknown_tool" };
      }
      return { ok: true, record: tool };
    }
    if (moduleName === "KAALab") {
      if (!LAB_ID_RE.test(resourceId)) {
        return { ok: false, reason: "invalid_lab_id_format" };
      }
      const labReg = getLabRegistry?.();
      const lab = typeof labReg?.resolveLab === "function" ? labReg.resolveLab(resourceId) : null;
      if (!lab || lab.id !== resourceId || lab.status !== "active") {
        return { ok: false, reason: "inactive_or_unknown_lab" };
      }
      return { ok: true, record: lab };
    }
    return { ok: false, reason: "unknown_module" };
  }

  function validateContext(ctx) {
    if (!isPlainObject(ctx) || ctx.version !== 1) {
      return { ok: false, reason: "invalid_version_or_envelope" };
    }
    const routeId = Object.hasOwn(MODULE_TO_ROUTE, ctx.module) ? MODULE_TO_ROUTE[ctx.module] : null;
    if (!routeId) {
      return { ok: false, reason: "unsupported_module" };
    }
    const modReg = getModuleRegistry?.();
    const modEntry = typeof modReg?.getById === "function" ? modReg.getById(routeId) : null;
    if (!modEntry || modEntry.status !== "active") {
      return { ok: false, reason: "module_not_active" };
    }
    if (typeof ctx.lessonId !== "string" || !TOPIC_ID_RE.test(ctx.lessonId)) {
      return { ok: false, reason: "invalid_lesson_id" };
    }
    const lesson = getLessonById?.(ctx.lessonId);
    if (!lesson || !Array.isArray(lesson.slides)) {
      return { ok: false, reason: "unknown_lesson" };
    }
    if (typeof ctx.slideId !== "string" || !SLIDE_ID_RE.test(ctx.slideId) || !lesson.slides.some((s) => s.slideId === ctx.slideId)) {
      return { ok: false, reason: "invalid_slide_id" };
    }
    if (!VALID_LOCALES.has(ctx.locale)) {
      return { ok: false, reason: "invalid_locale" };
    }
    if (!VALID_THEMES.has(ctx.theme)) {
      return { ok: false, reason: "invalid_theme" };
    }
    if (!Number.isInteger(ctx.reveal) || ctx.reveal < 0) {
      return { ok: false, reason: "invalid_reveal" };
    }
    if (ctx.modelState !== null && !isPlainObject(ctx.modelState)) {
      return { ok: false, reason: "invalid_model_state" };
    }
    const resCheck = validateResource(ctx.module, ctx.resourceId ?? null);
    if (!resCheck.ok) {
      return resCheck;
    }
    return { ok: true, routeId, lesson, resourceRecord: resCheck.record };
  }

  async function openModule(ctx) {
    const check = validateContext(ctx);
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }
    const shell = getShell?.();
    if (typeof shell?.switchSection !== "function") {
      return { ok: false, reason: "shell_unavailable" };
    }

    const snapshot = {
      version: 1,
      module: ctx.module,
      routeId: check.routeId,
      resourceId: ctx.resourceId ?? null,
      lessonId: ctx.lessonId,
      slideId: ctx.slideId,
      locale: ctx.locale,
      theme: ctx.theme,
      modelState: ctx.modelState === null ? null : structuredClone(ctx.modelState),
      reveal: ctx.reveal
    };

    await onSuspendLesson?.(snapshot);

    if (typeof shell.setLanguage === "function" && shell.getLanguage?.() !== snapshot.locale) {
      shell.setLanguage(snapshot.locale);
    }
    if (typeof shell.setTheme === "function" && shell.getTheme?.() !== snapshot.theme) {
      shell.setTheme(snapshot.theme);
    }

    shell.switchSection(check.routeId);

    if (ctx.module === "KAAQural") {
      const quralCatalog = getQuralCatalog?.();
      quralCatalog?.init?.();
      if (snapshot.resourceId) {
        const quralHost = getQuralHost?.();
        if (typeof quralHost?.open === "function") {
          quralHost.configure?.({ lang: snapshot.locale, theme: snapshot.theme });
          quralHost.open(snapshot.resourceId);
        } else if (typeof quralCatalog?.openToolModal === "function") {
          quralCatalog.openToolModal(snapshot.resourceId);
        }
      }
    } else if (ctx.module === "KAALab" && snapshot.resourceId && check.resourceRecord) {
      const labUI = getLabCatalogUI?.();
      if (typeof labUI?.selectCategory === "function" && check.resourceRecord.categoryId) {
        labUI.selectCategory(check.resourceRecord.categoryId);
      }
      if (typeof labUI?.launchLab === "function") {
        await labUI.launchLab(check.resourceRecord);
      }
    }

    activeHandoff = snapshot;
    return {
      ok: true,
      module: snapshot.module,
      route: snapshot.routeId,
      resourceId: snapshot.resourceId
    };
  }

  async function returnToLesson() {
    if (!activeHandoff) {
      return { ok: false, reason: "no_active_handoff" };
    }
    const snapshot = structuredClone(activeHandoff);
    activeHandoff = null;

    // Close transient target viewers cleanly before restoring presentation overlay
    const labUI = getLabCatalogUI?.();
    labUI?.closeHtmlLabViewer?.();
    const quralCatalog = getQuralCatalog?.();
    quralCatalog?.closeModal?.();
    const quralHost = getQuralHost?.();
    quralHost?.close?.();

    const shell = getShell?.();
    if (typeof shell?.setLanguage === "function" && shell.getLanguage?.() !== snapshot.locale) {
      shell.setLanguage(snapshot.locale);
    }
    if (typeof shell?.setTheme === "function" && shell.getTheme?.() !== snapshot.theme) {
      shell.setTheme(snapshot.theme);
    }
    shell?.switchSection?.("lessons");

    await onResumeLesson?.(snapshot);
    return { ok: true, restored: snapshot };
  }

  function clearHandoff() {
    activeHandoff = null;
  }

  function getActiveHandoff() {
    return activeHandoff ? structuredClone(activeHandoff) : null;
  }

  function isResourceActive(moduleName, resourceId) {
    return validateResource(moduleName, resourceId).ok;
  }

  return Object.freeze({
    openModule,
    returnToLesson,
    clearHandoff,
    getActiveHandoff,
    isResourceActive
  });
}
