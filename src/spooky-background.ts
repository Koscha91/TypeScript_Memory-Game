type Mist = { x: number; y: number; radius: number; speed: number };
type Flyer = { x: number; y: number; size: number; speed: number; phase: number };
type Eyes = { x: number; y: number; size: number; phase: number };

const TAU = Math.PI * 2;

/** Zeichnet eine gruselige Nachtszene. Gibt eine Funktion zum Entfernen zurück. */
export function startSpookyBackground(): () => void {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const c = ctx;

    canvas.className = 'theme-background';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const scene = document.createElement('canvas');
    const s = scene.getContext('2d')!;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = new AbortController();

    let width = 0;
    let height = 0;
    let mist: Mist[] = [];
    let bats: Flyer[] = [];
    let ghosts: Flyer[] = [];
    let eyes: Eyes[] = [];
    let lastTime = 0;
    let frameId = 0;

    function drawBranch(
        x: number,
        y: number,
        length: number,
        angle: number,
        depth: number,
    ) {
        const endX = x + Math.cos(angle) * length;
        const endY = y + Math.sin(angle) * length;
        s.lineWidth = depth * 2.2;
        s.beginPath();
        s.moveTo(x, y);
        s.lineTo(endX, endY);
        s.stroke();
        if (depth > 1) {
            drawBranch(endX, endY, length * 0.72, angle - 0.55, depth - 1);
            drawBranch(endX, endY, length * 0.68, angle + 0.4, depth - 1);
        }
    }

    function drawHouse(x: number, baseY: number, size: number) {
        s.fillStyle = '#0d0716';
        s.fillRect(x - size * 0.4, baseY - size * 0.6, size * 0.8, size * 0.7);
        s.fillRect(x + size * 0.15, baseY - size, size * 0.28, size);
        s.beginPath();
        s.moveTo(x - size * 0.5, baseY - size * 0.6);
        s.lineTo(x - size * 0.1, baseY - size * 1.05);
        s.lineTo(x + size * 0.35, baseY - size * 0.6);
        s.moveTo(x + size * 0.08, baseY - size);
        s.lineTo(x + size * 0.29, baseY - size * 1.45);
        s.lineTo(x + size * 0.5, baseY - size);
        s.fill();

        s.fillStyle = '#ffb02e';
        for (const [dx, dy] of [
            [-0.27, 0.45],
            [-0.03, 0.45],
            [0.24, 0.85],
        ]) {
            s.fillRect(x + size * dx, baseY - size * dy, size * 0.1, size * 0.15);
        }
    }

    function drawScene() {
        const sky = s.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#0a0515');
        sky.addColorStop(0.6, '#2b1145');
        sky.addColorStop(1, '#1d4030');
        s.fillStyle = sky;
        s.fillRect(0, 0, width, height);

        s.save();
        s.shadowColor = '#ff9d2e';
        s.shadowBlur = 60;
        s.fillStyle = '#ffc163';
        s.beginPath();
        s.arc(width * 0.82, height * 0.18, 46, 0, TAU);
        s.fill();
        s.restore();

        const groundY = height * 0.86;
        drawHouse(width * 0.8, groundY, Math.min(height * 0.24, width * 0.22));

        s.strokeStyle = '#0d0716';
        s.lineCap = 'round';
        const branch = Math.min(height * 0.14, 110);
        drawBranch(width * 0.08, groundY + 15, branch, -1.45, 6);
        drawBranch(width * 0.96, groundY + 15, branch * 0.8, -1.7, 6);

        s.fillStyle = '#0d0716';
        s.beginPath();
        s.moveTo(0, height);
        for (let x = 0; x <= width + 10; x += 10) {
            s.lineTo(x, groundY + Math.sin(x / 130) * 9);
        }
        s.lineTo(width + 10, height);
        s.fill();

        // Grabsteine
        for (const pos of [0.2, 0.34, 0.5, 0.63]) {
            const x = pos * width;
            s.fillStyle = '#4a4458';
            s.beginPath();
            s.arc(x, groundY - 18, 17, Math.PI, 0);
            s.lineTo(x + 17, groundY + 20);
            s.lineTo(x - 17, groundY + 20);
            s.fill();
            s.fillStyle = '#292335';
            s.fillRect(x - 2, groundY - 25, 4, 24);
            s.fillRect(x - 8, groundY - 19, 16, 4);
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
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
        s.setTransform(ratio, 0, 0, ratio, 0, 0);
        drawScene();

        mist = Array.from({ length: 9 }, () => ({
            x: Math.random() * width,
            y: height * (0.82 + Math.random() * 0.16),
            radius: 110 + Math.random() * 130,
            speed: 8 + Math.random() * 16,
        }));
        bats = Array.from({ length: width < 600 ? 5 : 9 }, () => ({
            x: Math.random() * width,
            y: height * (0.05 + Math.random() * 0.5),
            size: 10 + Math.random() * 14,
            speed: 45 + Math.random() * 60,
            phase: Math.random() * TAU,
        }));
        ghosts = Array.from({ length: 3 }, (_, i) => ({
            x: (width * (i + 0.5)) / 3,
            y: height * (0.35 + i * 0.15),
            size: 24 + i * 6,
            speed: 14 + i * 7,
            phase: i * 2,
        }));
        eyes = Array.from({ length: 6 }, (_, i) => ({
            x: ((i + 0.5) / 6) * width,
            y: height * (0.91 + Math.random() * 0.06),
            size: 4 + Math.random() * 3,
            phase: Math.random() * TAU,
        }));
    }

    function drawBat(bat: Flyer, time: number) {
        const z = bat.size;
        const y = bat.y + Math.sin(time * 2 + bat.phase) * 14;
        const wing = Math.sin(time * 11 + bat.phase) * z * 0.6;
        c.fillStyle = '#05030a';
        c.beginPath();
        for (const side of [-1, 1]) {
            c.moveTo(bat.x, y - z * 0.2);
            c.quadraticCurveTo(
                bat.x + side * z * 0.7,
                y - z * 0.7 - wing,
                bat.x + side * z * 1.6,
                y - wing,
            );
            c.quadraticCurveTo(bat.x + side * z * 0.7, y, bat.x, y + z * 0.4);
        }
        c.fill();
        c.beginPath();
        c.arc(bat.x, y, z * 0.3, 0, TAU);
        c.fill();
    }

    function drawGhost(ghost: Flyer, time: number) {
        const z = ghost.size;
        const x = ghost.x;
        const y = ghost.y + Math.sin(time + ghost.phase) * 22;
        c.globalAlpha = 0.45 + Math.sin(time * 0.8 + ghost.phase) * 0.2;
        c.fillStyle = '#e8f5ee';
        c.beginPath();
        c.arc(x, y, z, Math.PI, 0);
        c.lineTo(x + z, y + z * 1.4);
        for (let i = 0; i < 4; i++) {
            const right = x + z - i * z * 0.5;
            c.quadraticCurveTo(
                right - z * 0.25,
                y + z * (i % 2 === 0 ? 0.9 : 1.9),
                right - z * 0.5,
                y + z * 1.4,
            );
        }
        c.fill();
        c.fillStyle = '#160b24';
        c.beginPath();
        c.arc(x - z * 0.35, y, z * 0.16, 0, TAU);
        c.arc(x + z * 0.35, y, z * 0.16, 0, TAU);
        c.fill();
        c.beginPath();
        c.ellipse(x, y + z * 0.5, z * 0.16, z * 0.25, 0, 0, TAU);
        c.fill();
        c.globalAlpha = 1;
    }

    function draw(time: number, delta: number) {
        c.drawImage(scene, 0, 0, width, height);

        for (const eye of eyes) {
            // Kurzes Blinzeln
            if (Math.sin(time * 0.9 + eye.phase) > 0.94) continue;
            c.fillStyle = '#b6ff3b';
            c.beginPath();
            c.ellipse(eye.x - eye.size * 1.4, eye.y, eye.size, eye.size * 0.7, 0.3, 0, TAU);
            c.fill();
            c.beginPath();
            c.ellipse(eye.x + eye.size * 1.4, eye.y, eye.size, eye.size * 0.7, -0.3, 0, TAU);
            c.fill();
            c.fillStyle = '#0d0716';
            for (const side of [-1.4, 1.4]) {
                c.fillRect(eye.x + eye.size * side - 1, eye.y - eye.size * 0.6, 2, eye.size * 1.2);
            }
        }

        for (const bat of bats) {
            bat.x += bat.speed * delta;
            if (bat.x > width + 50) bat.x = -50;
            drawBat(bat, time);
        }
        for (const ghost of ghosts) {
            ghost.x += ghost.speed * delta;
            if (ghost.x > width + 60) ghost.x = -60;
            drawGhost(ghost, time);
        }
        for (const cloud of mist) {
            cloud.x += cloud.speed * delta;
            if (cloud.x - cloud.radius > width) cloud.x = -cloud.radius;
            const fog = c.createRadialGradient(
                cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.radius,
            );
            fog.addColorStop(0, 'rgba(150, 220, 170, 0.16)');
            fog.addColorStop(1, 'rgba(150, 220, 170, 0)');
            c.fillStyle = fog;
            c.fillRect(
                cloud.x - cloud.radius, cloud.y - cloud.radius,
                cloud.radius * 2, cloud.radius * 2,
            );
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

    const { signal } = listeners;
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
