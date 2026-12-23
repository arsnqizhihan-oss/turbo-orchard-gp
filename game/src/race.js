// Race simulation: eight karts, three laps, drift boosts, item boxes,
// shells and peels. Pure state stepping so screenshots can stage moments.
import { GRID_SIZE, ITEMS, KARTS, POINTS_TABLE } from './data.js';
import { buildTrack, gridSlot, nearestOnTrack, pointAt } from './track.js';

export function makeRace(trackDef, playerKartIndex) {
  const track = buildTrack(trackDef);
  const racers = [];
  for (let slot = 0; slot < GRID_SIZE; slot++) {
    const kartIndex = slot === 3 ? playerKartIndex : (slot * 2 + 1) % KARTS.length;
    const spot = gridSlot(track, slot);
    racers.push({
      slot,
      kart: KARTS[kartIndex],
      isPlayer: slot === 3,
      x: spot.x, y: spot.y, angle: spot.heading,
      vx: 0, vy: 0, speed: 0,
      lap: 1, progress: -90 - Math.floor(slot / 2) * 95,
      hint: 0, offRoad: false, finished: false, finishTime: 0,
      item: null, itemCount: 0, coins: 0,
      boostUntil: 0, spinUntil: 0, shieldUntil: 0, starUntil: 0,
      drift: 0, driftDir: 0, aiSkill: 0.86 + ((slot * 37) % 13) / 60,
      lane: (slot % 3 - 1) * 46,
    });
  }
  const boxes = [];
  for (let i = 0; i < 14; i++) {
    const at = (i / 14) * track.length + 420;
    for (const side of [-58, 0, 58]) {
      const p = pointAt(track, at);
      boxes.push({
        x: p.x + Math.cos(p.heading + Math.PI / 2) * side,
        y: p.y + Math.sin(p.heading + Math.PI / 2) * side,
        takenUntil: 0,
      });
    }
  }
  const coins = [];
  for (let i = 0; i < 40; i++) {
    const p = pointAt(track, (i / 40) * track.length + 200);
    const side = Math.sin(i * 2.4) * 62;
    coins.push({
      x: p.x + Math.cos(p.heading + Math.PI / 2) * side,
      y: p.y + Math.sin(p.heading + Math.PI / 2) * side,
      taken: false,
    });
  }
  const pads = [];
  for (let i = 0; i < 8; i++) {
    const p = pointAt(track, (i / 8) * track.length + 900);
    pads.push({ x: p.x, y: p.y, heading: p.heading });
  }
  return {
    track, racers, boxes, coins, pads,
    shells: [], peels: [], sparks: [],
    time: 0, countdown: 3.2, started: false, over: false,
    message: '', messageUntil: 0,
  };
}

function angleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function standings(race) {
  return [...race.racers].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });
}

export function playerPlace(race) {
  const order = standings(race);
  return order.findIndex((r) => r.isPlayer) + 1;
}

function giveItem(race, racer) {
  const place = standings(race).indexOf(racer) + 1;
  const pool = place <= 2
    ? ITEMS.filter((i) => ['peel', 'shell', 'shield', 'coins', 'slick'].includes(i.kind))
    : place >= 6
      ? ITEMS.filter((i) => ['rocket', 'star', 'swap', 'boost3', 'crown'].includes(i.kind))
      : ITEMS;
  racer.item = pool[Math.floor(Math.random() * pool.length)];
  racer.itemCount = racer.item.kind.endsWith('3') ? 3 : 1;
  if (racer.isPlayer) say(race, 'Got ' + racer.item.name + '!');
}

function say(race, text) {
  race.message = text;
  race.messageUntil = race.time + 2.4;
}

