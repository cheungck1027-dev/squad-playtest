import { chapterOf } from '@ns/src/data/story.js';
const profiles = {
a: { light: '#e7bc84', fog: '#ba9384', rail: '#807776', blocks: [[0, 0, .31, .16, .26], [0, .16, .045, .29, .045], [0, .36, .19, .035, .045]] },
b: { light: '#82c6c3', fog: '#799b9f', rail: '#587c80', blocks: [[-.095, 0, .065, .5, .11], [.095, 0, .065, .5, .11], [0, .40, .26, .065, .11]] },
c: { light: '#c29ecb', fog: '#89778e', rail: '#76617e', blocks: [[0, 0, .20, .22, .18], [0, .22, .13, .22, .12], [0, .44, .07, .14, .07]] },
d: { light: '#9cbddc', fog: '#788ba6', rail: '#62778b', blocks: [[0, 0, .09, .54, .10], [0, .27, .26, .045, .22], [0, .40, .21, .045, .17], [0, .53, .14, .045, .12]] },
e: { light: '#e9c5a1', fog: '#b29e87', rail: '#8b7e6f', blocks: [[-.1, 0, .06, .44, .10], [.1, 0, .06, .44, .10], [0, .02, .25, .05, .1], [0, .42, .25, .05, .1]] },
};
export const routeLandmark = (s) => profiles[chapterOf(s.stage?.endless ? 1 + ((Math.max(1, s.wave) - 1) % 20) : s.stageNo || 1).id];
export const MARKER_GAP = 6;
export const MARKER_SIDE = 1.38;

//# sourceURL=src/column/landmarks.js