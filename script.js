const searchInput = document.getElementById("case-search");
const searchMessage = document.getElementById("search-message");

const statusFilter = document.getElementById("status-filter");
const numberFilter = document.getElementById("number-filter");
const resetFilters = document.getElementById("reset-filters");

const caseCards = Array.from(document.querySelectorAll("[data-case-card]"));

const cardContainer = caseCards[0]?.parentElement;

function filterCases() {
  const searchText = searchInput.value.toLowerCase().trim();
  const selectedStatus = statusFilter.value;
  const selectedNumber = numberFilter.value;

  let visibleCount = 0;

  caseCards.forEach(function (card) {
    const caseText = card.textContent.toLowerCase();
    const caseNumber = card.querySelector(".case-number").textContent;
    const isSolved = caseNumber.includes("SOLVED");
    const numberMatch = caseNumber.includes(selectedNumber);

    const searchMatch = caseText.includes(searchText);

    const statusMatch =
      selectedStatus === "all" ||
      (selectedStatus === "open" && !isSolved) ||
      (selectedStatus === "solved" && isSolved);

    const matches =
      searchMatch && statusMatch && (selectedNumber === "all" || numberMatch);

    card.style.display = matches ? "" : "none";

    if (matches) {
      visibleCount++;
    }
  });

  searchMessage.textContent = visibleCount + " investigation(s) found.";
}

if (searchInput && statusFilter && numberFilter) {
  searchInput.addEventListener("input", filterCases);
  statusFilter.addEventListener("change", filterCases);
  numberFilter.addEventListener("change", filterCases);

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      searchInput.value = "";
      filterCases();
    }
  });
}

if (resetFilters) {
  resetFilters.addEventListener("click", function () {
    searchInput.value = "";
    statusFilter.value = "all";
    numberFilter.value = "all";

    filterCases();
  });
}

if (searchInput && statusFilter && numberFilter) {
  filterCases();
}

// ---------- Favourite Cases ----------

let favoriteCases = JSON.parse(localStorage.getItem("favoriteCases")) || [];

const favoritesList = document.getElementById("favorites-list");

function renderFavorites() {
  // Update the original favorite buttons
  caseCards.forEach(function (card) {
    const caseTitle = card.querySelector("h3").textContent;
    const favoriteButton = card.querySelector(".favorite-btn");
    if (!favoriteButton) return;

    const isFavorite = favoriteCases.includes(caseTitle);

    favoriteButton.dataset.caseTitle = caseTitle;

    favoriteButton.textContent = isFavorite
      ? "★ Remove from Favorites"
      : "☆ Add to Favorites";

    if (isFavorite) {
      favoriteButton.classList.add("is-favorite");
    } else {
      favoriteButton.classList.remove("is-favorite");
    }

    favoriteButton.setAttribute("aria-pressed", isFavorite);
  });

  // Display favorite cases in the Favorites section
  if (!favoritesList) return;

  favoritesList.textContent = "";

  if (favoriteCases.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "No favorite cases yet. Add some cases!";
    favoritesList.append(emptyMessage);
    return;
  }

  favoriteCases.forEach(function (caseTitle) {
    const matchingCard = caseCards.find(function (card) {
      return card.querySelector("h3").textContent === caseTitle;
    });

    if (matchingCard) {
      const favoriteCard = matchingCard.cloneNode(true);
      favoritesList.append(favoriteCard);
    }
  });
}

// Handle clicks on original case cards
if (cardContainer) {
  cardContainer.addEventListener("click", function (event) {
    const button = event.target.closest('[data-action="favorite"]');

    if (!button) return;

    const caseTitle = button.dataset.caseTitle;

    if (favoriteCases.includes(caseTitle)) {
      favoriteCases = favoriteCases.filter(function (item) {
        return item !== caseTitle;
      });
      showToast("Case removed from Favorites!");
    } else {
      favoriteCases.push(caseTitle);
      showToast("Case added to Favorites!");
    }

    localStorage.setItem("favoriteCases", JSON.stringify(favoriteCases));

    renderFavorites();
  });
}