export function useItem(race, racer) {
  if (!racer.item || racer.spinUntil > race.time) return;
  const kind = racer.item.kind;
  const now = race.time;
  if (kind === 'boost' || kind === 'boost3' || kind === 'sail') racer.boostUntil = now + 1.5;
  else if (kind === 'star' || kind === 'crown') {
    racer.starUntil = now + 6;
    racer.boostUntil = now + 2;
    if (kind === 'crown') racer.shieldUntil = now + 8;
  } else if (kind === 'shield') racer.shieldUntil = now + 10;
  else if (kind === 'coins') racer.coins = Math.min(10, racer.coins + 5);
  else if (kind === 'shell' || kind === 'homing') {
    race.shells.push({
      x: racer.x + Math.cos(racer.angle) * 44,
      y: racer.y + Math.sin(racer.angle) * 44,
      angle: racer.angle, speed: 720, homing: kind === 'homing',
      owner: racer, until: now + 7,
    });
  } else if (kind === 'peel' || kind === 'peel3' || kind === 'slick') {
    const count = kind === 'peel3' ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const back = racer.angle + Math.PI + (i - (count - 1) / 2) * 0.5;
      race.peels.push({
        x: racer.x + Math.cos(back) * 46,
        y: racer.y + Math.sin(back) * 46,
        slick: kind === 'slick', until: now + 25,
      });
    }
  } else if (kind === 'bees' || kind === 'rain' || kind === 'anchor') {
    const leader = standings(race)[0];
    if (leader && leader !== racer) leader.spinUntil = now + (kind === 'anchor' ? 0.7 : 1.1);
    if (racer.isPlayer) say(race, racer.item.name + ' hits the leader!');
  } else if (kind === 'frost' || kind === 'horn' || kind === 'sun') {
    for (const other of race.racers) {
      if (other !== racer && Math.hypot(other.x - racer.x, other.y - racer.y) < 260) {
        other.spinUntil = Math.max(other.spinUntil, now + 0.8);
      }
    }
    race.shells = race.shells.filter((s) => s.owner === racer);
  } else if (kind === 'swap') {
    const order = standings(race);
    const ahead = order[Math.max(0, order.indexOf(racer) - 1)];
    if (ahead && ahead !== racer) {
      [racer.x, ahead.x] = [ahead.x, racer.x];
      [racer.y, ahead.y] = [ahead.y, racer.y];
      [racer.progress, ahead.progress] = [ahead.progress, racer.progress];
    }
  } else if (kind === 'rocket') {
    racer.boostUntil = now + 3.4;
    racer.starUntil = now + 3.4;
  } else if (kind === 'hop') {
    racer.vx += Math.cos(racer.angle) * 260;
    racer.vy += Math.sin(racer.angle) * 260;
  } else if (kind === 'magnet') {
    for (const coin of race.coins) {
      if (!coin.taken && Math.hypot(coin.x - racer.x, coin.y - racer.y) < 320) {
        coin.taken = true;
        racer.coins = Math.min(10, racer.coins + 1);
      }
    }
  } else if (kind === 'whip') {
    const donor = race.racers.find((r) => r !== racer && r.item);
    if (donor) {
      racer.item = donor.item;
      racer.itemCount = donor.itemCount;
      donor.item = null;
      return;
    }
  }
  racer.itemCount -= 1;
  if (racer.itemCount <= 0) racer.item = null;
}

