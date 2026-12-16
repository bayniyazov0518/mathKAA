const loc = (base) => ({
  kaa: `${base} (KAA)`,
  uz: `${base} (UZ)`,
  ru: `${base} (RU)`
});

export function createSyntheticLessonPackage() {
  const slideTemplates = [
    "T01_TITLE_OBJECTIVES",
    "T02_INTRO_DISCUSSION",
    "T03_VISUAL_CONCEPT",
    "T04_DEFINITION_RULE",
    "T05_WORKED_EXAMPLE",
    "T06_ERROR_ANALYSIS",
    "T07_INTERACTIVE_MODEL",
    "T08_REAL_LIFE_APPLICATION",
    "T09_INTERACTIVE_EXERCISE",
    "T10_VIRTUAL_LAB_ACTIVITY",
    "T11_KNOWLEDGE_CHECK_SUMMARY",
    "T12_HOMEWORK_REFERENCES"
  ];

  const slides = slideTemplates.map((template, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const slide = {
      slideId: `G05-P01-C01-P004-S${num}`,
      order: idx + 1,
      template,
      cpaPhase: idx < 2 ? "concrete" : idx < 6 ? "pictorial" : "abstract",
      rubric: null,
      sourceTrace: {
        origin: "mathkaa_supplementary",
        printedPages: [4, 7],
        pdfPages1Based: [8, 11],
        exerciseRef: null,
        workbookRef: null,
        companionId: null
      },
      i18n: {
        heading: loc(`Synthetic slide ${num}`),
        bullets: {
          kaa: ["Synthetic point 1", "Synthetic point 2"],
          uz: ["Sintetik band 1", "Sintetik band 2"],
          ru: ["Синтетический пункт 1", "Синтетический пункт 2"]
        }
      },
      mathData: { sampleValue: 100000 + idx },
      teacherGuidance: loc(`Teacher note ${num}`),
      expectedStudentAction: loc(`Student action ${num}`)
    };

    if (idx === 2) {
      slide.model = {
        modelId: "MOD-NUM-DISCS",
        version: "1.0.0",
        initialParams: { mode: "skip_count", denomination: 100000, count: 4, value: 400000 }
      };
    }

    if (idx === 9) {
      slide.interactiveItems = [
        {
          itemId: "syn-num-1",
          kind: "numeric_exact",
          prompt: loc("Compute 100000 + 2345"),
          mathExpression: "100000 + 2345",
          expectedAnswer: 102345
        },
        {
          itemId: "syn-num-2",
          kind: "numeric_exact",
          prompt: loc("Compute 500000 - 10000"),
          mathExpression: "500000 - 10000",
          expectedAnswer: 490000
        }
      ];
    }

    if (idx === 10) {
      slide.interactiveItems = [
        {
          itemId: "syn-mcq-1",
          kind: "multiple_choice",
          prompt: loc("Select the expanded form for 120030"),
          options: [loc("120000 + 30"), loc("1200 + 30"), loc("100000 + 230")],
          expectedAnswer: 0
        }
      ];
    }

    return slide;
  });

  return {
    schemaVersion: "1.0.0",
    packageType: "pilot_single_topic",
    grade: 5,
    part: 1,
    chapterId: "G05-P01-C01",
    chapterTitles: loc("Synthetic Chapter 1"),
    textbookRefs: {
      kaa: "TB-G05-P01-KAA-2024",
      uz: "TB-G05-P01-UZ-2024",
      ru: "TB-G05-P01-RU-2024"
    },
    lessons: [
      {
        id: "G05-P01-C01-P004",
        grade: 5,
        part: 1,
        chapterId: "G05-P01-C01",
        topicOrder: 1,
        titles: loc("Synthetic Engine Verification Lesson"),
        printedPages: [4, 7],
        pdfPages1Based: [8, 11],
        pdfPages0Based: [7, 10],
        workbookRef: null,
        status: {
          contentReadiness: "authored",
          mathematicalQa: "passed",
          localizationQa: "passed",
          publication: "draft"
        },
        objectives: {
          kaa: ["Synthetic objective 1", "Synthetic objective 2"],
          uz: ["Sintetik maqsad 1", "Sintetik maqsad 2"],
          ru: ["Синтетическая цель 1", "Синтетическая цель 2"]
        },
        slides
      }
    ]
  };
}
