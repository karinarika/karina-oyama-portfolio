export async function loadFooter() {
    const container = document.getElementById("footer-container");

    if (!container) return;

    try {
        const response = await fetch("/src/components/footer/footer.html");

        if (!response.ok) {
            throw new Error("Failed to load footer");
        }

        container.innerHTML = await response.text();

        // Update the copyright year dynamically once injected
        const yearEl = container.querySelector("#footer-year");
        if (yearEl) {
            yearEl.textContent = new Date().getFullYear();
        }
    } catch (error) {
        console.error("Footer error:", error);
    }
}