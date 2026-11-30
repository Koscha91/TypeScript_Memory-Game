import './style.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import {MemoryGame} from './memory-game';
import {startChristmasBackground} from './christmas-background';

startChristmasBackground();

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

let memoryGameInz: MemoryGame | null = null;

function startGameConfigHandler(): void {
    gameConfigFormEl.classList.add('d-none');
    gameContainer.classList.remove('d-none');
    gameInfoEl.classList.remove('d-none');
}

function endGameConfigHandler(): void {
    gameConfigFormEl.classList.remove('d-none');
    gameInfoEl.classList.add('d-none');
    gameContainer.classList.add('d-none');
    tryCountEl.textContent = '0';
    timeEl.textContent = '0:00';

    memoryGameInz?.destroyGame();
    memoryGameInz = null;
}

function formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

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
                {
                    onTry: (count) => {
                        tryCountEl.textContent = String(count);
                    },
                    onTime: (totalSeconds) => {
                        timeEl.textContent = formatTime(totalSeconds);
                    },
                    onFinish: (totalSeconds, tryCount) => {
                        endGameConfigHandler();

                        alert(
                            `Gewonnen!!! ${tryCount} Versuche in ${formatTime(totalSeconds)}!`,
                        );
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
