document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // IMAGE COLLAGE INTERACTION
    // =====================================

    const imageOne = document.querySelector(".image-one");
    const imageTwo = document.querySelector(".image-two");

    if (imageOne && imageTwo) {

        function bringToFront(image) {
            imageOne.style.zIndex = "1";
            imageTwo.style.zIndex = "1";

            image.style.zIndex = "3";
        }

        imageOne.addEventListener("mouseenter", () => {
            bringToFront(imageOne);
        });

        imageTwo.addEventListener("mouseenter", () => {
            bringToFront(imageTwo);
        });
    }


    // =====================================
    // ABOUT HEADING ENTRANCE ANIMATION
    // =====================================

    const heading = document.querySelector(".about-heading");

    if (heading) {
        requestAnimationFrame(() => {
            heading.classList.add("visible");
        });
    }

});