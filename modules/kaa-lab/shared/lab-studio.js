(function () {
  "use strict";
  function setupTabs(container) {
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    function select(tab) {
      for (const button of tabs) {
        const active = button === tab;
        button.setAttribute("aria-selected", String(active));
        button.tabIndex = active ? 0 : -1;
        document.getElementById(button.getAttribute("aria-controls")).hidden = !active;
      }
    }
    tabs.forEach((tab, i) => {
      tab.onclick = () => select(tab);
      tab.onkeydown = event => {
        const next = { ArrowRight: (i+1)%tabs.length, ArrowLeft: (i+tabs.length-1)%tabs.length, Home: 0, End: tabs.length-1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(tabs[next]);
        tabs[next].focus();
      };
    });
  }

  function download(name, type, content) {
    const blob = content instanceof Blob ? content : new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function assessment(container, questions, onProgress) {
    const answers = new Map();
    return function render(language) {
      const focus = document.activeElement?.id;
      container.replaceChildren(...questions[language].map(([prompt, options, correct, explanation], i) => {
        const card = document.createElement("section");
        card.className = "studio-quiz-card";
        const heading = document.createElement("h3");
        heading.id = "question-" + i;
        heading.textContent = prompt;
        const group = document.createElement("div");
        group.className = "studio-choices";
        group.setAttribute("role", "radiogroup");
        group.setAttribute("aria-labelledby", heading.id);
        const feedback = document.createElement("p");
        feedback.setAttribute("role", "status");
        const showFeedback = selection => {
          feedback.textContent = selection === undefined ? "" : (selection === correct ? "✓ " : "✗ ") + explanation;
        };
        options.forEach((option, choice) => {
          const label = document.createElement("label");
          const input = document.createElement("input");
          input.type = "radio";
          input.name = heading.id;
          input.id = heading.id + "-" + choice;
          input.checked = answers.get(i) === choice;
          input.onchange = () => {
            answers.set(i, choice);
            showFeedback(choice);
            onProgress(answers.size, questions[language].length);
          };
          label.append(input, document.createTextNode(option));
          group.append(label);
        });
        showFeedback(answers.get(i));
        card.append(heading, group, feedback);
        return card;
      }));
      if (focus?.startsWith("question-")) document.getElementById(focus)?.focus();
      onProgress(answers.size, questions[language].length);
    };
  }
  window.KAALabStudio = { setupTabs, assessment, download };
})();
