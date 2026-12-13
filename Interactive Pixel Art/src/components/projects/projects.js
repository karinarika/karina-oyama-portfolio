export async function loadProjects() {
    const container = document.getElementById("projects-container");

    if (!container) return;

    const response = await fetch("src/components/projects/projects.html");

    if (!response.ok) {
        console.error("Failed to load projects:", response.status);
        return;
    }

    container.innerHTML = await response.text();

    container.querySelectorAll(".project-link[data-href]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const target = btn.dataset.href;
            if (target) {
                window.location.href = target;
            }
        });
    });
}

document.addEventListener("click", (event) => {
    const linkBtn = event.target.closest(".project-link[data-href]");
    if (linkBtn) {
        window.location.href = linkBtn.dataset.href;
    }
});