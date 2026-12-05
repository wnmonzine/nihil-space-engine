const element = id => document.getElementById(id);
const form = element('command-form');
const scenario = element('scenario');
const send = element('send');
const advance = element('next-event');
const status = element('status');
const list = element('events');

const eventLabels = {
  contact_paused: 'Reception paused',
  contact_resumed: 'Reception resumed',
  safe_mode_entered: 'Power loss · science instruments switched off',
  alert_confirmed: 'Safe-mode alert confirmed on Earth',
  resume_accepted: 'Restart accepted · science collection resumed',
  resume_refused: 'Restart refused · insufficient power',
  resume_result_received: 'Restart decision confirmed on Earth',
  command_sent: 'Command sent',
  command_received: 'Command received',
  reply_ready: 'Reply ready',
  downlink_started: 'Downlink started',
  first_bit_received: 'First bit received',
  reply_received: 'Complete reply received',
};

let snapshot;

function duration(milliseconds) {
  const seconds = Math.round(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours && `${hours}h`, minutes && `${minutes}m`, `${seconds % 60}s`].filter(Boolean).join(' ');
}

function upcoming() {
  return snapshot?.events.find(event => !event.reached);
}

function render(data) {
  const power = data.power;
  const recovery = data.operation?.startsWith('resume_');
  const complete = data.received_bytes === data.reply_bytes;
  const showPhoto = complete && data.operation === 'photo';
  element('received-photo').hidden = !showPhoto;
  if (showPhoto) {
    const params = new URLSearchParams({epoch: data.epoch, schedule: data.scenario, elapsed_ms: data.elapsed_ms});
    element('downlinked-image').src = './api/sabia-1/photo?' + params;
  } else {
    element('downlinked-image').removeAttribute('src');
  }
  element('recovery-actions').hidden = !(complete && ['power_fault', 'resume_low'].includes(data.operation)
    && Math.ceil(data.reply_j2000_ms / 1000) <= 1609415999 - 86400);
  element('resume-low').hidden = data.operation === 'resume_low';

  element('power-panel').hidden = !power;
  if (power) {
    element('onboard-mode').textContent = power.onboard;
    element('earth-mode').textContent = power.earth_confirmed;
    element('power-budget').textContent = power.load_w + ' W used / ' + power.available_w + ' W available';
    element('power-deficit').textContent = power.trigger_deficit_w + ' W';
    element('instruments').textContent = power.onboard === 'safe' ? 'Science payload off · computer, heaters and attitude control on' : 'Science payload powered';
    element('science-store').textContent = power.science_bytes + ' bytes';
    element('alert-delay').parentElement.hidden = recovery;
    element('alert-delay').textContent = power.earth_confirmed === 'safe' ? duration(power.alert_delay_ms) : 'Awaiting confirmation';
  }
  element('metrics').hidden = false;
  element('received').textContent = data.received_bytes + ' / ' + data.reply_bytes;
  element('clock').textContent = duration(data.elapsed_ms);
  element('light-time').textContent = duration(data.light_time_ms);
  element('processing').textContent = duration(data.processing_ms);
  element('contact-wait').textContent = duration(data.contact_wait_ms);
  element('downlink').textContent = `${data.downlink_bps} bit/s · ${duration(data.serialization_ms)}`;

  const rows = data.events.map(event => {
    const row = document.createElement('li');
    row.classList.toggle('reached', event.reached);
    const title = document.createElement('strong');
    title.textContent = eventLabels[event.kind];
    const details = document.createElement('small');
    const endpoint = event.endpoint === 'earth' ? 'Earth' : 'Sabiá-1';
    const phase = event.reached ? 'Reached' : 'Expected';
    details.textContent = `${endpoint} · +${duration(event.elapsed_ms)} · ${phase}`;
    if (data.epoch !== undefined) {
      const instant = new Date(j2000 + data.epoch * 1000 + Math.round(event.elapsed_ms / 1000) * 1000);
      details.textContent += ' · ' + instant.toISOString().slice(0, 19).replace('T', ' ') + ' TDB';
    }
    row.append(title, details);
    return row;
  });
  list.replaceChildren(...rows);

  const latest = data.events.findLast(event => event.reached);
  status.textContent = data.received_bytes === data.reply_bytes
    ? `Earth received the complete ${data.received_bytes.toLocaleString('en')} byte reply.`
    : `${eventLabels[latest.kind]}. Awaiting ${eventLabels[upcoming().kind].toLowerCase()}.`;
  if (recovery && complete) {
    status.textContent = power.earth_confirmed === 'safe'
      ? 'Earth confirmed refusal: 85 W available, 95 W required.'
      : 'Earth confirmed restart: 180 W available, 95 W required.';
  }
  send.textContent = 'Restart telemetry exchange';
}

let observationRequest = 0;
async function observe(name, elapsed, epoch, operation = 'telemetry') {
  const request = ++observationRequest;
  send.disabled = true;
  advance.disabled = true;
  scenario.disabled = true;
  try {
    const params = new URLSearchParams({ scenario: name, elapsed_ms: String(elapsed) });
    let path = './api/sabia-1';
    if (epoch !== undefined) {
      path += '/prediction';
      params.set('epoch', epoch);
      params.set('operation', operation);
      params.set('schedule', name);
    }
    const response = await fetch(path + '?' + params);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const observation = await response.json();
    if (request !== observationRequest) return;
    snapshot = observation;
    render(snapshot);
    inspectEquipment();
  } catch {
    if (request !== observationRequest) return;
    status.textContent = 'Unable to load the mission state. Try again.';
  } finally {
    if (request !== observationRequest) return;
    send.disabled = false;
    scenario.disabled = false;
    advance.disabled = !upcoming();
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!send.disabled) observe(scenario.value, 0);
});

