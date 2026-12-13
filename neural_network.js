
/* =========================================
   SELECTED WORKS — AUTOMATIC NEURAL NETWORK
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const canvas = document.getElementById("network-background");
    const section = document.getElementById("works");

    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let paths = [];
    let hubs = [];
    let animationFrame = null;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* =====================================
       SETTINGS
    ===================================== */

    const settings = {
        dotSpacing: 6,
        dotMin: 1,
        dotMax: 2,
        signalSpeed: 0.00012,
        signalTrail: 0.10,
        signalCount: 4
    };

    /* =====================================
       NEURAL NETWORK PATH DEFINITIONS
    ===================================== */

    const pathDefinitions = [
        [[-0.05, 0.05], [0.10, 0.02], [0.12, 0.28], [0.25, 0.25]],
        [[-0.05, 0.65], [0.10, 0.55], [0.12, 0.35], [0.25, 0.25]],
        [[0.02, 1.05], [0.18, 0.85], [0.12, 0.55], [0.25, 0.25]],

        [[0.25, 0.25], [0.36, 0.18], [0.40, 0.10], [0.50, -0.05]],
        [[0.25, 0.25], [0.36, 0.35], [0.42, 0.35], [0.52, 0.42]],
        [[0.25, 0.25], [0.34, 0.50], [0.38, 0.72], [0.43, 1.05]],

        [[0.52, 0.42], [0.60, 0.30], [0.63, 0.24], [0.72, 0.18]],
        [[0.52, 0.42], [0.60, 0.52], [0.64, 0.58], [0.74, 0.64]],
        [[0.52, 0.42], [0.68, 0.45], [0.80, 0.58], [1.05, 0.82]],

        [[0.72, 0.18], [0.80, 0.05], [0.84, 0.04], [0.95, -0.08]],
        [[0.72, 0.18], [0.85, 0.30], [0.88, 0.42], [1.05, 0.48]],
        [[0.74, 0.64], [0.82, 0.75], [0.86, 0.88], [1.02, 1.05]],

        [[0.52, 0.42], [0.42, 0.50], [0.34, 0.53], [0.24, 0.55]],
        [[0.52, 0.42], [0.48, 0.18], [0.46, 0.08], [0.40, -0.08]]
    ];

    const activePathIndexes = [
    0, 1, 2, 3, 4, 5, 6,
    7, 8, 9, 10, 11, 12, 13
];;

    /* =====================================
       BEZIER CURVE CALCULATION
    ===================================== */

    function getPoint(curve, t) {

        const [p0, p1, p2, p3] = curve;
        const u = 1 - t;

        return {
            x:
                u ** 3 * p0.x +
                3 * u ** 2 * t * p1.x +
                3 * u * t ** 2 * p2.x +
                t ** 3 * p3.x,

            y:
                u ** 3 * p0.y +
                3 * u ** 2 * t * p1.y +
                3 * u * t ** 2 * p2.y +
                t ** 3 * p3.y
        };
    }

    /* =====================================
       CREATE PATHS
    ===================================== */

    function createPath(definition, index) {

        const curve = definition.map(point => ({
            x: point[0] * width,
            y: point[1] * height
        }));

        const dots = [];
        const sampleCount = 500;

        for (let i = 0; i <= sampleCount; i += settings.dotSpacing) {

            const t = i / sampleCount;
            const point = getPoint(curve, t);

            dots.push({
                x: point.x,
                y: point.y,
                t,
                radius:
                    settings.dotMin +
                    Math.random() * (settings.dotMax - settings.dotMin)
            });
        }

        return { curve, dots, index };
    }

    /* =====================================
       CREATE NEURON CLUSTERS
    ===================================== */

    function createHubs() {

        const positions = [
            [0.02, 0.03],
            [0.25, 0.25],
            [0.52, 0.42],
            [0.72, 0.18],
            [0.74, 0.64],
            [0.98, 0.30]
        ];

        hubs = positions.map(position => {

            const centerX = position[0] * width;
            const centerY = position[1] * height;

            const dots = [];

            for (let i = 0; i < 32; i++) {

                const angle = Math.random() * Math.PI * 2;
                const distance = Math.random() * 13;

                dots.push({
                    x: centerX + Math.cos(angle) * distance,
                    y: centerY + Math.sin(angle) * distance,
                    radius: 1 + Math.random() * 2,
                    opacity: 0.10 + Math.random() * 0.18
                });
            }

            return { dots };
        });
    }

    /* =====================================
       DRAW NEURAL PATHWAYS
    ===================================== */

    function drawPaths() {

        paths.forEach(path => {

            path.dots.forEach(dot => {

                ctx.beginPath();

                ctx.arc(
                    dot.x,
                    dot.y,
                    dot.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle = "rgba(160, 165, 175, 0.22)";
                ctx.fill();
            });
        });
    }

    /* =====================================
       DRAW NEURON CLUSTERS
    ===================================== */

    function drawHubs() {

        hubs.forEach(hub => {

            hub.dots.forEach(dot => {

                ctx.beginPath();

                ctx.arc(
                    dot.x,
                    dot.y,
                    dot.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle =
                    `rgba(175, 180, 190, ${dot.opacity})`;

                ctx.fill();
            });
        });
    }

    /* =====================================
       AUTOMATIC SIGNAL TRANSMISSION
    ===================================== */

    function drawSignals(time) {

        activePathIndexes.forEach((pathIndex, index) => {

            const path = paths[pathIndex];

            if (!path) return;

            const progress =
                (time * settings.signalSpeed + index * 0.23) % 1;

            path.dots.forEach(dot => {

                const distance = Math.abs(dot.t - progress);

                const strength = Math.max(
                    0,
                    1 - distance / settings.signalTrail
                );

                if (strength <= 0) return;

                const opacity = strength * 0.9;

                /* Signal glow */

                const glow = ctx.createRadialGradient(
                    dot.x, dot.y, 0,
                    dot.x, dot.y, 12
                );

                glow.addColorStop(
                    0,
                    `rgba(45, 212, 191, ${opacity})`
                );

                glow.addColorStop(
                    1,
                    "rgba(45, 212, 191, 0)"
                );

                ctx.beginPath();
                ctx.arc(dot.x, dot.y, 12, 0, Math.PI * 2);
                ctx.fillStyle = glow;
                ctx.fill();

                /* Bright signal center */

                ctx.beginPath();

                ctx.arc(
                    dot.x,
                    dot.y,
                    1.4,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle =
                    `rgba(140, 255, 235, ${opacity})`;

                ctx.fill();
            });
        });
    }

    /* =====================================
       DRAW STATIC BACKGROUND
    ===================================== */

    function drawStaticNetwork() {

        ctx.clearRect(0, 0, width, height);

        drawPaths();
        drawHubs();
    }

    /* =====================================
       RESIZE CANVAS
    ===================================== */

    function resizeCanvas() {

        const rect = section.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = rect.width;
        height = rect.height;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        paths = pathDefinitions.map(createPath);

        createHubs();

        drawStaticNetwork();
    }

    /* =====================================
       ANIMATION LOOP
    ===================================== */

    function animate(time) {

        ctx.clearRect(0, 0, width, height);

        drawPaths();
        drawHubs();
        drawSignals(time);

        animationFrame = requestAnimationFrame(animate);
    }

    /* =====================================
       INITIALIZE
    ===================================== */

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    const resizeObserver = new ResizeObserver(() => {
        resizeCanvas();
    });

    resizeObserver.observe(section);

    if (!reducedMotion) {
        animate(0);
    }

});
