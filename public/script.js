
const API_URL = "/api/entries";

let entries = [];
let currentFilter = "All";
let editingEntryId = null;

// HTML elements
const entriesContainer = document.getElementById("entriesContainer");
const entryModal = document.getElementById("entryModal");
const entryForm = document.getElementById("entryForm");

const addEntryBtn = document.getElementById("addEntryBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const searchInput = document.getElementById("searchInput");

const totalEntries = document.getElementById("totalEntries");
const averageRating = document.getElementById("averageRating");
const screenEntries = document.getElementById("screenEntries");
const otherEntries = document.getElementById("otherEntries");

// Category icons
const categoryIcons = {
    "Movie": "🎬",
    "TV Show": "📺",
    "Book": "📖",
    "Video Game": "🎮"
};

// LOAD ENTRIES
async function loadEntries() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load entries.");
        }

        entries = await response.json();

        displayEntries();
        updateStatistics();

    } catch (error) {
        console.error(error);
        entriesContainer.textContent = "Unable to load your journal entries. Please check your server.";
    }
}

// DISPLAY ENTRIES
function displayEntries() {
    entriesContainer.innerHTML = "";

    const searchTerm = searchInput.value.toLowerCase();

    const filteredEntries = entries.filter(entry => {
        const matchesCategory =
            currentFilter === "All" || entry.mediaType === currentFilter;

        const matchesSearch =
            entry.title.toLowerCase().includes(searchTerm) ||
            (entry.review || "").toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    if (filteredEntries.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No journal entries found. Add your first memory!";
        entriesContainer.appendChild(message);
        return;
    }

    filteredEntries.forEach(entry => {
        const card = document.createElement("article");
        card.className = "entry-card";

        const visual = document.createElement("div");
        visual.className = "entry-visual " + getCategoryClass(entry.mediaType);

        const icon = document.createElement("span");
        icon.textContent = categoryIcons[entry.mediaType] || "✨";
        visual.appendChild(icon);

        const content = document.createElement("div");
        content.className = "entry-content";

        const category = document.createElement("span");
        category.className = "entry-category";
        category.textContent = entry.mediaType;

        const title = document.createElement("h3");
        title.textContent = entry.title;

        const rating = document.createElement("div");
        rating.className = "entry-rating";
        rating.textContent = "★".repeat(Number(entry.rating)) +
            "☆".repeat(5 - Number(entry.rating));

        const review = document.createElement("p");
        review.className = "entry-review";
        review.textContent = entry.review || "No review added.";

        const date = document.createElement("p");
        date.className = "entry-date";
        date.textContent = formatDate(entry.dateExperienced);

        const actions = document.createElement("div");
        actions.className = "entry-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.addEventListener("click", () => editEntry(entry));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", () => deleteEntry(entry._id));

        actions.append(editButton, deleteButton);
        content.append(category, title, rating, review, date, actions);
        card.append(visual, content);

        entriesContainer.appendChild(card);
    });
}

// CATEGORY CLASS
function getCategoryClass(mediaType) {
    const classes = {
        "Movie": "movie",
        "TV Show": "tv",
        "Book": "book",
        "Video Game": "game"
    };

    return classes[mediaType] || "";
}

// FORMAT DATE
function formatDate(dateString) {
    if (!dateString) return "";

    return new Date(dateString).toLocaleDateString("en-CA", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

// UPDATE DASHBOARD STATISTICS
function updateStatistics() {
    totalEntries.textContent = entries.length;

    if (entries.length === 0) {
        averageRating.textContent = "—";
    } else {
        const totalRating = entries.reduce(
            (sum, entry) => sum + Number(entry.rating), 0
        );

        averageRating.textContent =
            (totalRating / entries.length).toFixed(1);
    }

    const screenCount = entries.filter(entry =>
        entry.mediaType === "Movie" || entry.mediaType === "TV Show"
    ).length;

    const otherCount = entries.filter(entry =>
        entry.mediaType === "Book" || entry.mediaType === "Video Game"
    ).length;

    screenEntries.textContent = screenCount;
    otherEntries.textContent = otherCount;
}

// OPEN NEW ENTRY MODAL
addEntryBtn.addEventListener("click", () => {
    editingEntryId = null;
    entryForm.reset();

    document.getElementById("modalTitle").textContent = "Add a Memory";
    document.getElementById("saveEntryBtn").textContent = "Save Entry";

    entryModal.classList.add("show");
});

// CLOSE MODAL
closeModalBtn.addEventListener("click", closeModal);

function closeModal() {
    entryModal.classList.remove("show");
    entryForm.reset();
    editingEntryId = null;
}

// EDIT ENTRY
function editEntry(entry) {
    editingEntryId = entry._id;

    document.getElementById("modalTitle").textContent = "Edit Memory";
    document.getElementById("saveEntryBtn").textContent = "Update Entry";

    document.getElementById("title").value = entry.title;
    document.getElementById("mediaType").value = entry.mediaType;
    document.getElementById("rating").value = entry.rating;
    document.getElementById("dateExperienced").value =
        new Date(entry.dateExperienced).toISOString().split("T")[0];
    document.getElementById("review").value = entry.review || "";

    entryModal.classList.add("show");
}

// SAVE OR UPDATE ENTRY
entryForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const entryData = {
        title: document.getElementById("title").value.trim(),
        mediaType: document.getElementById("mediaType").value,
        rating: Number(document.getElementById("rating").value),
        dateExperienced: document.getElementById("dateExperienced").value,
        review: document.getElementById("review").value.trim()
    };

    try {
        const url = editingEntryId
            ? `${API_URL}/${editingEntryId}`
            : API_URL;

        const method = editingEntryId ? "PUT" : "POST";

        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(entryData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || "Could not save entry.");
        }

        closeModal();
        await loadEntries();

    } catch (error) {
        alert(error.message);
    }
});

// DELETE ENTRY
async function deleteEntry(id) {
    if (!confirm("Are you sure you want to delete this journal entry?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not delete entry.");
        }

        await loadEntries();

    } catch (error) {
        alert(error.message);
    }
}

// SEARCH
searchInput.addEventListener("input", displayEntries);

// FILTER BY CATEGORY
document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(filterButton => {
            filterButton.classList.remove("active");
        });

        button.classList.add("active");
        displayEntries();
    });
});

// INITIALIZE APP
loadEntries();
