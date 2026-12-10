export type MemoryGameCallbacks = {
    onTry: (count: number) => void;
    onTime: (seconds: number) => void;
    onFinish: (seconds: number, count: number) => void;
};

export class MemoryGame {
    private hostEl: HTMLDivElement;
    private templateEl: HTMLTemplateElement;
    private pairsCount: number;
    private readonly cardSvgs: string[] = [
        'emoji-angry-fill.svg',
        'emoji-grin-fill.svg',
        'emoji-laughing-fill.svg',
        'emoji-smile-upside-down-fill.svg',
        'emoji-sunglasses-fill.svg',
        'heart-arrow.svg',
        'heartbreak-fill.svg',
        'peace-fill.svg',
        'valentine.svg',
        'valentine2.svg',
    ];
    private locked = false;
    private tryCount: number = 0;
    private callbacks: MemoryGameCallbacks;
    private seconds: number = 0;
    private gameStarted: boolean = false;
    private foundPairs: number = 0;
    private timerId?: number;
    private hideTimeoutId?: number;

    constructor(
        hostEl: HTMLDivElement,
        templateEl: HTMLTemplateElement,
        pairsCount: number,
        callbacks: MemoryGameCallbacks,
    ) {
        if (pairsCount > this.cardSvgs.length) {
            throw new Error('not enough svgs available');
        }

        this.hostEl = hostEl;
        this.templateEl = templateEl;
        this.pairsCount = pairsCount;
        this.callbacks = callbacks;

        this.buildGame();
    }

    private startTimer() {
        this.timerId = window.setInterval(() => {
            this.seconds++;
            this.callbacks.onTime(this.seconds);
        }, 1000);
    }

    private stopTimer() {
        window.clearInterval(this.timerId);
        this.timerId = undefined;
    }

    private buildGame() {
        this.hostEl.setAttribute('data-pairs', String(this.pairsCount));

        this.getTileElements().forEach((svg) => {
            const importTemplate = document.importNode(
                this.templateEl.content,
                true,
            );

            const tileEl = importTemplate.querySelector(
                'button',
            ) as HTMLButtonElement;

            importTemplate.querySelector('img')!.src = import.meta.env.BASE_URL + 'assets/' + svg;

            tileEl.addEventListener('click', () =>
                this.handleTileClick(tileEl),
            );

            this.hostEl.append(tileEl);
        });
    }

    private handleTileClick(tileEl: HTMLButtonElement) {
        if (!this.gameStarted) {
            this.gameStarted = true;
            this.startTimer();
        }

        if (
            tileEl.classList.contains('hidden') ||
            this.locked ||
            tileEl.classList.contains('selected')
        ) {
            return;
        }

        tileEl.classList.add('selected');

        const selectedItems =
            this.hostEl.querySelectorAll<HTMLButtonElement>('.item.selected');

        if (selectedItems.length === 2) {
            const tilesEqual =
                selectedItems[0].querySelector('img')!.src ===
                selectedItems[1].querySelector('img')!.src;
            this.locked = true;

            this.hideTimeoutId = window.setTimeout(() => {
                selectedItems.forEach((item) => {
                    item.classList.remove('selected');

                    if (tilesEqual) {
                        item.classList.add('hidden');
                        item.disabled = true;
                    }
                });

                this.locked = false;

                if (tilesEqual) {
                    this.foundPairs++;
                    if (this.foundPairs === this.pairsCount) {
                        this.stopTimer();

                        this.callbacks.onFinish(this.seconds, this.tryCount);
                    }
                }
            }, 2000);

            this.tryCount++;
            this.callbacks.onTry(this.tryCount);
        }
    }

    private getTileElements(): string[] {
        const possibleSvgs = [...this.cardSvgs];
        const usedSvgs: string[] = [];

        while (usedSvgs.length < this.pairsCount) {
            const index = Math.floor(Math.random() * possibleSvgs.length);
            const svg = possibleSvgs.splice(index, 1)[0];
            usedSvgs.push(svg);
        }

        const pot = [...usedSvgs, ...usedSvgs];
        const result: string[] = [];

        while (pot.length > 0) {
            const index = Math.floor(Math.random() * pot.length);
            result.push(pot.splice(index, 1)[0]);
        }
        return result;
    }

    public destroyGame() {
        this.stopTimer();
        window.clearTimeout(this.hideTimeoutId);
        this.hostEl.textContent = '';
    }
}
