
export async function loadContact() {

    const container = document.getElementById("contact_card-container");

    if (!container) return;

    try {
        const response = await fetch(
            "/src/components/contact_card/contact_card.html"
        );

        if (!response.ok) {
            throw new Error("Failed to load contact section");
        }

        container.innerHTML = await response.text();

    } catch (error) {
        console.error("Contact component error:", error);
    }
}