advance.addEventListener('click', () => {
  const next = upcoming();
  if (next && !advance.disabled) observe(snapshot.scenario, next.elapsed_ms, snapshot.epoch, snapshot.operation);
});

for (const [id, operation] of [['resume-low', 'resume_low'], ['resume-restored', 'resume_restored']]) {
  element(id).onclick = () => {
    if (!send.disabled) observe(snapshot.scenario, 0, Math.ceil(snapshot.reply_j2000_ms / 1000), operation);
  };
}

const comparison = element('comparison-form');
const predictions = element('predictions');
// Encode the TDB calendar on a uniform axis using Date's UTC methods.
const j2000 = Date.UTC(2000, 0, 1, 12);
let comparisonRequest = 0;
async function compareDates() {
  const request = ++comparisonRequest;
  predictions.textContent = 'Calculating signal times…';
  try {
    const cards = await Promise.all(['first-date', 'second-date'].map(async id => {
      const input = element(id);
      const date = input.value;
      const epoch = (input.valueAsNumber - j2000) / 1000;
      const schedule = element('station').value;
      const response = await fetch('./api/sabia-1/prediction?epoch=' + epoch + '&schedule=' + schedule);
      if (!response.ok) throw new Error('Prediction unavailable');
      const result = await response.json();
      const arrival = new Date(j2000 + Math.round(result.reply_j2000_ms / 1000) * 1000);
      const card = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = date;
      const metrics = document.createElement('dl');
      metrics.className = 'metrics';
      for (const [name, value] of [
        ['Range at send', result.range_au.toFixed(3) + ' AU'],
        ['Uplink', duration(result.uplink_ms)],
        ['Downlink · first bit', duration(result.downlink_ms)],
        ['Station wait', duration(result.contact_wait_ms)],
        ['Transmission', duration(result.serialization_ms)],
        ['Full reply at Earth', arrival.toISOString().slice(0, 19).replace('T', ' ') + ' TDB'],
      ]) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = name;
        detail.textContent = value;
        row.append(term, detail);
        metrics.append(row);
      }
      const start = document.createElement('button');
      start.textContent = 'Send command for ' + date;
      start.onclick = () => observe(schedule, 0, epoch);
      const fault = document.createElement('button');
      fault.textContent = 'Simulate power loss for ' + date;
      fault.onclick = () => observe(schedule, 0, epoch, 'power_fault');
      const photo = document.createElement('button');
      photo.textContent = 'Request spacecraft image for ' + date;
      photo.onclick = () => observe(schedule, 0, epoch, 'photo');
      card.append(title, metrics, start, photo, fault);
      return card;
    }));
    if (request === comparisonRequest) predictions.replaceChildren(...cards);
  } catch {
    if (request === comparisonRequest) predictions.textContent = 'Could not calculate these dates. Try again.';
  }
}
comparison.addEventListener('submit', event => {
  event.preventDefault();
  compareDates();
});
compareDates();

element('station').addEventListener('change', compareDates);

const equipment = element('equipment');
const perspective = element('perspective');
function inspectEquipment() {
  const output = element('equipment-state');
  const canvas = element('spacecraft');
  const visibleMode = perspective.value === 'earth' ? snapshot?.power?.earth_confirmed : snapshot?.power?.onboard;
  canvas.dataset.reduced = String(visibleMode === 'safe' && ['instruments','generators'].includes(equipment.value));
  canvas.dispatchEvent(new Event('equipmentstate'));
  if (equipment.value === 'photovoltaics') {
    output.textContent = 'Two Sun-tracking wings · 1.20 m² active area. Mission Control shows their ideal electrical output during the solar sail flight.';
    return;
  }
  if (equipment.value === 'sail') {
    output.textContent = '80 m² projected area · four composite booms. Select Sabiá-1 in Mission Control to change the sail angle.';
    return;
  }
  if (!snapshot) {
    output.textContent = 'Choose a date and run an exchange to inspect telemetry.';
    return;
  }
  const earth = perspective.value === 'earth';
  const power = snapshot.power;
  if (equipment.value === 'antenna') {
    const complete = snapshot.received_bytes === snapshot.reply_bytes;
    if (earth) {
      output.textContent = complete ? 'Complete message received on Earth.' :
        snapshot.events.some(e => e.kind === 'first_bit_received' && e.reached)
          ? 'Signal detected on Earth · awaiting complete message.' : 'Awaiting signal on Earth.';
    } else {
      output.textContent = snapshot.transmitting ? 'Radio transmitting · signal in flight.' :
        snapshot.in_flight ? 'Radio idle · signal in flight.' : 'Radio idle.';
    }
  } else if (!power) {
    output.textContent = 'Run a power-loss exercise to inspect electrical telemetry.';
  } else {
    const safe = (earth ? power.earth_confirmed : power.onboard) === 'safe';
    if (equipment.value === 'generators') {
      output.textContent = (earth && safe && snapshot.operation?.startsWith('resume_') ? 85 : earth && !safe ? snapshot.nominal_supply_w : power.available_w) + ' W available across three generators.';
    } else if (safe) {
      output.textContent = 'Science collection stopped · ' + snapshot.science_load_w + ' W released · ' + (earth ? 240 : power.science_bytes) + ' bytes preserved.';
    } else {
      output.textContent = 'Science payload nominal · ' + snapshot.science_load_w + ' W allocated.';
    }
  }
}
equipment.addEventListener('change', inspectEquipment);
perspective.addEventListener('change', inspectEquipment);
inspectEquipment();
import('./sabia-model.js').catch(() => {
  element('model-status').textContent = '3D unavailable. Select equipment below to inspect telemetry.';
});
