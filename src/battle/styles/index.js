import { blade } from '@ns/src/battle/styles/blade.js';
import { drones } from '@ns/src/battle/styles/drones.js';
import { formula } from '@ns/src/battle/styles/formula.js';
import { gun } from '@ns/src/battle/styles/gun.js';
import { shield } from '@ns/src/battle/styles/shield.js';
const BEHAVIORS = { gun, blade, shield, formula, drones };
export function getStyleBehavior(id) {
const b = BEHAVIORS[id];
if (!b) throw new Error(`戰鬥風格 ${id} 未登記行為`);
return b;
}

//# sourceURL=src/battle/styles/index.js