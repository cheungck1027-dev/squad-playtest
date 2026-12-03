export const STREET_REPEAT = 12;
export const STREET_STEEL = [];
export const STREET_LIGHTS = [];
const steel = '#3f4148', edge = '#707079', bolt = '#8b7771', paint = '#a68a66', glass = '#ffdc91';
function bar(x1,y1,z1,x2,y2,z2,width,depth,color) {
STREET_STEEL.push({x1,y1,z1,x2,y2,z2,width,depth,color});
}
for (const side of [-1,1]) {
const x = side * 1.28;
for (let i=0; i<3; i++) {
const z = 1+i*4+(side>0 ? 1.35 : 0);
bar(x,.04,z,x,.23,z,.105,.10,bolt);
bar(x,.22,z,x,1.27,z,.038,.044,steel);
bar(x,1.24,z,x-side*.21,1.40,z,.04,.041,edge);
bar(x-side*.21,1.40,z,x-side*.37,1.40,z,.036,.09,steel);
bar(x-side*.22,1.374,z,x-side*.35,1.374,z,.018,.079,glass);
STREET_LIGHTS.push([x-side*.29,1.37,z]);
bar(x,.43,z,x,.47,z,.042,.048,paint);
}
const end = side > 0 ? .91 : 1.08, near = side*1.66, far = side*1.99, z = 8;
bar(near,-.10,z,near,1.82,z,.072,.085,steel);
bar(far,-.12,z,far,1.82,z,.066,.085,edge);
bar(far,.16,z,near,.88,z,.039,.060,edge);
bar(near,.90,z,far,1.62,z,.039,.060,edge);
bar(far,1.68,z,side*end,1.68,z,.045,.084,steel);
bar(far,1.84,z,side*end,1.84,z,.045,.084,edge);
for (let bay=0; bay<3; bay++) {
const a = 1.99 + (end-1.99)*bay/3, b = 1.99 + (end-1.99)*(bay+1)/3;
bar(side*a,1.69+(bay%2)*.14,z,side*b,1.83-(bay%2)*.14,z,.032,.052,steel);
}
bar(side*(end+.14),1.66,z,side*(end+.14),1.48,z,.076,.067,bolt);
}

//# sourceURL=src/column/street-fixtures.js