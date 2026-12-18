
// ========================================
// 1. SELECT HTML ELEMENTS
// ========================================

const recordsContainer = document.getElementById("records-container");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const sortSelect = document.getElementById("sort-select");
const favouritesOnly = document.getElementById("favourites-only");

const totalRecords = document.getElementById("total-records");
const averageFee = document.getElementById("average-fee");
const totalCategories = document.getElementById("total-categories");

// ========================================
// 2. APPLICATION DATA
// ========================================

let records = [];
let reports = [];

let favourites = JSON.parse(
    localStorage.getItem("favourites") || "[]"
);

// ========================================
// 3. LOAD DATA USING FETCH()
// ========================================

async function loadRecords() {
    try {
        const response = await fetch("data.json");

        if (!response.ok) {
            throw new Error("Unable to load collection data.");
        }

        records = await response.json();

        if (!Array.isArray(records)) {
            throw new Error("The data file must contain an array.");
        }

        createCategoryOptions();
        displayRecords();
    } catch (error) {
        recordsContainer.innerHTML =
            `<p class="error-message">
                Collection information could not be loaded.
                Please try again later.
            </p>`;

        console.error(error);
    }
}

// ========================================
// 4. CREATE CATEGORY OPTIONS
// ========================================

function createCategoryOptions() {
    const categories = [
        ...new Set(records.map(record => record.category))
    ];

    categoryFilter.innerHTML =
        '<option value="all">All Categories</option>' +
        categories.map(category =>
            `<option value="${category}">${category}</option>`
        ).join("");
}

// ========================================
// 5. DISPLAY RECORD CARDS
// ========================================

function displayRecords() {
    const searchText = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    let filteredRecords = records.filter(record => {
        const matchesSearch =
            record.name.toLowerCase().includes(searchText) ||
            record.area.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            record.category === selectedCategory;

        const matchesFavourite =
            !favouritesOnly.checked ||
            favourites.includes(record.id);

        return matchesSearch &&
            matchesCategory &&
            matchesFavourite;
    });

    // Sort records by numeric fee
    filteredRecords.sort((a, b) => {
        return sortSelect.value === "ascending"
            ? a.fee - b.fee
            : b.fee - a.fee;
    });

    // Create HTML using map()
    recordsContainer.innerHTML = filteredRecords.map(record => `
        <article class="record-card">
            <span class="category">${record.category}</span>

            <h3>${record.name}</h3>

            <p><strong>Area:</strong> ${record.area}</p>
            <p><strong>Collection day:</strong> ${record.day}</p>
            <p><strong>Collection hours:</strong> ${record.hours}</p>
            <p><strong>Fee:</strong> ${record.fee}</p>

            <button
                type="button"
                class="btn favourite-btn"
                data-id="${record.id}"
                aria-pressed="${favourites.includes(record.id)}">
                ${favourites.includes(record.id)
                    ? "Remove Favourite"
                    : "Add Favourite"}
            </button>
        </article>
    `).join("");

    if (filteredRecords.length === 0) {
        recordsContainer.innerHTML =
            '<p class="empty-message">No matching records found.</p>';
    }

    updateSummary(filteredRecords);
}

// ========================================
// 6. UPDATE SUMMARY USING REDUCE()
// ========================================

function updateSummary(filteredRecords) {
    const count = filteredRecords.length;

    const totalFee = filteredRecords.reduce(
        (sum, record) => sum + Number(record.fee),
        0
    );

    const categories = new Set(
        filteredRecords.map(record => record.category)
    );

    totalRecords.textContent = count;

    averageFee.textContent = count
        ? (totalFee / count).toFixed(2)
        : "0.00";

    totalCategories.textContent = categories.size;
}

// ========================================
// 7. SEARCH, FILTER AND SORT EVENTS
// ========================================

searchInput.addEventListener("input", displayRecords);
categoryFilter.addEventListener("change", displayRecords);
sortSelect.addEventListener("change", displayRecords);
favouritesOnly.addEventListener("change", displayRecords);

// ========================================
// 8. FAVOURITES USING EVENT DELEGATION
// ========================================

recordsContainer.addEventListener("click", event => {
    const button = event.target.closest(".favourite-btn");

    if (!button) return;

    const id = Number(button.dataset.id);

    favourites = favourites.includes(id)
        ? favourites.filter(item => item !== id)
        : [...favourites, id];

    localStorage.setItem(
        "favourites",
        JSON.stringify(favourites)
    );

    displayRecords();
});

// ========================================
// 9. START THE APPLICATION
// ========================================

loadRecords();
