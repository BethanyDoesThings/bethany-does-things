(function (global) {
  "use strict";

  const adjectives = [
    "Velvet", "Midnight", "Glass", "Silent", "Paper", "Crimson",
    "Hidden", "Silver", "Forgotten", "Amber", "Phantom", "Winter",
    "Starlight", "Clockwork", "Secret", "Vanishing", "Obsidian", "Ivory"
  ];
  const subjects = [
    "Key", "Orchid", "Lantern", "Compass", "Carousel", "Archive",
    "Alibi", "Masquerade", "Hourglass", "Portrait", "Observatory",
    "Crown", "Cipher", "Blueprint", "Marionette", " keepsake",
    "Labyrinth", "Inheritance"
  ];

  let previous = "";

  function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function generate() {
    let title = "";
    for (let attempt = 0; attempt < 12; attempt += 1) {
      title = randomItem(adjectives) + " " + randomItem(subjects).trim();
      if (title !== previous) break;
    }
    previous = title;
    return title;
  }

  global.MysteryChroniclesOperations = Object.freeze({ generate });
})(window);