function driveKart(race, racer, input, dt) {
  const now = race.time;
  const kart = racer.kart;
  const spinning = racer.spinUntil > now;
  const boosting = racer.boostUntil > now || racer.starUntil > now;
  let topSpeed = 330 + kart.speed * 26 + racer.coins * 4;
  if (boosting) topSpeed += 210;
  if (racer.offRoad && !boosting) topSpeed *= 0.52;
  if (spinning) topSpeed = 0;

  const steerRate = 2.15 + kart.grip * 0.09;
  if (!spinning && Math.abs(racer.speed) > 12) {
    const dir = racer.speed >= 0 ? 1 : -1;
    racer.angle += input.steer * steerRate * dt * dir * Math.min(1, Math.abs(racer.speed) / 190);
  }
  if (input.drift && !spinning && Math.abs(input.steer) > 0.1 && racer.speed > 240) {
    if (racer.driftDir === 0) racer.driftDir = Math.sign(input.steer);
    racer.drift = Math.min(1.6, racer.drift + dt);
    racer.angle += racer.driftDir * 0.85 * dt;
  } else {
    if (racer.drift > 0.55) {
      racer.boostUntil = Math.max(racer.boostUntil, now + 0.6 + racer.drift * 0.55);
      if (racer.isPlayer) say(race, racer.drift > 1.15 ? 'SUPER DRIFT BOOST!' : 'Drift boost!');
    }
    racer.drift = 0;
    racer.driftDir = 0;
  }

  const accel = 150 + kart.accel * 26;
  if (input.throttle && !spinning) racer.speed += accel * dt;
  if (input.brake) racer.speed -= 330 * dt;
  racer.speed -= racer.speed * (input.throttle ? 0.22 : 0.85) * dt;
  racer.speed = Math.max(-130, Math.min(topSpeed, racer.speed));

  const gripPull = 4.2 + kart.grip * 0.75;
  const wantX = Math.cos(racer.angle) * racer.speed;
  const wantY = Math.sin(racer.angle) * racer.speed;
  const blend = Math.min(1, gripPull * dt);
  racer.vx += (wantX - racer.vx) * blend;
  racer.vy += (wantY - racer.vy) * blend;
  racer.x += racer.vx * dt;
  racer.y += racer.vy * dt;

  const near = nearestOnTrack(race.track, racer.x, racer.y, racer.hint);
  racer.hint = near.index;
  racer.offRoad = near.dist > race.track.halfWidth;
  const total = race.track.length;
  let delta = near.at - (((racer.progress % total) + total) % total);
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
  if (Math.abs(delta) < 700) racer.progress += delta;
  const newLap = Math.min(race.track.def.laps, Math.floor(Math.max(0, racer.progress) / total) + 1);
  if (newLap > racer.lap) {
    racer.lap = newLap;
    if (racer.isPlayer) say(race, newLap === race.track.def.laps ? 'FINAL LAP!' : 'Lap ' + newLap + '!');
  }
  if (!racer.finished && racer.progress >= total * race.track.def.laps) {
    racer.finished = true;
    racer.finishTime = now;
    if (racer.isPlayer) {
      race.over = true;
      say(race, 'FINISH! Place ' + playerPlace(race) + ' of ' + GRID_SIZE);
    }
  }
}

function aiInput(race, racer) {
  const look = 190 + Math.abs(racer.speed) * 0.55;
  const target = pointAt(race.track, racer.progress + look);
  const tx = target.x + Math.cos(target.heading + Math.PI / 2) * racer.lane;
  const ty = target.y + Math.sin(target.heading + Math.PI / 2) * racer.lane;
  const wanted = Math.atan2(ty - racer.y, tx - racer.x);
  const diff = angleDelta(wanted, racer.angle);
  if (racer.item && Math.random() < 0.008) useItem(race, racer);
  return {
    steer: Math.max(-1, Math.min(1, diff * 2.4)),
    throttle: Math.abs(diff) < 1.15,
    brake: Math.abs(diff) > 1.5 && racer.speed > 300,
    drift: Math.abs(diff) > 0.55 && racer.speed > 300,
  };
}

