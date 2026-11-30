type Monster = {
    image: HTMLImageElement;
    x: number;
    y: number;
    size: number;
    speed: number;
    phase: number;
};

type Bubble = { x: number; y: number; radius: number; speed: number };

/** Lässt Monster über einen Schleimsumpf hüpfen. Gibt eine Funktion zum Entfernen zurück. */
export function startMonsterBackground(svgs: string[]): () => void {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const c = ctx;

    canvas.className = 'theme-background';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = new AbortController();
    const { signal } = listeners;

    let width = 0;
    let height = 0;
    let bubbles: Bubble[] = [];
    let monsters: Monster[] = [];
    let lastTime = 0;
    let frameId = 0;

    const images = svgs.map((svg) => {
        const image = new Image();
        // Auch das Standbild soll die Motive zeigen, sobald sie geladen sind
        image.addEventListener('load', () => draw(lastTime / 1000, 0), { signal });
        image.src = '/assets/' + svg;
        return image;
    });

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        c.setTransform(ratio, 0, 0, ratio, 0, 0);

        const count = width < 600 ? 5 : images.length;
        monsters = Array.from({ length: count }, (_, i) => ({
            image: images[i],
            x: ((i + 0.5) / count) * width,
            // Hintere Monster sind kleiner und werden zuerst gezeichnet
            y: height * (0.75 + (i / count) * 0.2),
            size: 55 + (i / count) * 50,
            speed: (i % 2 === 0 ? 1 : -1) * (22 + Math.random() * 30),
            phase: Math.random() * Math.PI * 2,
        }));
        bubbles = Array.from({ length: 30 }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: 4 + Math.random() * 14,
            speed: 15 + Math.random() * 30,
        }));
    }

    function draw(time: number, delta: number) {
        const sky = c.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#123c69');
        sky.addColorStop(0.7, '#1c9c9c');
        sky.addColorStop(1, '#a5e65a');
        c.fillStyle = sky;
        c.fillRect(0, 0, width, height);

        // Blubbernder Schleim in zwei Schichten
        ['#4c9a2a', '#6fc22f'].forEach((color, layer) => {
            c.fillStyle = color;
            c.beginPath();
            c.moveTo(0, height);
            for (let x = 0; x <= width + 10; x += 10) {
                c.lineTo(
                    x,
                    height * (0.72 + layer * 0.1) +
                        Math.sin(x / 90 + time * 0.8 + layer * 2) * 14,
                );
            }
            c.lineTo(width + 10, height);
            c.fill();
        });

        c.fillStyle = 'rgba(200, 255, 120, 0.25)';
        c.strokeStyle = 'rgba(225, 255, 170, 0.6)';
        c.lineWidth = 2;
        for (const bubble of bubbles) {
            bubble.y -= bubble.speed * delta;
            if (bubble.y < -bubble.radius) {
                bubble.y = height + bubble.radius;
                bubble.x = Math.random() * width;
            }
            c.beginPath();
            c.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
            c.fill();
            c.stroke();
        }

        for (const monster of monsters) {
            const { image, size, phase } = monster;
            monster.x += monster.speed * delta;
            if (monster.x > width + size) monster.x = -size;
            if (monster.x < -size) monster.x = width + size;
            if (!image.complete || image.naturalWidth === 0) continue;

            const jump = Math.abs(Math.sin(time * 2.2 + phase));
            // Beim Landen werden die Monster kurz platt gedrückt
            const squash = Math.max(0, 1 - jump * 4) * 0.2;
            c.save();
            c.translate(monster.x, monster.y - jump * size * 0.7);
            c.rotate(Math.sin(time * 1.5 + phase) * 0.1);
            c.scale(1 + squash, 1 - squash);
            c.drawImage(image, -size / 2, -size, size, size);
            c.restore();
        }
    }

    function animate(now: number) {
        const delta = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
        lastTime = now;
        draw(now / 1000, delta);
        frameId = requestAnimationFrame(animate);
    }

    function updateMotion() {
        cancelAnimationFrame(frameId);
        if (reducedMotion.matches) draw(0, 0);
        else frameId = requestAnimationFrame(animate);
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
