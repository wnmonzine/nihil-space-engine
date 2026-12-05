// Heliocentric ecliptic state in km and seconds from sail deployment.
export const auKm = 149597870.7;
const mu = 1.32712440018e11;
const day = 86400;
export const contactStart = 23 * 3600;
const initial = [auKm, 0, 0, Math.sqrt(mu / auKm)];
export const deploymentSeconds = 25 * 60;
export function deployedSpan(seconds) {
 const t = Math.max(0, Math.min(1, seconds / deploymentSeconds));
 return t*t*(3-2*t);
}
const maxAcceleration = 2 * 4.56e-6 * 80 / 850 / 1000;
const angularSpeed = Math.sqrt(mu / auKm ** 3);

// The first 23 hours collect science. The final hour reserves the radio.
export function radioCycle(seconds, scheduled = true) {
 if (!scheduled) return {contact:false, queued:Math.floor(seconds*4), sent:0};
 const phase = seconds % day;
 const total = Math.floor(seconds / day) * contactStart * 4;
 const collected = 4 * Math.min(phase, contactStart);
 const sent = Math.min(collected, Math.max(0, phase-contactStart) * 128);
 return {contact:phase >= contactStart, queued:Math.floor(collected-sent), sent:Math.floor(total+sent)};
}

export function referenceEarth(secondsFromJ2000) {
 const longitude = 100.46*Math.PI/180 + angularSpeed*secondsFromJ2000;
 return {x_km:auKm*Math.cos(longitude), y_km:auKm*Math.sin(longitude), z_km:0};
}

export function sailOrbit(angleDegrees) {
 const angle = angleDegrees * Math.PI / 180;
 const cosine = Math.cos(angle), sine = Math.sin(angle);
 const daily = [initial];
 function attitude(x,y,time) {
  const r = Math.hypot(x,y), rx = x/r, ry = y/r;
  const nx = cosine*rx-sine*ry, ny = cosine*ry+sine*rx;
  const incidence = rx*nx+ry*ny;
  // Ideal two-sided reflector: photon momentum always pushes away from the Sun.
  const thrust = maxAcceleration*deployedSpan(time)**2*(auKm/r)**2*incidence*Math.abs(incidence);
  return {nx,ny,thrust,r};
 }
 function derivative([x,y,vx,vy],time) {
  const {nx,ny,thrust,r} = attitude(x,y,time);
  const gravity = -mu / r**3;
  return [vx,vy,gravity*x+thrust*nx,gravity*y+thrust*ny];
 }
 function advance(state,time,dt) {
  if (!dt) return state;
  const shifted = (slope, factor) => state.map((v,i) => v + slope[i]*dt*factor);
  const a = derivative(state,time);
  const b = derivative(shifted(a,.5),time+dt/2);
  const c = derivative(shifted(b,.5),time+dt/2);
  const d = derivative(shifted(c,1),time+dt);
  return state.map((v,i) => v + dt*(a[i]+2*b[i]+2*c[i]+d[i])/6);
 }
 function withinDay(state,time,dt) {
  const end = time+dt;
  const openingEnd = Math.min(end,deploymentSeconds);
  // Resolve the varying light pressure before taking the long cruise step.
  while (time < openingEnd) {
   const step = Math.min(60,openingEnd-time);
   state = advance(state,time,step);
   time += step;
  }
  return advance(state,time,end-time);
 }
 return function at(seconds) {
  const days = Math.floor(seconds/day);
  while (daily.length <= days) {
   const i = daily.length-1;
   daily.push(withinDay(daily[i],i*day,day));
  }
  const [x,y,vx,vy] = withinDay(daily[days],days*day,seconds-days*day);
  const {nx,ny,thrust,r} = attitude(x,y,seconds);
  return {x,y,r,speed:Math.hypot(vx,vy),normalX:nx,normalY:ny,acceleration:Math.abs(thrust)};
 };
}