// Handle clicks inside the Favorites section
if (favoritesList) {
  favoritesList.addEventListener("click", function (event) {
    const button = event.target.closest('[data-action="favorite"]');

    if (!button) return;

    const caseTitle = button.dataset.caseTitle;

    favoriteCases = favoriteCases.filter(function (item) {
      return item !== caseTitle;
    });

    localStorage.setItem("favoriteCases", JSON.stringify(favoriteCases));

    showToast("Case removed from Favorites!");

    renderFavorites();
  });
}

renderFavorites();

// ---------- Investigation Notes ----------

const noteForm = document.getElementById("note-form");
const notesList = document.getElementById("notes-list");
const noteMessage = document.getElementById("note-message");
const deleteModal = document.getElementById("delete-modal");
let editingNoteId = null;
const cancelDelete = document.getElementById("cancel-delete");
const confirmDelete = document.getElementById("confirm-delete");

let selectedNoteId = null;
const toast = document.getElementById("toast");

let toastTimer;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 3000);
}
let investigationNotes =
  JSON.parse(localStorage.getItem("investigationNotes")) || [];

function renderNotes() {
  if (!notesList) return;
  const noteTemplate = document.getElementById("note-template");
  if (!noteTemplate) return;

  notesList.textContent = "";
  if (investigationNotes.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.textContent = "No notes saved yet.";
    notesList.append(emptyMessage);
    return;
  }

  investigationNotes.forEach(function (note) {
    const noteCopy = noteTemplate.content.cloneNode(true);

    const noteContent = noteCopy.querySelector(".note-content");
    const editButton = noteCopy.querySelector('[data-action="edit-note"]');
    const deleteButton = noteCopy.querySelector('[data-action="delete-note"]');

    noteContent.textContent = note.caseName + ": " + note.text;

    deleteButton.dataset.noteId = note.id;
    deleteButton.dataset.action = "delete-note";
    editButton.dataset.noteId = note.id;

    notesList.append(noteCopy);
  });
}
if (noteForm) {
  noteForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const formData = new FormData(noteForm);

    const caseName = formData.get("case");
    const noteText = formData.get("note").trim();

    if (!caseName || !noteText) {
      noteMessage.textContent = "Please complete all fields.";
      return;
    }

    if (editingNoteId !== null) {
      // Update the existing note
      const noteToUpdate = investigationNotes.find(function (note) {
        return note.id === editingNoteId;
      });

      if (!noteToUpdate) return;

      noteToUpdate.caseName = caseName;
      noteToUpdate.text = noteText;
    } else {
      // Create a new note
      const newNote = {
        id: Date.now(),
        caseName: caseName,
        text: noteText,
      };

      investigationNotes.push(newNote);
    }

    localStorage.setItem(
      "investigationNotes",
      JSON.stringify(investigationNotes),
    );

    renderNotes();

    if (editingNoteId !== null) {
      noteMessage.textContent = "Your note was updated successfully!";
      showToast("Note updated successfully!");
    } else {
      noteMessage.textContent = "Your note was saved successfully!";
      showToast("Note saved successfully!");
    }

    editingNoteId = null;

    noteForm.reset();
  });
}

if (notesList) {
  notesList.addEventListener("click", function (event) {
    const button = event.target.closest(
      '[data-action="edit-note"], [data-action="delete-note"]',
    );

    if (!button) return;

    const noteId = Number(button.dataset.noteId);

    if (button.dataset.action === "edit-note") {
      const noteToEdit = investigationNotes.find(function (note) {
        return note.id === noteId;
      });

      if (!noteToEdit) return;

      editingNoteId = noteId;

      noteForm.elements["case"].value = noteToEdit.caseName;
      noteForm.elements["note"].value = noteToEdit.text;

      noteForm.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      noteMessage.textContent = "Editing your note...";

      return;
    }

    if (button.dataset.action === "delete-note") {
      selectedNoteId = noteId;
      deleteModal.hidden = false;
    }
  });
}

// Cancel deletion
if (cancelDelete && deleteModal) {
  cancelDelete.addEventListener("click", function () {
    deleteModal.hidden = true;
    selectedNoteId = null;
  });
}

