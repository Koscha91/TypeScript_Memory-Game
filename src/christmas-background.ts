type Flake = {
    x: number;
    y: number;
    radius: number;
    speed: number;
    phase: number;
};

type Light = { x: number; y: number; radius: number; color: string; phase: number };

const LIGHT_COLORS = ['#ff5252', '#ffd54f', '#69f0ae', '#4fc3f7'];
const TAU = Math.PI * 2;

/** Zeichnet eine winterliche Szene mit Schnee und Lichtern. Gibt eine Funktion zum Entfernen zurück. */
export function startChristmasBackground(): () => void {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    canvas.className = 'theme-background';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    // Himmel, Hügel und Bäume ändern sich nicht und werden nur einmal gezeichnet
    const scene = document.createElement('canvas');
    const sceneCtx = scene.getContext('2d')!;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const listeners = new AbortController();
    const { signal } = listeners;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let lights: Light[] = [];
    let lastTime = 0;
    let frameId = 0;

    function hillY(x: number, layer: number): number {
        return (
            height * (layer === 0 ? 0.8 : 0.89) +
            Math.sin((x / Math.max(width, 600)) * 7 + layer * 2.5) *
                height *
                0.035
        );
    }

    function drawHill(layer: number, color: string) {
        sceneCtx.fillStyle = color;
        sceneCtx.beginPath();
        sceneCtx.moveTo(0, height);
        for (let x = 0; x <= width + 10; x += 10) {
            sceneCtx.lineTo(x, hillY(x, layer));
        }
        sceneCtx.lineTo(width + 10, height);
        sceneCtx.fill();
    }

    function drawTree(x: number, baseY: number, size: number) {
        sceneCtx.fillStyle = '#5d4037';
        sceneCtx.fillRect(x - size * 0.05, baseY - size * 0.15, size * 0.1, size * 0.2);

        for (let tier = 0; tier < 3; tier++) {
            const bottom = baseY - size * (0.12 + tier * 0.25);
            const half = size * (0.34 - tier * 0.08);
            const top = bottom - size * 0.4;

            sceneCtx.fillStyle = '#17563b';
            sceneCtx.beginPath();
            sceneCtx.moveTo(x, top);
            sceneCtx.lineTo(x + half, bottom);
            sceneCtx.lineTo(x - half, bottom);
            sceneCtx.fill();

            for (const offset of [-0.55, 0, 0.55]) {
                lights.push({
                    x: x + half * offset,
                    y: bottom - size * 0.06,
                    radius: Math.max(1.5, size * 0.018),
                    color: LIGHT_COLORS[lights.length % LIGHT_COLORS.length],
                    phase: Math.random() * TAU,
                });
            }
        }

        // Stern auf der Spitze
        sceneCtx.fillStyle = '#ffe082';
        sceneCtx.beginPath();
        for (let i = 0; i < 10; i++) {
            const radius = size * (i % 2 === 0 ? 0.07 : 0.03);
            const angle = -Math.PI / 2 + (i * Math.PI) / 5;
            sceneCtx.lineTo(
                x + Math.cos(angle) * radius,
                baseY - size * 1.03 + Math.sin(angle) * radius,
            );
        }
        sceneCtx.fill();
    }

    function drawScene() {
        const sky = sceneCtx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#0b1636');
        sky.addColorStop(1, '#45628f');
        sceneCtx.fillStyle = sky;
        sceneCtx.fillRect(0, 0, width, height);

        for (let i = 0; i < 70; i++) {
            lights.push({
                x: Math.random() * width,
                y: Math.random() * height * 0.6,
                radius: 0.5 + Math.random(),
                color: '#ffffff',
                phase: Math.random() * TAU,
            });
        }

        // Mond mit Lichtschein
        sceneCtx.save();
        sceneCtx.shadowColor = '#fff3c4';
        sceneCtx.shadowBlur = 40;
        sceneCtx.fillStyle = '#fff3c4';
        sceneCtx.beginPath();
        sceneCtx.arc(width * 0.88, height * 0.15, 34, 0, TAU);
        sceneCtx.fill();
        sceneCtx.restore();

        const treeSize = Math.min(height * 0.28, 240);
        drawHill(0, '#a9bfdc');
        for (const pos of [0.05, 0.22, 0.4, 0.62, 0.8, 0.95]) {
            drawTree(pos * width, hillY(pos * width, 0) + 6, treeSize * 0.6);
        }
        drawHill(1, '#edf4fc');
        for (const pos of [0.12, 0.88]) {
            drawTree(pos * width, hillY(pos * width, 1) + 8, treeSize);
        }
    }

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;

        for (const target of [canvas, scene]) {
            target.width = Math.round(width * ratio);
            target.height = Math.round(height * ratio);
        }
        ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
        sceneCtx.setTransform(ratio, 0, 0, ratio, 0, 0);

        lights = [];
        drawScene();

        const count = Math.min(220, Math.round((width * height) / 7000));
        flakes = Array.from({ length: count }, () => {
            const radius = 1 + Math.random() * 2.5;
            return {
                x: Math.random() * width,
                y: Math.random() * height,
                radius,
                speed: 15 + radius * 14,
                phase: Math.random() * TAU,
            };
        });
    }

    function draw(time: number, delta: number) {
        ctx!.drawImage(scene, 0, 0, width, height);

        for (const light of lights) {
            const glow = 0.5 + 0.5 * Math.sin(time * 1.8 + light.phase);
            ctx!.fillStyle = light.color;
            ctx!.globalAlpha = 0.1 + glow * 0.2;
            ctx!.beginPath();
            ctx!.arc(light.x, light.y, light.radius * 2.5, 0, TAU);
            ctx!.fill();
            ctx!.globalAlpha = 0.4 + glow * 0.6;
            ctx!.beginPath();
            ctx!.arc(light.x, light.y, light.radius, 0, TAU);
            ctx!.fill();
        }

        ctx!.fillStyle = '#ffffff';
        ctx!.globalAlpha = 0.85;
        ctx!.beginPath();
        for (const flake of flakes) {
            flake.y += flake.speed * delta;
            flake.x += Math.sin(time + flake.phase) * 12 * delta;
            if (flake.y > height + 5) {
                flake.y = -5;
                flake.x = Math.random() * width;
            }
            ctx!.moveTo(flake.x + flake.radius, flake.y);
            ctx!.arc(flake.x, flake.y, flake.radius, 0, TAU);
        }
        ctx!.fill();
        ctx!.globalAlpha = 1;
    }

    function animate(now: number) {
        // Begrenzt Sprünge, nachdem der Tab im Hintergrund war
        const delta = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
        lastTime = now;
        draw(now / 1000, delta);
        frameId = requestAnimationFrame(animate);
    }

    function updateMotion() {
        cancelAnimationFrame(frameId);
        if (reducedMotion.matches) {
            draw(0, 0);
        } else {
            frameId = requestAnimationFrame(animate);
        }
    }

    window.addEventListener('resize', () => {
        resize();
        draw(lastTime / 1000, 0);
    }, { signal });
    reducedMotion.addEventListener('change', updateMotion, { signal });

    resize();
    updateMotion();

    return () => {
        listeners.abort();
        cancelAnimationFrame(frameId);
        canvas.remove();
    };
}
