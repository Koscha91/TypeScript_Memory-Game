type Animal = {
    image: HTMLImageElement;
    x: number;
    y: number;
    size: number;
    speed: number;
    phase: number;
};

type Cloud = { x: number; y: number; size: number; speed: number };

/** Lässt Tiere über eine Wiese hüpfen. Gibt eine Funktion zum Entfernen zurück. */
export function startAnimalBackground(svgs: string[]): () => void {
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
    let clouds: Cloud[] = [];
    let animals: Animal[] = [];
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
        animals = Array.from({ length: count }, (_, i) => ({
            image: images[i],
            x: ((i + 0.5) / count) * width,
            // Hintere Tiere sind kleiner und werden zuerst gezeichnet
            y: height * (0.75 + (i / count) * 0.2),
            size: 55 + (i / count) * 50,
            speed: (i % 2 === 0 ? 1 : -1) * (22 + Math.random() * 30),
            phase: Math.random() * Math.PI * 2,
        }));
        clouds = Array.from({ length: 6 }, (_, i) => ({
            x: ((i + Math.random()) / 6) * width,
            y: height * (0.08 + Math.random() * 0.35),
            size: 22 + Math.random() * 22,
            speed: 6 + Math.random() * 10,
        }));
    }

    function draw(time: number, delta: number) {
        const sky = c.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#5bb8f0');
        sky.addColorStop(0.75, '#d9f2ff');
        c.fillStyle = sky;
        c.fillRect(0, 0, width, height);

        // Sonne mit drehenden Strahlen
        c.save();
        c.translate(width * 0.88, height * 0.14);
        c.rotate(time * 0.1);
        c.fillStyle = '#ffd54f';
        for (let i = 0; i < 12; i++) {
            c.rotate(Math.PI / 6);
            c.fillRect(-3, -68, 6, 20);
        }
        c.beginPath();
        c.arc(0, 0, 40, 0, Math.PI * 2);
        c.fill();
        c.restore();

        c.fillStyle = '#ffffff';
        for (const cloud of clouds) {
            const { size, y } = cloud;
            cloud.x += cloud.speed * delta;
            if (cloud.x > width + size * 3) cloud.x = -size * 3;
            c.beginPath();
            c.ellipse(cloud.x, y, size * 2, size * 0.6, 0, 0, Math.PI * 2);
            c.ellipse(cloud.x - size * 0.6, y - size * 0.4, size * 0.8, size * 0.7, 0, 0, Math.PI * 2);
            c.ellipse(cloud.x + size * 0.5, y - size * 0.6, size, size * 0.9, 0, 0, Math.PI * 2);
            c.fill();
        }

        ['#8bc34a', '#689f38'].forEach((color, layer) => {
            c.fillStyle = color;
            c.beginPath();
            c.moveTo(0, height);
            for (let x = 0; x <= width + 10; x += 10) {
                c.lineTo(
                    x,
                    height * (0.7 + layer * 0.1) +
                        Math.sin(x / 190 + layer * 2) * 22,
                );
            }
            c.lineTo(width + 10, height);
            c.fill();
        });

        // Blumen, die im Wind schwanken
        for (let i = 0; i * 70 < width; i++) {
            const x = i * 70 + 25 + Math.sin(time + i) * 3;
            const y = height * (0.86 + ((i * 7) % 10) * 0.012);
            c.fillStyle = ['#ff80ab', '#ffffff', '#ce93d8'][i % 3];
            c.beginPath();
            for (let petal = 0; petal < 5; petal++) {
                const angle = (petal * Math.PI * 2) / 5;
                const px = x + Math.cos(angle) * 5;
                const py = y + Math.sin(angle) * 5;
                c.moveTo(px + 4, py);
                c.arc(px, py, 4, 0, Math.PI * 2);
            }
            c.fill();
            c.fillStyle = '#ffd54f';
            c.beginPath();
            c.arc(x, y, 3, 0, Math.PI * 2);
            c.fill();
        }

        for (const animal of animals) {
            const { image, size, phase } = animal;
            animal.x += animal.speed * delta;
            if (animal.x > width + size) animal.x = -size;
            if (animal.x < -size) animal.x = width + size;
            if (!image.complete || image.naturalWidth === 0) continue;

            const jump = Math.abs(Math.sin(time * 2.2 + phase));
            // Beim Landen werden die Tiere kurz platt gedrückt
            const squash = Math.max(0, 1 - jump * 4) * 0.2;
            c.save();
            c.translate(animal.x, animal.y - jump * size * 0.7);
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
