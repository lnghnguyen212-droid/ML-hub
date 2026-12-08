
(() => {

    const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const hasMouse = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;


    // ===== CURSOR SPOTLIGHT + 3D TILT =====

    if (!reduced && hasMouse) {

        document.querySelectorAll(".cards .card").forEach(card => {

            card.addEventListener("pointermove", e => {

                const rect = card.getBoundingClientRect();

                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                card.style.setProperty("--mouse-x", `${x}px`);
                card.style.setProperty("--mouse-y", `${y}px`);

                const rotateX = (0.5 - y / rect.height) * 10;
                const rotateY = (x / rect.width - 0.5) * 10;

                card.style.transform = `
                    perspective(1000px)
                    rotateX(${rotateX}deg)
                    rotateY(${rotateY}deg)
                    translateY(-5px)
                `;

            });

            card.addEventListener("pointerleave", () => {
                card.style.transform = "";
            });

        });

    }


    // ===== CINEMATIC SCROLL REVEAL =====

    if (!reduced) {

        const elements = document.querySelectorAll(`
            #home .copy,
            #about .copy,
            #projects > small,
            #projects > h2,
            #projects > p,
            #projects .card,
            #detail .copy,
            #system .copy,
            #system .architecture,
            #end .copy
        `);

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("fx-reveal");

                    observer.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.08
        });

        elements.forEach(element => {
            observer.observe(element);
        });

    }


    // ===== MAGNETIC BUTTONS =====

    if (!reduced && hasMouse) {

        document.querySelectorAll(
            "#home .primary, #launch"
        ).forEach(button => {

            button.addEventListener("pointermove", e => {

                if (button.disabled) return;

                const rect = button.getBoundingClientRect();

                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                button.style.transform = `
                    translate(${x * 0.12}px, ${y * 0.12}px)
                `;

            });

            button.addEventListener("pointerleave", () => {
                button.style.transform = "";
            });

        });

    }


    // ===== SCROLL PROGRESS =====

    const progress = document.createElement("div");

    progress.id = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");

    document.body.appendChild(progress);

    function updateProgress() {

        const total =
            document.documentElement.scrollHeight -
            window.innerHeight;

        const percent = total > 0
            ? window.scrollY / total * 100
            : 0;

        progress.style.width =
            `${Math.max(0, Math.min(100, percent))}%`;

    }

    window.addEventListener("scroll", updateProgress, {
        passive: true
    });

    window.addEventListener("resize", updateProgress);

    updateProgress();

})();