// Confirm deletion
if (confirmDelete && deleteModal) {
  confirmDelete.addEventListener("click", function () {
    if (selectedNoteId === null) return;

    investigationNotes = investigationNotes.filter(function (note) {
      return note.id !== selectedNoteId;
    });

    localStorage.setItem(
      "investigationNotes",
      JSON.stringify(investigationNotes),
    );

    renderNotes();
    showToast("Note deleted successfully!");

    deleteModal.hidden = true;
    selectedNoteId = null;
  });
}

renderNotes();

// ---------- Dark / Light Mode ----------

const themeButton = document.getElementById("theme-toggle");

let isLightMode = localStorage.getItem("theme") === "light";

function applyTheme() {
  document.body.classList.toggle("light-mode", isLightMode);

  if (isLightMode) {
    document.body.style.backgroundColor = "#f5efff";
    document.body.style.color = "#241832";

    if (themeButton) {
      themeButton.textContent = "🌙 Switch to Dark Mode";
    }
  } else {
    document.body.style.backgroundColor = "#171717";
    document.body.style.color = "#f5f0e8";

    if (themeButton) {
      themeButton.textContent = "☀️ Switch to Light Mode";
    }
  }

  if (themeButton) {
    themeButton.setAttribute("aria-pressed", isLightMode);
  }

  localStorage.setItem("theme", isLightMode ? "light" : "dark");
}

if (themeButton) {
  themeButton.addEventListener("click", function () {
    isLightMode = !isLightMode;
    applyTheme();
  });
}

applyTheme();

// ----------- Interactive Evidence Board -----------

const evidenceCards = document.querySelectorAll(".evidence-card");
const evidenceDetails = document.getElementById("evidence-details");

const evidenceInfo = {
  "Wet Footprint": {
    title: "Wet Footprint — East Corridor",
    description:
      "A muddy print points toward the reading room. It may reveal how someone entered the library during the storm.",
  },

  "Blue Thread": {
    title: "Blue Thread — Display Case",
    description:
      "A short piece of blue fabric was caught on the display case hinge. It may connect someone to the scene.",
  },

  "Power Log": {
    title: "Power Log — Library Records",
    description:
      "The power failed between 9:12 PM and 9:18 PM. This six-minute gap may be important to the investigation.",
  },
};

evidenceCards.forEach(function (card) {
  card.addEventListener("click", function () {
    const evidenceName = card.querySelector("strong").textContent.trim();
    const evidence = evidenceInfo[evidenceName];

    if (evidence) {
      evidenceDetails.innerHTML = `
        <h3>${evidence.title}</h3>
        <p>${evidence.description}</p>
      `;
    }
  });
});
// ---------- Submit Your Theory ----------

const theoryForm = document.getElementById("theory-form");
const theoryMessage = document.getElementById("theory-message");
const emailInput = document.getElementById("email");

if (emailInput) {
  emailInput.addEventListener("invalid", function (event) {
    event.preventDefault();
    theoryMessage.textContent = "Please enter a valid email address.";
  });

  emailInput.addEventListener("input", function () {
    theoryMessage.textContent = "";
  });
}

if (theoryForm) {
  theoryForm.addEventListener("submit", function (event) {
    if (!theoryForm.querySelector('input[name="suspect"]:checked')) {
      event.preventDefault();

      theoryMessage.textContent = "Please select a suspect first.";

      const firstDetails = theoryForm.querySelector("details");
      firstDetails.open = true;

      firstDetails.querySelector('input[name="suspect"]').focus();

      return;
    }
    event.preventDefault();

    theoryMessage.textContent =
      "Your theory has been submitted successfully! Good detective work.";

    theoryMessage.style.color = "#6b2ca3";

    theoryForm.reset();
  });
}
// ---------- Interactive Evidence Boards ----------

