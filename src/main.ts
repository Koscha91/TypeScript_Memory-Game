import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import {startGiantFigures} from './giant-figures';
import {MemoryGame} from './memory-game';
import {applyTheme, themes, type ThemeName} from './themes';

const gameConfigFormEl = document.getElementById(
    'game-config-form',
) as HTMLFormElement;
const templateEl = document.getElementById(
    'item-template',
) as HTMLTemplateElement;
const gameInfoEl = document.getElementById('game-info') as HTMLDivElement;
const gameContainer = document.getElementById('game') as HTMLDivElement;
const tryCountEl = document.getElementById('try-count') as HTMLSpanElement;
const timeEl = document.getElementById('time') as HTMLElement;

const themeEl = document.getElementById('theme') as HTMLSelectElement;

applyTheme(themeEl.value as ThemeName);
themeEl.addEventListener('change', () => {
    applyTheme(themeEl.value as ThemeName);
});

const giantFiguresEl = document.getElementById(
    'giant-figures',
) as HTMLInputElement;

let stopGiantFigures: (() => void) | undefined;
let memoryGameInz: MemoryGame | null = null;

function startGameConfigHandler(): void {
    gameConfigFormEl.classList.add('d-none');
    gameContainer.classList.remove('d-none');
    gameInfoEl.classList.remove('d-none');

    if (giantFiguresEl.checked) {
        stopGiantFigures = startGiantFigures(
            themes[themeEl.value as ThemeName].cardSvgs,
        );
    }
}

function endGameConfigHandler(): void {
    gameConfigFormEl.classList.remove('d-none');
    gameInfoEl.classList.add('d-none');
    gameContainer.classList.add('d-none');
    tryCountEl.textContent = '0';
    timeEl.textContent = '0:00';

    stopGiantFigures?.();
    stopGiantFigures = undefined;
    memoryGameInz?.destroyGame();
    memoryGameInz = null;
}

function formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

const resultDialogEl = document.getElementById(
    'result-dialog',
) as HTMLDialogElement;
const resultImageEl = document.getElementById(
    'result-image',
) as HTMLImageElement;
const resultTriesEl = document.getElementById('result-tries') as HTMLElement;
const resultTimeEl = document.getElementById('result-time') as HTMLElement;

function showResult(totalSeconds: number, tryCount: number): void {
    const { cardSvgs } = themes[themeEl.value as ThemeName];
    const svg = cardSvgs[Math.floor(Math.random() * cardSvgs.length)];

    resultImageEl.src = '/assets/' + svg;
    resultTriesEl.textContent = String(tryCount);
    resultTimeEl.textContent = formatTime(totalSeconds);
    resultDialogEl.showModal();
}

document.getElementById('play-again')!.addEventListener('click', () => {
    resultDialogEl.close();
    // Startet mit denselben Einstellungen neu
    gameConfigFormEl.requestSubmit();
});

document.getElementById('back-to-menu')!.addEventListener('click', () => {
    resultDialogEl.close();
});

gameConfigFormEl.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(gameConfigFormEl);
    const cardPairNumber = formData.get('card-pairs');

    if (cardPairNumber) {
        try {
            memoryGameInz = new MemoryGame(
                gameContainer,
                templateEl,
                +cardPairNumber,
                themes[themeEl.value as ThemeName].cardSvgs,
                {
                    onTry: (count) => {
                        tryCountEl.textContent = String(count);
                    },
                    onTime: (totalSeconds) => {
                        timeEl.textContent = formatTime(totalSeconds);
                    },
                    onFinish: (totalSeconds, tryCount) => {
                        endGameConfigHandler();

                        showResult(totalSeconds, tryCount);
                    },
                },
            );
            startGameConfigHandler();
        } catch (error) {
            alert('Das Spiel konnte nicht erstellt werden.');
            console.error(error);
        }
    }
});

gameInfoEl.querySelector('button')!.addEventListener('click', () => {
    endGameConfigHandler();
});
