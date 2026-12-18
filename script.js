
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

// ========================================
// 10. REPORT FORM AND VALIDATION
// ========================================

const reportForm = document.getElementById("report-form");

const nameInput = document.getElementById("reporter-name");
const areaInput = document.getElementById("report-area");
const issueCategory = document.getElementById("issue-category");
const descriptionInput = document.getElementById("issue-description");

const formMessage = document.getElementById("form-message");

// Load previously saved reports
reports = JSON.parse(
    localStorage.getItem("reports") || "[]"
);

// ========================================
// 11. FORM SUBMISSION
// ========================================

reportForm.addEventListener("submit", event => {
    event.preventDefault();

    // Clear previous error messages
    document.getElementById("name-error").textContent = "";
    document.getElementById("area-error").textContent = "";
    document.getElementById("category-error").textContent = "";
    document.getElementById("description-error").textContent = "";

    formMessage.textContent = "";

    let isValid = true;

    // Validate name
    if (nameInput.value.trim().length < 2) {
        document.getElementById("name-error").textContent =
            "Please enter a name with at least 2 characters.";
        isValid = false;
    }

    // Validate area
    if (areaInput.value.trim().length < 2) {
        document.getElementById("area-error").textContent =
            "Please enter a valid area.";
        isValid = false;
    }

    // Validate issue category
    if (!issueCategory.value) {
        document.getElementById("category-error").textContent =
            "Please select an issue category.";
        isValid = false;
    }

    // Validate description
    if (descriptionInput.value.trim().length < 10) {
        document.getElementById("description-error").textContent =
            "Please describe the issue using at least 10 characters.";
        isValid = false;
    }

    // Stop if validation fails
    if (!isValid) {
        formMessage.textContent =
            "Please correct the errors above.";
        return;
    }

    // Create report object
    const newReport = {
        id: Date.now(),
        name: nameInput.value.trim(),
        area: areaInput.value.trim(),
        category: issueCategory.value,
        description: descriptionInput.value.trim(),
        submittedAt: new Date().toISOString(),
        status: "Pending review"
    };

    // Save report
    reports.push(newReport);

    localStorage.setItem(
        "reports",
        JSON.stringify(reports)
    );

    formMessage.textContent =
        "Your report has been submitted successfully!";

    reportForm.reset();

    console.log("Saved report:", newReport);
});

// ========================================
// 12. FIND METHOD EXAMPLE
// ========================================

// Find a record using its ID
function findRecordById(id) {
    return records.find(record => record.id === id);
}

// ========================================
// DISPLAY SUBMITTED REPORTS
// ========================================

const reportsContainer =
    document.getElementById("reports-container");

function displayReports() {
    reportsContainer.replaceChildren();

    if (reports.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No reports submitted yet.";
        reportsContainer.appendChild(message);
        return;
    }

    reports.forEach(report => {
        const article = document.createElement("article");
        article.className = "record-card";

        const heading = document.createElement("h3");
        heading.textContent = report.category;

        const area = document.createElement("p");
        area.textContent = `Area: ${report.area}`;

        const description = document.createElement("p");
        description.textContent =
            `Description: ${report.description}`;

        const status = document.createElement("p");
        status.textContent = `Status: ${report.status}`;

        article.append(
            heading,
            area,
            description,
            status
        );

        reportsContainer.appendChild(article);
    });
}

// Show saved reports when the page loads
displayReports();

// START APPLICATION
loadRecords();
