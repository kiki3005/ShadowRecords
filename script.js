const searchInput = document.getElementById("case-search");
const searchMessage = searchInput ? searchInput.nextElementSibling : null;

const allCaseCards = document.querySelectorAll("[data-case-card]");
const cardContainer = allCaseCards[0]?.parentElement;

const caseCards = cardContainer
  ? Array.from(cardContainer.children).filter(function (card) {
      return card.matches("[data-case-card]");
    })
  : Array.from(allCaseCards);
if (searchInput) {
  searchInput.addEventListener("input", function (event) {
    const searchText = event.target.value.toLowerCase().trim();
    let visibleCount = 0;

    caseCards.forEach(function (card) {
      const caseText = card.textContent.toLowerCase();

      if (caseText.includes(searchText)) {
        card.style.display = "";
        visibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    // Update the search message
    searchMessage.textContent = visibleCount + " investigation(s) found.";
  });

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input"));
    }
  });
}
// ---------- Favourite Cases ----------
let favoriteCases = JSON.parse(localStorage.getItem("favoriteCases")) || [];
function renderFavorites() {
  caseCards.forEach(function (card) {
    const caseTitle = card.querySelector("h3").textContent;
    const favoriteButton = card.querySelector(".favorite-btn");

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
}

if (cardContainer) {
  cardContainer.addEventListener("click", function (event) {
    const button = event.target.closest('[data-action="favorite"]');

    if (!button) return;

    const caseTitle = button.dataset.caseTitle;

    if (favoriteCases.includes(caseTitle)) {
      favoriteCases = favoriteCases.filter(function (item) {
        return item !== caseTitle;
      });
    } else {
      favoriteCases.push(caseTitle);
    }

    localStorage.setItem("favoriteCases", JSON.stringify(favoriteCases));

    renderFavorites();
  });
}

renderFavorites();

// ---------- Investigation Notes ----------

const noteForm = document.getElementById("note-form");
const notesList = document.getElementById("notes-list");
const noteMessage = document.getElementById("note-message");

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
    const deleteButton = noteCopy.querySelector("button");

    noteContent.textContent = note.caseName + ": " + note.text;

    deleteButton.dataset.noteId = note.id;
    deleteButton.dataset.action = "delete-note";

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

    const newNote = {
      id: Date.now(),
      caseName: caseName,
      text: noteText,
    };

    investigationNotes.push(newNote);

    localStorage.setItem(
      "investigationNotes",
      JSON.stringify(investigationNotes),
    );

    renderNotes();

    noteMessage.textContent = "Your note was saved successfully!";

    noteForm.reset();
  });
}
if (notesList) {
  notesList.addEventListener("click", function (event) {
    const button = event.target.closest('[data-action="delete-note"]');

    if (!button) return;

    const noteId = Number(button.dataset.noteId);

    investigationNotes = investigationNotes.filter(function (note) {
      return note.id !== noteId;
    });

    localStorage.setItem(
      "investigationNotes",
      JSON.stringify(investigationNotes),
    );

    button.closest("li").remove();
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
