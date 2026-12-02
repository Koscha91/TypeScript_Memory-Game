import {startAnimalBackground} from './animal-background';
import {startChristmasBackground} from './christmas-background';
import {startFoodBackground} from './food-background';
import {startMonsterBackground} from './monster-background';
import {startSpookyBackground} from './spooky-background';

export type ThemeName = 'spooky' | 'christmas' | 'food' | 'monster' | 'animal';

type Theme = {
    cardSvgs: string[];
    startBackground: () => () => void;
};

const svgNames = (prefix: string, names: string[]) =>
    names.map((name) => `${prefix}-${name}.svg`);

const foodSvgs = svgNames('food', [
    'apple', 'banana', 'carrot', 'pizza', 'cheese',
    'strawberry', 'ice-cream', 'bread', 'egg', 'melon',
    'grapes', 'cherry', 'donut', 'pear', 'burger', 'cupcake',
    'watermelon', 'lemon', 'cookie', 'corn',
]);

const monsterSvgs = svgNames('monster', [
    'cyclops', 'horned', 'furry', 'three-eyes', 'octopus',
    'slime', 'winged', 'robotooth', 'worm', 'yeti',
    'blob', 'spiky', 'ghosty', 'boxy', 'snail', 'bat',
    'mummy', 'alien', 'ghoul', 'tentacle',
]);

const animalSvgs = svgNames('animal', [
    'cat', 'dog', 'panda', 'fox', 'frog',
    'pig', 'elephant', 'penguin', 'rabbit', 'lion',
    'mouse', 'owl', 'cow', 'chick', 'bear', 'turtle',
    'koala', 'monkey', 'giraffe', 'hedgehog',
]);

export const themes: Record<ThemeName, Theme> = {
    spooky: {
        cardSvgs: svgNames('spooky', [
            'ghost', 'pumpkin', 'bat', 'spider', 'skull',
            'eyeball', 'cauldron', 'tombstone', 'monster', 'witch-hat',
            'candle', 'owl', 'moon', 'coffin', 'potion', 'broom',
            'crow', 'web', 'zombie-hand', 'cat',
        ]),
        startBackground: startSpookyBackground,
    },
    christmas: {
        cardSvgs: svgNames('christmas', [
            'tree', 'gift', 'bell', 'bauble', 'snowman',
            'snowflake', 'star', 'candle', 'candy-cane', 'gingerbread',
            'sock', 'reindeer', 'mitten', 'wreath', 'sled', 'cookie',
            'angel', 'santa-hat', 'lantern', 'penguin',
        ]),
        startBackground: startChristmasBackground,
    },
    food: {
        cardSvgs: foodSvgs,
        startBackground: () => startFoodBackground(foodSvgs),
    },
    monster: {
        cardSvgs: monsterSvgs,
        startBackground: () => startMonsterBackground(monsterSvgs),
    },
    animal: {
        cardSvgs: animalSvgs,
        startBackground: () => startAnimalBackground(animalSvgs),
    },
};

let stopBackground: (() => void) | undefined;

export function applyTheme(name: ThemeName): void {
    stopBackground?.();
    document.documentElement.dataset.theme = name;
    document.documentElement.dataset.bsTheme =
        name === 'spooky' || name === 'monster' ? 'dark' : 'light';
    stopBackground = themes[name].startBackground();
}
