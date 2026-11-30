type Floater = {
    image: HTMLImageElement;
    x: number;
    y: number;
    size: number;
    speed: number;
    phase: number;
};

/** Lässt Lebensmittel über einer Picknickdecke schweben. Gibt eine Funktion zum Entfernen zurück. */
export function startFoodBackground(svgs: string[]): () => void {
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
    let floaters: Floater[] = [];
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

        const count = Math.max(
            12,
            Math.min(40, Math.round((width * height) / 32000)),
        );
        floaters = Array.from({ length: count }, (_, i) => ({
            image: images[i % images.length],
            x: Math.random() * width,
            y: Math.random() * height,
            size: 36 + Math.random() * 40,
            speed: 14 + Math.random() * 24,
            phase: Math.random() * Math.PI * 2,
        }));
    }

    function draw(time: number, delta: number) {
        c.fillStyle = '#fffaf0';
        c.fillRect(0, 0, width, height);

        // Karomuster: überlappende Streifen werden dunkler
        c.fillStyle = 'rgba(229, 72, 60, 0.22)';
        for (let x = 0; x < width; x += 80) c.fillRect(x, 0, 40, height);
        for (let y = 0; y < height; y += 80) c.fillRect(0, y, width, 40);

        for (const item of floaters) {
            item.y -= item.speed * delta;
            if (item.y < -item.size) {
                item.y = height + item.size;
                item.x = Math.random() * width;
            }
            if (!item.image.complete || item.image.naturalWidth === 0) continue;

            c.save();
            c.translate(
                item.x + Math.sin(time * 0.7 + item.phase) * 18,
                item.y,
            );
            c.rotate(Math.sin(time * 0.9 + item.phase) * 0.35);
            c.drawImage(
                item.image,
                -item.size / 2,
                -item.size / 2,
                item.size,
                item.size,
            );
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
