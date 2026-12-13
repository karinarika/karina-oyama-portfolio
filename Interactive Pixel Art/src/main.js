import { loadNavbar } from "./components/navbar/navbar.js";
import { loadFooter } from "./components/footer/footer.js";
import { loadProjects } from "./components/projects/projects.js";
import "./components/works/works.js";

document.addEventListener("DOMContentLoaded", async () => {

    // Load navigation bar on every page
    await loadNavbar();

    // Load footer if the page has a footer container
    await loadFooter();

    // Load projects if the page has a projects container
    await loadProjects();

    // Navigate to Works page
    const viewAllBtn = document.getElementById("viewAllBtn");
    if (viewAllBtn) {
        viewAllBtn.addEventListener("click", () => {
            window.location.href = "works.html";
        });
    }

});