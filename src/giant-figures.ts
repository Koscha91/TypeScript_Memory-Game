const MIN_PAUSE = 6000;
const MAX_PAUSE = 20000;

const PEEK_CHANCE = 0.4;

type Point = { x: number; y: number };

const random = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

/** Lässt in unregelmäßigen Abständen riesige Figuren vorbeilaufen oder hervorschauen. */
export function startGiantFigures(svgs: string[]): () => void {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const front = createLayer('giant-figures');
    const back = createLayer('giant-figures giant-figures-behind');

    let timeoutId = 0;

    function schedule() {
        const pause = random(MIN_PAUSE, MAX_PAUSE);
        timeoutId = window.setTimeout(() => {
            if (!document.hidden && !reducedMotion.matches) sendFigure();
            schedule();
        }, pause);
    }

    function createLayer(className: string): HTMLDivElement {
        const layer = document.createElement('div');
        layer.className = className;
        layer.setAttribute('aria-hidden', 'true');
        document.body.append(layer);
        return layer;
    }

    function createFigure(layer: HTMLElement, size: number): HTMLImageElement {
        const figure = document.createElement('img');
        figure.src = '/assets/' + pick(svgs);
        figure.alt = '';
        figure.style.width = figure.style.height = `${size}px`;
        layer.append(figure);
        return figure;
    }

    function sendFigure() {
        // Immer nur eine Figur gleichzeitig
        if (front.childElementCount + back.childElementCount > 0) return;

        // Ohne genug Platz neben dem Spielfeld läuft stattdessen eine vorbei
        if (Math.random() < PEEK_CHANCE && peek()) return;
        run();
    }

    function run() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const size = Math.min(width, height) * random(0.65, 0.9);
        const before = -size * 1.25;
        const afterX = width + size * 0.25;
        const afterY = height + size * 0.25;
        const midX = () => random(0, width - size);
        const midY = () => random(0, height - size);

        const path = pick<() => [Point, Point]>([
            // waagerecht
            () => [{ x: before, y: midY() }, { x: afterX, y: midY() }],
            // senkrecht
            () => [{ x: midX(), y: before }, { x: midX(), y: afterY }],
            // beide Diagonalen
            () => [{ x: before, y: before }, { x: afterX, y: afterY }],
            () => [{ x: before, y: afterY }, { x: afterX, y: before }],
        ])();
        if (Math.random() < 0.5) path.reverse();

        const figure = createFigure(front, size);
        const walk = figure.animate(
            { transform: path.map(({ x, y }) => `translate(${x}px, ${y}px)`) },
            { duration: random(1800, 3200), fill: 'both' },
        );
        walk.onfinish = () => figure.remove();

        // Stapfen: von einem Bein aufs andere schwanken. "add" ergänzt die Laufbewegung.
        figure.animate(
            [
                { transform: 'translateY(0) rotate(-9deg)' },
                { transform: 'translateY(-7%) rotate(0deg)' },
                { transform: 'translateY(0) rotate(9deg)' },
            ],
            {
                duration: 220,
                direction: 'alternate',
                iterations: Infinity,
                easing: 'ease-in-out',
                composite: 'add',
            },
        );
    }

    /** Schaut kurz hinter dem Spielfeld hervor. Gibt false zurück, wenn kein Platz ist. */
    function peek(): boolean {
        const panels = ['game-config-form', 'game-info', 'game']
            .map((id) => document.getElementById(id)!.getBoundingClientRect())
            .filter((rect) => rect.width > 0);
        if (panels.length === 0) return false;

        const left = Math.min(...panels.map((rect) => rect.left));
        const right = Math.max(...panels.map((rect) => rect.right));
        const top = Math.min(...panels.map((rect) => rect.top));
        const bottom = Math.max(...panels.map((rect) => rect.bottom));
        const size = Math.min(right - left, bottom - top, 420) * 0.95;

        const sides = [
            { space: left, dx: -1, dy: 0 },
            { space: window.innerWidth - right, dx: 1, dy: 0 },
            { space: top, dx: 0, dy: -1 },
            { space: window.innerHeight - bottom, dx: 0, dy: 1 },
        ].filter(({ space }) => space >= 40);
        if (sides.length === 0) return false;

        const { space, dx, dy } = pick(sides);
        const distance = Math.min(space, size * 0.65);
        // Versteckt liegt die Figur an der Innenkante des Spielfelds
        const x =
            dx === 0 ? random(left, right - size) : dx < 0 ? left : right - size;
        const y =
            dy === 0 ? random(top, bottom - size) : dy < 0 ? top : bottom - size;

        const hidden = `translate(${x}px, ${y}px)`;
        const at = (part: number, angle: number) =>
            `translate(${x + dx * distance * part}px, ${y + dy * distance * part}px) rotate(${angle}deg)`;

        const figure = createFigure(back, size);
        // Nach unten hinausschauende Figuren stehen kopf, damit man ihre obere Hälfte sieht
        const image = dy > 0 ? 'scaleY(-1)' : '';
        const animation = figure.animate(
            [
                { offset: 0, opacity: 0, transform: `${hidden} rotate(0deg) ${image}` },
                { offset: 0.05, opacity: 1 },
                { offset: 0.2, transform: `${at(1, 0)} ${image}` },
                { offset: 0.4, transform: `${at(1, -6)} ${image}` },
                { offset: 0.6, transform: `${at(1, 6)} ${image}` },
                { offset: 0.8, transform: `${at(1, 0)} ${image}` },
                { offset: 0.95, opacity: 1 },
                { offset: 1, opacity: 0, transform: `${hidden} rotate(0deg) ${image}` },
            ],
            { duration: random(1500, 2300), easing: 'linear', fill: 'both' },
        );
        // Kopfüber läge der Drehpunkt sonst am falschen Rand
        figure.style.transformOrigin = '50% 50%';
        animation.onfinish = () => figure.remove();
        return true;
    }

    schedule();

    return () => {
        window.clearTimeout(timeoutId);
        front.remove();
        back.remove();
    };
}