export function stepRace(race, playerInput, dt) {
  race.time += dt;
  if (!race.started) {
    race.countdown -= dt;
    if (race.countdown <= 0) {
      race.started = true;
      say(race, 'GO!');
    }
    return;
  }
  for (const racer of race.racers) {
    if (racer.finished && !racer.isPlayer) {
      driveKart(race, racer, aiInput(race, racer), dt);
      continue;
    }
    const input = racer.isPlayer ? playerInput : aiInput(race, racer);
    // gentle rubber-banding keeps the pack honest but close
    if (!racer.isPlayer) {
      const player = race.racers.find((r) => r.isPlayer);
      const gap = racer.progress - player.progress;
      racer.aiSkill = gap > 900 ? 0.9 : gap < -900 ? 1.04 : 0.97;
      if (input.throttle && Math.random() > racer.aiSkill) input.throttle = false;
    }
    driveKart(race, racer, input, dt);
  }
  // kart-to-kart bumps
  for (let i = 0; i < race.racers.length; i++) {
    for (let j = i + 1; j < race.racers.length; j++) {
      const a = race.racers[i];
      const b = race.racers[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < 52) {
        const push = (52 - d) / 2;
        const ux = dx / d;
        const uy = dy / d;
        const aHeavy = a.starUntil > race.time ? 0.2 : 1;
        const bHeavy = b.starUntil > race.time ? 0.2 : 1;
        a.x -= ux * push * aHeavy;
        a.y -= uy * push * aHeavy;
        b.x += ux * push * bHeavy;
        b.y += uy * push * bHeavy;
        if (a.starUntil > race.time && b.shieldUntil < race.time) b.spinUntil = race.time + 0.9;
        if (b.starUntil > race.time && a.shieldUntil < race.time) a.spinUntil = race.time + 0.9;
      }
    }
  }
  for (const box of race.boxes) {
    if (box.takenUntil > race.time) continue;
    for (const racer of race.racers) {
      if (!racer.item && Math.hypot(racer.x - box.x, racer.y - box.y) < 46) {
        box.takenUntil = race.time + 6;
        giveItem(race, racer);
        break;
      }
    }
  }
  for (const coin of race.coins) {
    if (coin.taken) continue;
    for (const racer of race.racers) {
      if (Math.hypot(racer.x - coin.x, racer.y - coin.y) < 40) {
        coin.taken = true;
        racer.coins = Math.min(10, racer.coins + 1);
        break;
      }
    }
  }
  for (const pad of race.pads) {
    for (const racer of race.racers) {
      if (Math.hypot(racer.x - pad.x, racer.y - pad.y) < 58) {
        racer.boostUntil = Math.max(racer.boostUntil, race.time + 1.1);
      }
    }
  }
  race.shells = race.shells.filter((shell) => shell.until > race.time);
  for (const shell of race.shells) {
    if (shell.homing) {
      const order = standings(race);
      const target = order[Math.max(0, order.indexOf(shell.owner) - 1)];
      if (target && target !== shell.owner) {
        const wanted = Math.atan2(target.y - shell.y, target.x - shell.x);
        shell.angle += Math.max(-2.6 * 0.016, Math.min(2.6 * 0.016, angleDelta(wanted, shell.angle)));
      }
    }
    shell.x += Math.cos(shell.angle) * shell.speed * dt;
    shell.y += Math.sin(shell.angle) * shell.speed * dt;
    for (const racer of race.racers) {
      if (racer === shell.owner) continue;
      if (Math.hypot(racer.x - shell.x, racer.y - shell.y) < 44) {
        if (racer.shieldUntil > race.time) racer.shieldUntil = 0;
        else if (racer.starUntil < race.time) racer.spinUntil = race.time + 1.15;
        shell.until = 0;
        if (shell.owner.isPlayer) say(race, 'Direct hit on ' + racer.kart.name + '!');
        break;
      }
    }
  }
  race.peels = race.peels.filter((peel) => peel.until > race.time);
  for (const peel of race.peels) {
    for (const racer of race.racers) {
      if (Math.hypot(racer.x - peel.x, racer.y - peel.y) < 40 && racer.starUntil < race.time) {
        if (peel.slick) racer.speed *= 0.55;
        else racer.spinUntil = Math.max(racer.spinUntil, race.time + 1.0);
        peel.until = 0;
        break;
      }
    }
  }
  if (race.racers.every((r) => r.finished)) race.over = true;
}

export function resultsTable(race) {
  return standings(race).map((racer, i) => ({
    place: i + 1,
    name: racer.kart.name,
    color: racer.kart.color,
    isPlayer: racer.isPlayer,
    time: racer.finishTime || race.time + (GRID_SIZE - i) * 1.7,
    points: POINTS_TABLE[i],
    coins: racer.coins,
  }));
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return m + ':' + s.toFixed(2).padStart(5, '0');
}
