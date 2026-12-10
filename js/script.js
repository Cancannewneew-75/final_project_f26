const year = document.querySelector("#year");
if (year) {
    year.textContent = new Date().getFullYear();
}
const searchInput = document.querySelector("#search");
const noiseSelect = document.querySelector("#noise");
const studySelect = document.querySelector("#study");
const resetButton = document.querySelector("#reset-filters");
const cards = document.querySelectorAll("#spot-list .spot-card");
const resultCount = document.querySelector("#result-count");
const emptyMessage = document.querySelector("#empty-message");
if (searchInput) {
    function filterSpots() {
        const query = searchInput.value.trim().toLowerCase();
        const selectedNoise = noiseSelect.value;
        const selectedStudy = studySelect.value;

        let visibleCount = 0;

        cards.forEach(function(card) {
            const name = card.querySelector("h3").textContent;
            const campus = card.dataset.campus;
            const searchText = (name + " " + campus).toLowerCase();

            const matchesSearch = searchText.includes(query);

            const matchesNoise =
                selectedNoise === "all" ||
                card.dataset.noise === selectedNoise;

            const matchesStudy =
                selectedStudy === "all" ||
                (selectedStudy === "group" &&
                    card.dataset.group === "true") ||
                (selectedStudy === "individual" &&
                    card.dataset.group === "false");

            const matches =
                matchesSearch && matchesNoise && matchesStudy;

            card.hidden = !matches;

            if (matches) {
                visibleCount++;
            }
        });

        resultCount.textContent =
            visibleCount + " of " + cards.length + " spaces";

        emptyMessage.hidden = visibleCount !== 0;
    }

    searchInput.addEventListener("input", filterSpots);
    noiseSelect.addEventListener("change", filterSpots);
    studySelect.addEventListener("change", filterSpots);
    resetButton.addEventListener("click", function() {
        searchInput.value = "";
        noiseSelect.value = "all";
        studySelect.value = "all";

        filterSpots();
    });
    filterSpots();
}
const favoriteStatus = document.querySelector("#favorite-status");
let favorites = [];
try {
    const saved = JSON.parse(
        localStorage.getItem("studyspot-favorites") || "[]"
    );
    if (Array.isArray(saved)) {
        favorites = saved.filter(function(id) {
            return typeof id === "string";
        });
    }
} catch (error) {
    if (favoriteStatus) {
        favoriteStatus.textContent =
            "Saved favorites could not be loaded.";
    }
}
cards.forEach(function(card) {
    const button = card.querySelector(".save-button");
    if (!button) {
        return;
    }
    const id = card.dataset.id;
    const name = card.querySelector("h3").textContent;
    button.setAttribute("aria-label", "Save " + name);
    function updateButton() {
        const isSaved = favorites.includes(id);

        button.textContent = isSaved ? "Saved" : "Save";
        button.setAttribute("aria-pressed", String(isSaved));
    }
    updateButton();
    button.addEventListener("click", function() {
        if (favorites.includes(id)) {
            favorites = favorites.filter(function(savedId) {
                return savedId !== id;
            });
        } else {
            favorites.push(id);
        }
        updateButton();
        try {
            localStorage.setItem(
                "studyspot-favorites",
                JSON.stringify(favorites)
            );

            if (favoriteStatus) {
                favoriteStatus.textContent =
                    name + (
                        favorites.includes(id)
                            ? " added to favorites."
                            : " removed from favorites."
                    );
            }
        } catch (error) {
            if (favoriteStatus) {
                favoriteStatus.textContent =
                    "Favorites work for this visit, but could not be saved in this browser.";
            }
        }
        updateFavoritesView();
    });
});
const favoritesPage = document.body.dataset.page === "favorites";
function updateFavoritesView() {
    if (!favoritesPage) {
        return;
    }
    const focusedCard = document.activeElement.closest(".spot-card");
    let visibleCount = 0;
    cards.forEach(function(card) {
        const isSaved = favorites.includes(card.dataset.id);
        card.hidden = !isSaved;
        if (isSaved) {
            visibleCount++;
        }
    });
    resultCount.textContent =
        visibleCount + (
            visibleCount === 1
                ? " saved space"
                : " saved spaces"
        );
    emptyMessage.hidden = visibleCount !== 0;
    if (focusedCard && focusedCard.hidden) {
        const nextButton = document.querySelector(
            "#spot-list .spot-card:not([hidden]) .save-button"
        );

        if (nextButton) {
            nextButton.focus();
        } else {
            document.querySelector("#saved-heading").focus();
        }
    }
}
updateFavoritesView();