const evidenceData = {
  "manuscript-map": [
    "A muddy print points toward the reading room.",
    "A short piece of blue fabric was caught on the display case hinge.",
    "The power failed between 9:12 PM and 9:18 PM.",
  ],

  "painting-map": [
    "The window latch has no sign of damage.",
    "Dust outlines a different position on the wall.",
    "The paint fleck matches the portrait's dark red frame.",
  ],

  "violin-map": [
    "The footprints at the side entrance lead toward the loading door.",
    "The instrument case was left open beside the backstage instrument room.",
    "The delivery cart's sign-out time is missing from the log.",
  ],

  "lighthouse-map": [
    "The print on the coastal path points toward the lighthouse.",
    "A piece of glass is missing from the signal lamp.",
    "A midnight signal was recorded on the same night.",
  ],

  "museum-map": [
    "The display case lock has no scratch marks.",
    "The spare key is missing from the security office.",
    "One visitor passed the gallery twice.",
  ],

  "forest-map": [
    "The footprints continue from the cabin path toward the river.",
    "A torn piece of blue fabric is caught on the river bridge railing.",
    "The campfire was still warm when the ranger arrived.",
  ],
};
// Handle clicks on evidence cards

const evidenceBoards = document.querySelectorAll(".evidence-board");

evidenceBoards.forEach(function (board) {
  board.addEventListener("click", function (event) {
    const clickedCard = event.target.closest(".evidence-card");

    if (!clickedCard) return;

    const caseSection = board.closest(".case-map");
    const caseEvidence = evidenceData[caseSection.id];

    const cards = Array.from(
      board.querySelectorAll(".evidence-card")
    );

    const cardIndex = cards.indexOf(clickedCard);

    const detailsBox = board.querySelector(".evidence-details");

    detailsBox.textContent = caseEvidence[cardIndex];
  });
});


const suspectAnalysis = {
  "manuscript-map": [
    {
      name: "Clara Voss",
      access: "She knew the display case had a faulty hinge.",
      connection: "She is the library archivist.",
      question: "Did her knowledge of the faulty hinge give her an opportunity?"
    },
    {
      name: "Dr. Elias Reed",
      access: "He had requested access to the manuscript.",
      connection: "He showed interest in the manuscript earlier that evening.",
      question: "Why did he request access before the disappearance?"
    },
    {
      name: "Morgan Vale",
      access: "He was responsible for checking the library during the blackout.",
      connection: "He was on duty during the power outage.",
      question: "Can he explain the security gap during the blackout?"
    }
  ],

  "painting-map": [
    {
      name: "Elena Ward",
      access: "She has the keys to every gallery room.",
      connection: "She is the gallery curator.",
      question: "Was the gallery accessed using one of her keys?"
    },
    {
      name: "Jonas Bell",
      access: "He worked near the portrait earlier that evening.",
      connection: "He is the portrait restorer.",
      question: "What work did he perform near the portrait?"
    },
    {
      name: "Ruth Hale",
      access: "She was alone in the gallery after closing.",
      connection: "She is the night guard.",
      question: "What did she observe while guarding the gallery?"
    }
  ],

  "violin-map": [
    {
      name: "Marco Bell",
      access: "He was the last performer to handle the instrument.",
      connection: "He is the violinist.",
      question: "When did he last handle the violin?"
    },
    {
      name: "Sylvie Cross",
      access: "She could move freely between the stage and backstage rooms.",
      connection: "She is the stage manager.",
      question: "Did she notice anything unusual backstage?"
    },
    {
      name: "Peter Shaw",
      access: "He was checking equipment near the side entrance.",
      connection: "He is the concert technician.",
      question: "What was he doing near the side entrance?"
    }
  ],

  "lighthouse-map": [
    {
      name: "Harold Pike",
      access: "He knows how to operate the lighthouse signal equipment.",
      connection: "He is the harbor keeper.",
      question: "Did he operate or inspect the signal equipment that night?"
    },
    {
      name: "Nora Finch",
      access: "Her boat was seen near North Point after midnight.",
      connection: "She is a fisher.",
      question: "Why was her boat near North Point after midnight?"
    },
    {
      name: "Cal Reed",
      access: "He had been taking pictures near the coastal path.",
      connection: "He is a photographer.",
      question: "Did his photographs capture anything related to the signal?"
    }
  ],

  "museum-map": [
    {
      name: "Vivian Stone",
      access: "She can open the diamond display case.",
      connection: "She is the museum curator.",
      question: "Was the display case opened with her access?"
    },
    {
      name: "Leon Park",
      access: "He carries the keys to the security office.",
      connection: "He is the security guard.",
      question: "Does the missing spare key appear in his records?"
    },
    {
      name: "Arthur Wynn",
      access: "He studied the diamond closely during his visit.",
      connection: "He is a collector.",
      question: "Why did he study the diamond so closely?"
    }
  ],

  "forest-map": [
    {
      name: "June Moss",
      access: "She knows every path around the cabin.",
      connection: "She owns the cabin.",
      question: "Did she recognize the footprints near the cabin?"
    },
    {
      name: "Ranger Cole",
      access: "He carries a map of the forest trails.",
      connection: "He is the park ranger.",
      question: "What did he discover when he arrived at the scene?"
    },
    {
      name: "Sam Alder",
      access: "He was seen near the river bridge that night.",
      connection: "He is a camper.",
      question: "Why was he near the river bridge that night?"
    }
  ]
};


