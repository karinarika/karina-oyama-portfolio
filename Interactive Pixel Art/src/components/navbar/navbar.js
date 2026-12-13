export async function loadNavbar() {
    const container = document.getElementById("navbar-container");

    if (!container) return;

    const response = await fetch("src/components/navbar/navbar.html");

    if (!response.ok) {
        console.error("Failed to load navbar:", response.status);
        return;
    }

    container.innerHTML = await response.text();

    // Smooth scroll to footer when clicking Contact
    const contactLink = container.querySelector('a[href="#footer-container"]');
    if (contactLink) {
        contactLink.addEventListener("click", (e) => {
            const footer = document.getElementById("footer-container");
            if (footer) {
                e.preventDefault();
                footer.scrollIntoView({ behavior: "smooth" });
            }
        });
    }
}