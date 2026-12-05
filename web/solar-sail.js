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
export function radioCycle(seconds) {
 const phase = seconds % day;
 const total = Math.floor(seconds / day) * contactStart * 4;
 const collected = 4 * Math.min(phase, contactStart);
 const sent = Math.min(collected, Math.max(0, phase-contactStart) * 128);
 return {contact:phase >= contactStart, queued:Math.floor(collected-sent), sent:Math.floor(total+sent)};
}

export function sailOrbit(angleDegrees, deploymentEpoch = 852033600, scheduleContacts = true) {
 const angle = angleDegrees * Math.PI / 180;
 const cosine = Math.cos(angle), sine = Math.sin(angle);
 const daily = [initial];
 function attitude(x,y,time,contact) {
  const r = Math.hypot(x,y), rx = x/r, ry = y/r;
  // Circular Earth's mean longitude at J2000, propagated to the observation.
  const longitude = 100.46*Math.PI/180 + angularSpeed*(deploymentEpoch+time);
  const dx = auKm*Math.cos(longitude)-x, dy = auKm*Math.sin(longitude)-y;
  const range = Math.hypot(dx,dy);
  const nx = contact && range>0 ? dx/range : cosine*rx-sine*ry;
  const ny = contact && range>0 ? dy/range : cosine*ry+sine*rx;
  const incidence = rx*nx+ry*ny;
  // Ideal two-sided reflector: photon momentum always pushes away from the Sun.
  const thrust = maxAcceleration*deployedSpan(time)**2*(auKm/r)**2*incidence*Math.abs(incidence);
  return {nx,ny,range,thrust,r};
 }
 function derivative([x,y,vx,vy],time,contact) {
  const {nx,ny,thrust,r} = attitude(x,y,time,contact);
  const gravity = -mu / r**3;
  return [vx,vy,gravity*x+thrust*nx,gravity*y+thrust*ny];
 }
 function advance(state,time,dt,contact) {
  if (!dt) return state;
  const shifted = (slope, factor) => state.map((v,i) => v + slope[i]*dt*factor);
  const a = derivative(state,time,contact);
  const b = derivative(shifted(a,.5),time+dt/2,contact);
  const c = derivative(shifted(b,.5),time+dt/2,contact);
  const d = derivative(shifted(c,1),time+dt,contact);
  return state.map((v,i) => v + dt*(a[i]+2*b[i]+2*c[i]+d[i])/6);
 }
 function withinDay(state,time,dt) {
  const end = time+dt;
  const sailingEnd = scheduleContacts ? Math.min(end,time+contactStart) : end;
  const openingEnd = Math.min(sailingEnd,deploymentSeconds);
  // Resolve the varying light pressure before taking the long cruise step.
  while (time < openingEnd) {
   const step = Math.min(60,openingEnd-time);
   state = advance(state,time,step,false);
   time += step;
  }
  const atContact = advance(state,time,sailingEnd-time,false);
  if (end === sailingEnd) return atContact;
  return advance(atContact,sailingEnd,end-sailingEnd,true);
 }
 return function at(seconds) {
  const days = Math.floor(seconds/day);
  while (daily.length <= days) {
   const i = daily.length-1;
   daily.push(withinDay(daily[i],i*day,day));
  }
  const [x,y,vx,vy] = withinDay(daily[days],days*day,seconds-days*day);
  const {nx,ny,range,thrust,r} = attitude(x,y,seconds,scheduleContacts && seconds%day>=contactStart);
  return {x,y,r,speed:Math.hypot(vx,vy),normalX:nx,normalY:ny,range,acceleration:Math.abs(thrust)};
 };
}
