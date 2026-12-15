const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    function applyMenuState(open) {
        navLinks.classList.toggle("show", open);
        document.body.classList.toggle("menu-open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute(
            "aria-label",
            open ? "Close navigation menu" : "Open navigation menu"
        );
    }

    // Always start closed on page load
    applyMenuState(false);

    menuToggle.addEventListener("click", function (e) {
        e.stopPropagation();
        const nextOpen = !navLinks.classList.contains("show");
        applyMenuState(nextOpen);
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            applyMenuState(false);
        });
    });

    document.addEventListener("click", function (e) {
        if (
            navLinks.classList.contains("show") &&
            !navLinks.contains(e.target) &&
            !menuToggle.contains(e.target)
        ) {
            applyMenuState(false);
        }
    });

    window.addEventListener("resize", function () {
        const currentlyOpen = navLinks.classList.contains("show");
        applyMenuState(currentlyOpen);
    });
}