// ---------- Suspect Comparison ----------

document.querySelectorAll(".suspect-comparison").forEach(function (comparison) {
  const compareButton = comparison.querySelector(".compare-suspects");

  compareButton.addEventListener("click", function () {
    const first = comparison.querySelector(".suspect-one").value;
    const second = comparison.querySelector(".suspect-two").value;
    const result = comparison.querySelector(".comparison-result");

    const caseSection = comparison.closest(".case-map");
    const suspects = suspectAnalysis[caseSection.id];

    if (first === "" || second === "") {
      result.textContent = "Please select two suspects.";
      return;
    }

    if (first === second) {
      result.textContent = "Please choose two different suspects.";
      return;
    }

    const firstSuspect = suspects[Number(first)];
    const secondSuspect = suspects[Number(second)];

    result.textContent = "";

    const table = document.createElement("table");
    table.className = "comparison-table";

    const heading = document.createElement("tr");

    ["Comparison", firstSuspect.name, secondSuspect.name].forEach(function (value) {
      const cell = document.createElement("th");
      cell.textContent = value;
      heading.append(cell);
    });

    table.append(heading);

    const rows = [
      ["Known Access", firstSuspect.access, secondSuspect.access],
      ["Case Connection", firstSuspect.connection, secondSuspect.connection],
      ["Investigation Question", firstSuspect.question, secondSuspect.question]
    ];

    rows.forEach(function (rowData) {
      const row = document.createElement("tr");

      rowData.forEach(function (value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      });

      table.append(row);
    });

    result.append(table);
  });
});

// ---------- Case Progress Tracker ----------

document.querySelectorAll(".case-progress").forEach(function (tracker) {
  const caseSection = tracker.closest(".case-map");

  if (!caseSection) return;

  const checkboxes = tracker.querySelectorAll(
    '.progress-tasks input[type="checkbox"]'
  );

  const progressText = tracker.querySelector(".progress-text");
  const progressCount = tracker.querySelector(".progress-count");
  const progressFill = tracker.querySelector(".progress-fill");

  const storageKey = "caseProgress-" + caseSection.id;

  const savedProgress = JSON.parse(
    localStorage.getItem(storageKey) || "[]"
  );

  checkboxes.forEach(function (checkbox) {
    checkbox.checked = savedProgress.includes(checkbox.value);
  });

  function updateProgress() {
    const completed = tracker.querySelectorAll(
      '.progress-tasks input[type="checkbox"]:checked'
    ).length;

    const total = checkboxes.length;
    const percentage = Math.round((completed / total) * 100);

    progressText.textContent = percentage + "%";
    progressCount.textContent =
      completed + " of " + total + " tasks completed";

    progressFill.style.width = percentage + "%";

    const checkedTasks = Array.from(checkboxes)
      .filter(function (checkbox) {
        return checkbox.checked;
      })
      .map(function (checkbox) {
        return checkbox.value;
      });

    localStorage.setItem(storageKey, JSON.stringify(checkedTasks));
  }

  checkboxes.forEach(function (checkbox) {
    checkbox.addEventListener("change", updateProgress);
  });

  updateProgress();
});
