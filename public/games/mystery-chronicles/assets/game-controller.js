(function () {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const state = {
    difficulty: "easy",
    selectedCells: new Set(),
    won: false,
    operation: ""
  };

  const sceneMap = byId("scene-map");
  const status = byId("game-status");
  const operationTitle = byId("operation-title");

  function setStatus(message, type) {
    status.textContent = message;
    status.className = "status" + (type ? " " + type : "");
  }

  function renderScene() {
    sceneMap.replaceChildren();
    for (let index = 0; index < 36; index += 1) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "scene-cell";
      cell.dataset.cell = String(index);
      cell.setAttribute("aria-label", "Scene square " + (index + 1));
      cell.setAttribute("aria-pressed", state.selectedCells.has(index) ? "true" : "false");
      cell.textContent = state.selectedCells.has(index) ? "✓" : "";
      if (state.selectedCells.has(index)) cell.classList.add("selected");
      cell.addEventListener("click", () => {
        if (state.selectedCells.has(index)) state.selectedCells.delete(index);
        else state.selectedCells.add(index);
        state.won = false;
        renderScene();
        setStatus(state.selectedCells.size + " scene square(s) selected.");
      });
      sceneMap.append(cell);
    }
  }

  function newPuzzle() {
    state.operation = window.MysteryChroniclesOperations.generate();
    state.selectedCells.clear();
    state.won = false;
    operationTitle.textContent = "“" + state.operation + "”";
    renderScene();
    setStatus("New operation opened. The scene is ready for the next development milestone.");
  }

  function resetPuzzle() {
    state.selectedCells.clear();
    state.won = false;
    renderScene();
    setStatus("The current operation has been reset.");
  }

  function clearSelections() {
    state.selectedCells.clear();
    state.won = false;
    renderScene();
    setStatus("All scene selections have been cleared.");
  }

  function checkPuzzle() {
    setStatus("Puzzle validation is not connected yet. We will add the new rule and solution engine before enabling real answer checking.", "warn");
  }

  function testWinner() {
    state.won = true;
    setStatus("TEST WINNER: the victory state is working. This temporary test button does not validate a real solution.", "good");
  }

  byId("new-puzzle").addEventListener("click", newPuzzle);
  byId("reset-puzzle").addEventListener("click", resetPuzzle);
  byId("clear-selections").addEventListener("click", clearSelections);
  byId("check-puzzle").addEventListener("click", checkPuzzle);
  byId("test-winner").addEventListener("click", testWinner);

  document.querySelectorAll("[data-difficulty]").forEach((button) => {
    button.addEventListener("click", () => {
      state.difficulty = button.dataset.difficulty;
      document.querySelectorAll("[data-difficulty]").forEach((option) => {
        const active = option === button;
        option.classList.toggle("is-active", active);
        option.setAttribute("aria-pressed", active ? "true" : "false");
      });
      setStatus("Difficulty set to " + button.textContent + ". Difficulty-specific generation will be connected to the new engine.");
    });
  });

  const menuButton = document.querySelector(".menu-toggle");
  const navigation = byId("primary-navigation");
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    navigation.classList.toggle("is-open", open);
  });

  newPuzzle();
  renderScene();
})();