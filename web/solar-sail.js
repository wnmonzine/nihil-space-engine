// Planar heliocentric state [x, y, vx, vy] in km and seconds.
export const auKm = 149597870.7;
const mu = 1.32712440018e11;
const day = 86400;
const area = 80, mass = 850, pressure = 4.56e-6;
const initial = [auKm, 0, 0, Math.sqrt(mu / auKm)];

export function sailOrbit(angleDegrees) {
 const angle = angleDegrees * Math.PI / 180;
 const cosine = Math.cos(angle), sine = Math.sin(angle);
 const thrustAtOneAu = 2 * pressure * area * cosine ** 2 / mass / 1000;
 const daily = [initial];

 function derivative([x,y,vx,vy]) {
  const r = Math.hypot(x,y), rx = x/r, ry = y/r;
  const thrust = thrustAtOneAu * (auKm/r) ** 2;
  const gravity = -mu / r ** 2;
  return [vx, vy, gravity*rx + thrust*(cosine*rx-sine*ry),
                  gravity*ry + thrust*(cosine*ry+sine*rx)];
 }
 function advance(state, dt) {
  const shifted = (slope, factor) => state.map((v,i) => v + slope[i]*dt*factor);
  const a = derivative(state);
  const b = derivative(shifted(a,.5));
  const c = derivative(shifted(b,.5));
  const d = derivative(shifted(c,1));
  return state.map((v,i) => v + dt*(a[i]+2*b[i]+2*c[i]+d[i])/6);
 }
 return function at(seconds) {
  const days = Math.floor(seconds/day);
  while (daily.length <= days) daily.push(advance(daily[daily.length-1], day));
  const remainder = seconds-days*day;
  const [x,y,vx,vy] = remainder ? advance(daily[days],remainder) : daily[days];
  const r = Math.hypot(x,y);
  return {x,y,r,speed:Math.hypot(vx,vy),normalX:(cosine*x-sine*y)/r,
          normalY:(cosine*y+sine*x)/r,acceleration:thrustAtOneAu*(auKm/r)**2};
 };
}
