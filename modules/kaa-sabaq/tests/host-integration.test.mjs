import test from "node:test";
import assert from "node:assert/strict";
import { createLessonHostAdapter } from "../host-adapter.mjs";
import { createSyntheticLessonPackage } from "./synthetic-fixture.mjs";

const pilotLesson = createSyntheticLessonPackage().lessons[0];

function createTestRig() {
  const calls = [];
  let shellLang = "kaa";
  let shellTheme = "light";
  let activeRoute = "lessons";
  let suspended = null;
  let resumed = null;

  const modules = new Map([
    ["eboard", { id: "eboard", status: "active" }],
    ["tools", { id: "tools", status: "active" }],
    ["visuals", { id: "visuals", status: "active" }],
    ["library", { id: "library", status: "soon" }]
  ]);

  const labs = new Map([
    ["LAB-001", { id: "LAB-001", categoryId: "01-arithmetic", status: "active", file: "modules/kaa-lab/01-arithmetic/LAB-001-natural-numbers.html" }],
    ["LAB-091", { id: "LAB-091", categoryId: "10-solid-geometry", status: "coming-soon", file: null }]
  ]);

  const tools = [
    { id: "QR-012", status: "active", file: "02-math/QR-012.html" },
    { id: "QR-026", status: "soon", file: null }
  ];

  const adapter = createLessonHostAdapter({
    getLessonById: (id) => (id === pilotLesson.id ? pilotLesson : null),
    getModuleRegistry: () => ({ getById: (id) => modules.get(id) || null }),
    getLabRegistry: () => ({ resolveLab: (id) => labs.get(id) || null }),
    getToolsList: () => tools,
    getShell: () => ({
      switchSection: (route) => {
        activeRoute = route;
        calls.push(["switchSection", route]);
      },
      getLanguage: () => shellLang,
      setLanguage: (l) => {
        shellLang = l;
        calls.push(["setLanguage", l]);
      },
      getTheme: () => shellTheme,
      setTheme: (t) => {
        shellTheme = t;
        calls.push(["setTheme", t]);
      }
    }),
    getLabCatalogUI: () => ({
      selectCategory: (cat) => calls.push(["labSelectCategory", cat]),
      launchLab: async (lab) => calls.push(["launchLab", lab.id]),
      closeHtmlLabViewer: () => calls.push(["closeHtmlLabViewer"])
    }),
    getQuralHost: () => ({
      configure: (cfg) => calls.push(["quralHostConfigure", cfg.lang, cfg.theme]),
      open: (id) => calls.push(["quralHostOpen", id]),
      close: () => calls.push(["quralHostClose"])
    }),
    getQuralCatalog: () => ({
      init: () => calls.push(["quralCatalogInit"]),
      closeModal: () => calls.push(["quralCatalogCloseModal"])
    }),
    onSuspendLesson: async (snap) => {
      suspended = snap;
      calls.push(["suspend", snap.lessonId, snap.slideId]);
    },
    onResumeLesson: async (snap) => {
      resumed = snap;
      calls.push(["resume", snap.lessonId, snap.slideId]);
    }
  });

  return {
    adapter,
    calls,
    getRoute: () => activeRoute,
    getLang: () => shellLang,
    getTheme: () => shellTheme,
    getSuspended: () => suspended,
    getResumed: () => resumed
  };
}

const baseCtx = {
  version: 1,
  module: "KAADoska",
  lessonId: "G05-P01-C01-P004",
  slideId: "G05-P01-C01-P004-S08",
  locale: "uz",
  theme: "dark",
  modelState: { digits: [1, 2, 0, 3, 4, 5], total: 120345 },
  reveal: 1,
  resourceId: null
};

test("rejects malformed envelopes, unknown modules, arbitrary URLs, spoofed QR IDs on KAADoska, and inactive resources", async () => {
  const { adapter } = createTestRig();
  assert.equal((await adapter.openModule(null)).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, version: 2 })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, module: "KAAKitap" })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, module: "KAADoska", resourceId: "QR-012" })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, module: "KAALab", resourceId: "https://evil.example/lab.html" })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, module: "KAALab", resourceId: "LAB-091" })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, module: "KAALab", resourceId: "LAB-999" })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, module: "KAAQural", resourceId: "QR-026" })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, module: "KAAQural", resourceId: "QR-999" })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, slideId: "G05-P01-C01-P004-S99" })).ok, false);
  assert.equal((await adapter.openModule({ ...baseCtx, locale: "en" })).ok, false);
  assert.equal(adapter.getActiveHandoff(), null);
});

test("KAADoska, KAAQural (QR-012), and KAALab (LAB-001) launch and return restore exact lesson, slide, locale, theme, modelState, and reveal", async () => {
  for (const [mod, resourceId, expectedRoute] of [
    ["KAADoska", null, "eboard"],
    ["KAAQural", "QR-012", "tools"],
    ["KAALab", "LAB-001", "visuals"]
  ]) {
    const rig = createTestRig();
    const res = await rig.adapter.openModule({ ...baseCtx, module: mod, resourceId });
    assert.equal(res.ok, true);
    assert.equal(rig.getRoute(), expectedRoute);
    assert.equal(rig.getLang(), "uz");
    assert.equal(rig.getTheme(), "dark");
    assert.equal(rig.adapter.getActiveHandoff()?.slideId, "G05-P01-C01-P004-S08");

    const ret = await rig.adapter.returnToLesson();
    assert.equal(ret.ok, true);
    assert.equal(rig.getRoute(), "lessons");
    assert.equal(rig.adapter.getActiveHandoff(), null);
    assert.deepEqual(rig.getResumed(), {
      version: 1,
      module: mod,
      routeId: expectedRoute,
      resourceId,
      lessonId: "G05-P01-C01-P004",
      slideId: "G05-P01-C01-P004-S08",
      locale: "uz",
      theme: "dark",
      modelState: { digits: [1, 2, 0, 3, 4, 5], total: 120345 },
      reveal: 1
    });
  }
});
