(() => {
    const canvas = document.getElementById("network");
    const experience = document.querySelector(".experience");

    if (!canvas || !experience) return;

    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let time = 0;
    let previousTime = 0;

    // Smooth interpolated cursor so distortion feels liquid and organic
    const mouse = {
        x: -1000,
        y: -1000,
        targetX: -1000,
        targetY: -1000,
        strength: 0,
        targetStrength: 0
    };

    let ripples = [];

    // =====================================
    // SETTINGS
    // =====================================
    const SETTINGS = {
        distortionRadius: 300,
        distortionStrength: 95,
        rippleSpeed: 320,
        rippleStrength: 70,
        movementSpeed: 0.0004,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2)
    };

    // =====================================
    // HIGH-REFRACTION 3D GLASS SHELLS
    // =====================================
    const forms = [
        // 1. Back-right luminous violet/lilac crystal petal
        {
            x: 0.69,
            y: 0.25,
            rx: 0.35,
            ry: 0.45,
            rotation: -0.52,
            phase: 1.2,
            deepTint: "rgba(130, 95, 165, 0.32)",
            midTint: "rgba(210, 155, 245, 0.38)",
            clearCenter: "rgba(255, 240, 255, 0.14)",
            rimColor: "rgba(255, 255, 255, 0.98)",
            secondaryRim: "rgba(235, 195, 255, 0.75)",
            rimWidth: 3.2,
            shadowColor: "rgba(95, 70, 130, 0.28)",
            glintAngle: 0.65,
            highlightOffset: { x: 0.32, y: 0.42 }
        },
        // 2. Upper-left warm amber/peach thick glass dome
        {
            x: 0.28,
            y: 0.26,
            rx: 0.33,
            ry: 0.47,
            rotation: -0.36,
            phase: 0.0,
            deepTint: "rgba(165, 95, 75, 0.36)",
            midTint: "rgba(235, 155, 120, 0.42)",
            clearCenter: "rgba(255, 225, 200, 0.12)",
            rimColor: "rgba(255, 245, 215, 0.98)",
            secondaryRim: "rgba(255, 195, 135, 0.8)",
            rimWidth: 3.8,
            shadowColor: "rgba(120, 65, 55, 0.32)",
            glintAngle: -0.5,
            highlightOffset: { x: -0.25, y: -0.28 }
        },
        // 3. Center hero iridescent rose-magenta glass lens
        {
            x: 0.44,
            y: 0.51,
            rx: 0.25,
            ry: 0.45,
            rotation: -0.26,
            phase: 2.5,
            deepTint: "rgba(135, 55, 105, 0.44)",
            midTint: "rgba(205, 105, 175, 0.45)",
            clearCenter: "rgba(255, 210, 235, 0.15)",
            rimColor: "rgba(255, 252, 240, 1.0)",
            secondaryRim: "rgba(255, 185, 235, 0.85)",
            rimWidth: 4.2,
            shadowColor: "rgba(95, 35, 75, 0.38)",
            glintAngle: 1.35,
            highlightOffset: { x: 0.22, y: 0.35 }
        },
        // 4. Bottom-left sweeping amber-rose glass edge
        {
            x: 0.15,
            y: 0.86,
            rx: 0.36,
            ry: 0.27,
            rotation: 0.22,
            phase: 4.1,
            deepTint: "rgba(145, 80, 90, 0.35)",
            midTint: "rgba(225, 150, 135, 0.40)",
            clearCenter: "rgba(255, 230, 220, 0.12)",
            rimColor: "rgba(255, 246, 225, 0.96)",
            secondaryRim: "rgba(255, 195, 155, 0.75)",
            rimWidth: 3.4,
            shadowColor: "rgba(105, 55, 65, 0.3)",
            glintAngle: -1.1,
            highlightOffset: { x: 0.12, y: -0.42 }
        },
        // 5. Bottom-right warm copper/amber glass sphere
        {
            x: 0.83,
            y: 0.84,
            rx: 0.24,
            ry: 0.29,
            rotation: -0.45,
            phase: 5.4,
            deepTint: "rgba(145, 70, 55, 0.46)",
            midTint: "rgba(220, 135, 95, 0.44)",
            clearCenter: "rgba(255, 225, 195, 0.14)",
            rimColor: "rgba(255, 244, 210, 0.98)",
            secondaryRim: "rgba(255, 185, 125, 0.82)",
            rimWidth: 3.8,
            shadowColor: "rgba(100, 45, 35, 0.35)",
            glintAngle: -2.1,
            highlightOffset: { x: -0.3, y: -0.32 }
        }
    ];

    // =====================================
    // RESIZE CANVAS
    // =====================================
    function resizeCanvas() {
        width = experience.clientWidth || window.innerWidth;
        height = experience.clientHeight || window.innerHeight;

        canvas.width = width * SETTINGS.pixelRatio;
        canvas.height = height * SETTINGS.pixelRatio;

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(SETTINGS.pixelRatio, 0, 0, SETTINGS.pixelRatio, 0, 0);
    }

    // =====================================
    // HOVER & RIPPLE DISTORTION
    // =====================================
    function getDistortion(x, y) {
        if (mouse.strength <= 0.001) return { x: 0, y: 0 };

        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const d = Math.hypot(dx, dy);

        if (d > SETTINGS.distortionRadius || d === 0) {
            return { x: 0, y: 0 };
        }

        const normalized = 1 - d / SETTINGS.distortionRadius;
        const influence = normalized * normalized * (3 - 2 * normalized) * mouse.strength;

        const pushX = (dx / d) * influence * SETTINGS.distortionStrength;
        const pushY = (dy / d) * influence * SETTINGS.distortionStrength;

        // Fluid refractive swirl
        const swirlX = (-dy / d) * influence * (SETTINGS.distortionStrength * 0.32);
        const swirlY = (dx / d) * influence * (SETTINGS.distortionStrength * 0.32);

        return {
            x: pushX + swirlX,
            y: pushY + swirlY
        };
    }

    function getRippleDistortion(x, y) {
        let offsetX = 0;
        let offsetY = 0;

        ripples.forEach(ripple => {
            const dx = x - ripple.x;
            const dy = y - ripple.y;
            const d = Math.hypot(dx, dy);
            const diff = d - ripple.radius;

            const influence = Math.exp(-(diff * diff) / (2 * 34 * 34));

            if (d > 0) {
                const force = influence * ripple.strength;
                offsetX += (dx / d) * force;
                offsetY += (dy / d) * force;
            }
        });

        return { x: offsetX, y: offsetY };
    }

    // =====================================
    // STUDIO BACKDROP WITH DEPTH CONTRAST
    // =====================================
    function drawBackground() {
        const bgGrad = ctx.createLinearGradient(0, 0, width, height);
        bgGrad.addColorStop(0, "#E4B9A2");
        bgGrad.addColorStop(0.45, "#D6B7CE");
        bgGrad.addColorStop(0.75, "#B6B2D1");
        bgGrad.addColorStop(1, "#D2C8D5");

        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // Soft studio key-light bloom
        const keyLight = ctx.createRadialGradient(
            width * 0.68, height * 0.25, 10,
            width * 0.68, height * 0.25, width * 0.72
        );
        keyLight.addColorStop(0, "rgba(255, 248, 255, 0.7)");
        keyLight.addColorStop(0.45, "rgba(245, 215, 238, 0.25)");
        keyLight.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.fillStyle = keyLight;
        ctx.fillRect(0, 0, width, height);
    }

    // =====================================
    // SMOOTH CLOSED CURVE HELPER
    // =====================================
    function traceSmoothPath(points) {
        ctx.beginPath();
        const firstMidX = (points[0].x + points[1].x) / 2;
        const firstMidY = (points[0].y + points[1].y) / 2;
        ctx.moveTo(firstMidX, firstMidY);

        for (let i = 1; i < points.length; i++) {
            const current = points[i];
            const next = points[(i + 1) % points.length];
            const midX = (current.x + next.x) / 2;
            const midY = (current.y + next.y) / 2;
            ctx.quadraticCurveTo(current.x, current.y, midX, midY);
        }
        ctx.closePath();
    }

    // =====================================
    // COMPUTE DISTORTED FORM POINTS
    // =====================================
    function getFormPoints(form, scale = 1, offset = { x: 0, y: 0 }) {
        const centerX = width * form.x + offset.x;
        const centerY = height * form.y + offset.y;
        const radiusX = width * form.rx * scale;
        const radiusY = height * form.ry * scale;

        const points = [];
        const segments = 128;
        const movement = SETTINGS.movementSpeed * time;

        for (let i = 0; i < segments; i++) {
            const angle = (i / segments) * Math.PI * 2;

            const wave1 = Math.sin(angle * 2 + movement + form.phase) * 0.055;
            const wave2 = Math.cos(angle * 3 - movement * 0.8 + form.phase) * 0.025;
            const variation = 1 + wave1 + wave2;

            const localX = Math.cos(angle) * radiusX * variation;
            const localY = Math.sin(angle) * radiusY * variation;

            const rotatedX = localX * Math.cos(form.rotation) - localY * Math.sin(form.rotation);
            const rotatedY = localX * Math.sin(form.rotation) + localY * Math.cos(form.rotation);

            let x = centerX + rotatedX;
            let y = centerY + rotatedY;

            const cursorEffect = getDistortion(x, y);
            const rippleEffect = getRippleDistortion(x, y);

            x += cursorEffect.x + rippleEffect.x;
            y += cursorEffect.y + rippleEffect.y;

            points.push({ x, y, angle });
        }

        return points;
    }

    // =====================================
    // DRAW MULTI-LAYERED OPTICAL GLASS
    // =====================================
    function drawGlassForm(form) {
        const centerX = width * form.x;
        const centerY = height * form.y;
        const radiusX = width * form.rx;
        const radiusY = height * form.ry;
        const maxR = Math.max(radiusX, radiusY);

        const outerPoints = getFormPoints(form, 1);
        const innerWallPoints = getFormPoints(form, 0.968, { x: 4, y: 4 });

        // 1. Cast Shadow / Ambient Occlusion Behind Glass
        ctx.save();
        traceSmoothPath(outerPoints);
        ctx.shadowColor = form.shadowColor;
        ctx.shadowBlur = 32;
        ctx.shadowOffsetX = -10;
        ctx.shadowOffsetY = 14;
        ctx.fillStyle = "rgba(0, 0, 0, 0.02)";
        ctx.fill();
        ctx.restore();

        // 2. Fresnel Glass Body (Clear center, rich chromatic absorption toward edges)
        ctx.save();
        traceSmoothPath(outerPoints);

        const hlX = centerX + radiusX * form.highlightOffset.x;
        const hlY = centerY + radiusY * form.highlightOffset.y;

        const fresnelGrad = ctx.createRadialGradient(
            hlX, hlY, maxR * 0.04,
            centerX, centerY, maxR * 1.12
        );
        fresnelGrad.addColorStop(0.0, form.clearCenter);
        fresnelGrad.addColorStop(0.45, form.midTint);
        fresnelGrad.addColorStop(0.82, form.deepTint);
        fresnelGrad.addColorStop(0.96, form.secondaryRim);
        fresnelGrad.addColorStop(1.0, form.rimColor);

        ctx.fillStyle = fresnelGrad;
        ctx.fill();

        // Clip inside glass shell for internal reflections & caustics
        ctx.clip();

        // 3. Deep Internal Refraction Shading (Creates 3D curvature & volume)
        ctx.globalCompositeOperation = "multiply";
        const depthGrad = ctx.createLinearGradient(
            centerX - radiusX, centerY - radiusY,
            centerX + radiusX, centerY + radiusY
        );
        depthGrad.addColorStop(0.0, "rgba(255, 255, 255, 1)");
        depthGrad.addColorStop(0.55, "rgba(235, 215, 225, 0.92)");
        depthGrad.addColorStop(1.0, "rgba(185, 145, 175, 0.78)");
        ctx.fillStyle = depthGrad;
        ctx.fillRect(0, 0, width, height);

        // 4. Crisp Studio Softbox Reflection Band (The glossy "wet" sheen on curved glass)
        ctx.globalCompositeOperation = "screen";
        const sheenGrad = ctx.createLinearGradient(
            centerX - radiusX * 0.9, centerY - radiusY * 0.9,
            centerX + radiusX * 0.4, centerY + radiusY * 0.4
        );
        sheenGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.65)");
        sheenGrad.addColorStop(0.22, "rgba(255, 245, 250, 0.22)");
        sheenGrad.addColorStop(0.45, "rgba(255, 255, 255, 0.0)");
        sheenGrad.addColorStop(0.85, "rgba(255, 215, 185, 0.25)");
        sheenGrad.addColorStop(1.0, "rgba(255, 255, 255, 0.55)");
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(0, 0, width, height);

        // 5. Inner Wall Thickness Refraction Line
        traceSmoothPath(innerWallPoints);
        ctx.strokeStyle = form.secondaryRim;
        ctx.lineWidth = form.rimWidth * 1.4;
        ctx.shadowColor = form.secondaryRim;
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.restore();

        // 6. Razor-Sharp Outer Specular Rim Highlight
        ctx.save();
        traceSmoothPath(outerPoints);
        ctx.globalCompositeOperation = "screen";

        const rimGrad = ctx.createLinearGradient(
            centerX - radiusX, centerY - radiusY,
            centerX + radiusX, centerY + radiusY
        );
        rimGrad.addColorStop(0.0, "rgba(255, 245, 225, 0.9)");
        rimGrad.addColorStop(0.5, form.rimColor);
        rimGrad.addColorStop(1.0, "rgba(255, 255, 255, 1.0)");

        ctx.strokeStyle = rimGrad;
        ctx.lineWidth = form.rimWidth;
        ctx.shadowColor = "rgba(255, 255, 255, 0.85)";
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();

        // 7. Specular Hot-Spot Star Glint on the Glass Rim
        const glintIdx = Math.floor(
            (((form.glintAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) /
            (Math.PI * 2) * outerPoints.length
        );
        const glintPt = outerPoints[glintIdx];
        if (glintPt) {
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            const flare = ctx.createRadialGradient(
                glintPt.x, glintPt.y, 0,
                glintPt.x, glintPt.y, 38
            );
            flare.addColorStop(0.0, "rgba(255, 255, 255, 0.95)");
            flare.addColorStop(0.25, "rgba(255, 240, 220, 0.55)");
            flare.addColorStop(1.0, "rgba(255, 255, 255, 0)");

            ctx.fillStyle = flare;
            ctx.beginPath();
            ctx.arc(glintPt.x, glintPt.y, 38, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // =====================================
    // UPDATE RIPPLES & CURSOR SPRING
    // =====================================
    function updatePhysics(deltaTime) {
        mouse.x += (mouse.targetX - mouse.x) * 0.14;
        mouse.y += (mouse.targetY - mouse.y) * 0.14;
        mouse.strength += (mouse.targetStrength - mouse.strength) * 0.1;

        ripples.forEach(ripple => {
            ripple.radius += SETTINGS.rippleSpeed * deltaTime;
            ripple.strength *= 0.982;
        });

        ripples = ripples.filter(
            ripple => ripple.radius < Math.hypot(width, height) && ripple.strength > 1
        );
    }

    function createRipple(x, y) {
        ripples.push({
            x,
            y,
            radius: 0,
            strength: SETTINGS.rippleStrength
        });
    }

    // =====================================
    // ANIMATION LOOP
    // =====================================
    function animate(timestamp) {
        const deltaTime = previousTime
            ? Math.min((timestamp - previousTime) / 1000, 0.04)
            : 0.016;

        previousTime = timestamp;
        time = timestamp;

        ctx.clearRect(0, 0, width, height);
        drawBackground();

        forms.forEach(form => drawGlassForm(form));

        updatePhysics(deltaTime);
        requestAnimationFrame(animate);
    }

    // =====================================
    // POINTER & TOUCH EVENTS
    // =====================================
    experience.addEventListener("mousemove", event => {
        const rect = canvas.getBoundingClientRect();
        mouse.targetX = event.clientX - rect.left;
        mouse.targetY = event.clientY - rect.top;

        if (mouse.targetStrength === 0) {
            mouse.x = mouse.targetX;
            mouse.y = mouse.targetY;
        }
        mouse.targetStrength = 1;
    });

    experience.addEventListener("mouseleave", () => {
        mouse.targetStrength = 0;
    });

    experience.addEventListener("click", event => {
        const rect = canvas.getBoundingClientRect();
        createRipple(event.clientX - rect.left, event.clientY - rect.top);
    });

    experience.addEventListener("touchstart", event => {
        const rect = canvas.getBoundingClientRect();
        const touch = event.touches[0];
        const tx = touch.clientX - rect.left;
        const ty = touch.clientY - rect.top;

        mouse.x = mouse.targetX = tx;
        mouse.y = mouse.targetY = ty;
        mouse.targetStrength = 1;
        createRipple(tx, ty);
    }, { passive: true });

    experience.addEventListener("touchmove", event => {
        const rect = canvas.getBoundingClientRect();
        const touch = event.touches[0];
        mouse.targetX = touch.clientX - rect.left;
        mouse.targetY = touch.clientY - rect.top;
        mouse.targetStrength = 1;
    }, { passive: true });

    experience.addEventListener("touchend", () => {
        mouse.targetStrength = 0;
    });

    // =====================================
    // INITIALIZE
    // =====================================
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    requestAnimationFrame(animate);
})();