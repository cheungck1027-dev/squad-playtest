export const GATE_OPS = {
add: { symbol: '+', good: true },
mul: { symbol: '×', good: true },
sub: { symbol: '−', good: false },
div: { symbol: '÷', good: false },
};
export const GATE_RULE_TYPES =  ([
'mulGateBonus', 'addGateBonus', 'subGateCostScale', 'divGateCostScale', 'overdriveExtend', 'gateShootRaise',
]);

//# sourceURL=src/data/gates.js