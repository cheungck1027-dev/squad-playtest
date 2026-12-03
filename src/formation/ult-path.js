export function ultPath(hasShow, res) {
if (!hasShow) return 'cutin';
if (res === 'busy') return 'log';
return res ? 'domain' : 'cutin';
}

//# sourceURL=src/formation/ult-path.js