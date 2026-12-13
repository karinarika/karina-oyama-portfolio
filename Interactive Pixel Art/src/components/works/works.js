import { loadProjects } from "../../components/projects/projects.js";

document.addEventListener("DOMContentLoaded", async () => {

    const container = document.getElementById("works-projects");

    if (!container) return;

    await loadProjects(container);

});

/* =====================================
   WORKS PAGE ENTRANCE ANIMATION
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    const heading = document.querySelector(".works-heading");

    if (!heading) return;

    requestAnimationFrame(() => {
        heading.classList.add("visible");
    });

});