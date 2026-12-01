const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = { window: {}, Math, Uint8Array, Float32Array, Int32Array, Date };
context.Arena = context.window.Arena = {};
context.window.window = context.window;
vm.createContext(context);
for (const file of ['industrial-materials.js', 'perf-telemetry.js', 'weapons.js', 'enemies.js', 'upgrades.js', 'maps.js', 'incursion.js', 'terminal-props.js', 'gamepad-map.js', 'deck.js', 'pathfinding.js', 'tactics.js', 'progression.js', 'audio.js', 'music.js']) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
const A = context.Arena;

const perfProbe = A.createPerfTelemetry(4);
perfProbe.record({ frameMs: 16, updateMs: 3, renderMs: 2, drawCalls: 40 });
perfProbe.record({ frameMs: 20, updateMs: 5, renderMs: 4, drawCalls: 42 });
perfProbe.record({ frameMs: 50, updateMs: 8, renderMs: 9, drawCalls: 48 });
perfProbe.record({ frameMs: 100, updateMs: 10, renderMs: 12, drawCalls: 50 });
perfProbe.record({ frameMs: 30, updateMs: 4, renderMs: 5, drawCalls: 44 });
assert.equal(perfProbe.summary().samples, 4);
assert.equal(perfProbe.summary().frame.p50, 30);
assert.equal(perfProbe.summary().frame.p95, 100);
assert.equal(perfProbe.latest().drawCalls, 44);
assert.match(perfProbe.toCSV(), /sample,frameMs,updateMs,renderMs/);
assert.match(perfProbe.toCSV(), /4,30,4,5,44/);
perfProbe.reset();
assert.equal(perfProbe.summary().samples, 0);

assert.equal(A.WEAPONS.length, 10);
assert.equal(A.WEAPONS[6].pierce, true);
assert.equal(new Set(A.WEAPONS.map(w => w.role)).size, 10);
assert.ok(A.WEAPONS.every(w => Number.isInteger(w.color)));
assert.equal(A.WEAPONS[3].knockback, 2.2);
assert.equal(A.WEAPONS[8].name, 'SMG Vespa'); assert.equal(A.WEAPONS[8].unlock, 8); assert.equal(A.WEAPONS[8].auto, true);
assert.equal(A.WEAPONS[9].name, 'Carabina Íon'); assert.equal(A.WEAPONS[9].unlock, 10); assert.equal(A.WEAPONS[9].visual.particles, 'ion');
const combatFields = ['name','role','unlock','auto','dmg','pellets','rate','mag','reserve','reload','spread','range','falloff','recoil','zoom','pierce','knockback','launcher','radius','shell','shellTime'];
const combatSnapshot = JSON.parse(JSON.stringify(A.WEAPONS.map(w => Object.fromEntries(combatFields.map(key => [key, w[key] ?? null])))));
assert.deepEqual(combatSnapshot, [
  {name:'Pistola',role:'PRECISÃO',unlock:null,auto:false,dmg:28,pellets:1,rate:.28,mag:12,reserve:72,reload:1.1,spread:.004,range:80,falloff:.1,recoil:.06,zoom:1.3,pierce:null,knockback:null,launcher:null,radius:null,shell:null,shellTime:null},
  {name:'Fuzil',role:'VERSÁTIL',unlock:null,auto:true,dmg:24,pellets:1,rate:.1,mag:30,reserve:150,reload:1.7,spread:.012,range:100,falloff:.15,recoil:.05,zoom:1.5,pierce:null,knockback:null,launcher:null,radius:null,shell:null,shellTime:null},
  {name:'Metralhadora',role:'SUPRESSÃO',unlock:null,auto:true,dmg:13,pellets:1,rate:.055,mag:50,reserve:200,reload:1.5,spread:.04,range:60,falloff:.5,recoil:.03,zoom:1.25,pierce:null,knockback:.15,launcher:null,radius:null,shell:null,shellTime:null},
  {name:'Espingarda',role:'IMPACTO',unlock:null,auto:false,dmg:14,pellets:9,rate:.85,mag:6,reserve:36,reload:2.3,spread:.075,range:35,falloff:.85,recoil:.18,zoom:1.2,pierce:null,knockback:2.2,launcher:null,radius:null,shell:true,shellTime:.42},
  {name:'Sniper',role:'EXECUÇÃO',unlock:null,auto:false,dmg:140,pellets:1,rate:1.3,mag:5,reserve:25,reload:2.4,spread:.05,range:200,falloff:0,recoil:.22,zoom:4,pierce:null,knockback:null,launcher:null,radius:null,shell:null,shellTime:null},
  {name:'Magnum',role:'ALTO DANO',unlock:2,auto:false,dmg:75,pellets:1,rate:.6,mag:6,reserve:36,reload:1.9,spread:.005,range:90,falloff:.1,recoil:.2,zoom:1.4,pierce:null,knockback:null,launcher:null,radius:null,shell:null,shellTime:null},
  {name:'Railgun',role:'PERFURAÇÃO',unlock:4,auto:false,dmg:90,pellets:1,rate:1.1,mag:4,reserve:20,reload:2.2,spread:.002,range:200,falloff:0,recoil:.12,zoom:2,pierce:true,knockback:null,launcher:null,radius:null,shell:null,shellTime:null},
  {name:'Lança-granadas',role:'ÁREA',unlock:6,auto:false,dmg:130,pellets:1,rate:1,mag:4,reserve:16,reload:2.6,spread:0,range:60,falloff:0,recoil:.25,zoom:null,pierce:null,knockback:null,launcher:true,radius:4.5,shell:null,shellTime:null},
  {name:'SMG Vespa',role:'RAJADA',unlock:8,auto:true,dmg:8.5,pellets:1,rate:.075,mag:36,reserve:216,reload:1.45,spread:.028,range:72,falloff:.4,recoil:.028,zoom:1.2,pierce:null,knockback:null,launcher:null,radius:null,shell:null,shellTime:null},
  {name:'Carabina Íon',role:'SOBRECARGA',unlock:10,auto:false,dmg:52,pellets:1,rate:.58,mag:8,reserve:48,reload:2,spread:.006,range:145,falloff:.05,recoil:.13,zoom:1.8,pierce:null,knockback:null,launcher:null,radius:null,shell:null,shellTime:null}
]);
const gameSource = fs.readFileSync('script.js', 'utf8');
assert.match(gameSource, /WEAPONS\.map\(\(_,i\)=>buildGun\(i/);
assert.match(gameSource, /n === 0 \? 9 : n - 1/);
assert.match(gameSource, /function spawnIonMotes\(/);
assert.match(gameSource, /fxPools\.ion=ionParticlePool/);
assert.match(gameSource, /let seed = 40; const rnd = \(\) =>/);
assert.match(gameSource, /const ringCount = appliedQuality === 'high' \? 16 : 8/);
assert.match(gameSource, /new THREE\.InstancedMesh\(blockGeo, towerMat, ringCount \+ 1\)/);
assert.match(gameSource, /fitInstanced\(towers\)/);
assert.match(gameSource, /const neonColumns = appliedQuality === 'high' \? \[-18, -6, 6, 18\] : \[-18, 6\]/);
assert.match(gameSource, /for \(const c of neonColumns\) for \(const sgn of \[-1, 1\]\)/);
assert.match(gameSource, /const neonCount = neonColumns\.length \* 2/);
assert.match(gameSource, /new THREE\.InstancedMesh\(blockGeo, cyanLamp, neonCount\)/);
assert.match(gameSource, /new THREE\.InstancedMesh\(blockGeo, cyanHalo, neonCount\)/);
assert.match(gameSource, /neonMeshes\.forEach\(m => group\.add\(m\)\)/);
assert.match(gameSource, /fitInstanced\(m\)/);
assert.match(gameSource, /const redLamps = new THREE\.InstancedMesh\(blockGeo, lampRed, 2\)/);
assert.match(gameSource, /const redHalos = new THREE\.InstancedMesh\(blockGeo, redHalo, 4\)/);
assert.match(gameSource, /fitInstanced\(redLamps\)/);
assert.match(gameSource, /fitInstanced\(redHalos\)/);
assert.match(gameSource, /const longRails = new THREE\.InstancedMesh\(longRail, railMat, 2\)/);
assert.match(gameSource, /const sideRails = new THREE\.InstancedMesh\(sideRail, railMat, 2\)/);
assert.match(gameSource, /fitInstanced\(longRails\)/);
assert.match(gameSource, /fitInstanced\(sideRails\)/);
assert.match(gameSource, /const darkStructures = new THREE\.InstancedMesh\(blockGeo, dark, 5\)/);
assert.match(gameSource, /darkStructures\.instanceMatrix\.needsUpdate = true/);
assert.match(gameSource, /fitInstanced\(darkStructures\)/);
assert.match(gameSource, /const wallStrips = new THREE\.InstancedMesh\(blockGeo, stripMat, 4\)/);
assert.match(gameSource, /wallStrips\.instanceMatrix\.needsUpdate = true/);
assert.match(gameSource, /fitInstanced\(wallStrips\)/);
const materialsSource = fs.readFileSync('industrial-materials.js', 'utf8');
const reloadStart = gameSource.slice(gameSource.indexOf('function startReload()'), gameSource.indexOf('\nfunction loadShell()'));
assert.match(reloadStart, /viewKick\s*=\s*0\s*;\s*viewPitch\s*=\s*0\s*;\s*viewRoll\s*=\s*0\s*;/);
assert.match(reloadStart, /shotPulseT\s*=\s*0/);
assert.match(reloadStart, /part\.mesh\.material\.emissiveIntensity\s*=\s*part\.emissive/);
assert.match(reloadStart, /part\.mesh\.scale\.copy\(part\.scale\)/);
assert.ok(A.WEAPONS.every(w => w.visual && typeof w.visual.flash === 'string'));
assert.equal(new Set(A.WEAPONS.map(w => w.visual.flash)).size, 10);
assert.equal(new Set(A.WEAPONS.map(w => w.visual.finish)).size, 10);
assert.equal(new Set(A.WEAPONS.map(w => w.visual.hands)).size, 10);
assert.ok(A.WEAPONS.every(w => Number.isInteger(w.visual.smoke) && w.visual.smoke >= 1 && w.visual.smoke <= 3));
assert.ok(A.WEAPONS.every(w => {
  const p = w.visual.shot;
  return p && p.impulse > 0 && p.impulse <= 0.1 && p.pitch > 0 && p.pitch <= 0.16 && p.roll >= 0 && p.roll <= 0.04 && p.recovery >= 5 && p.recovery <= 30;
}));
assert.ok(A.WEAPONS[3].visual.shot.impulse > A.WEAPONS[1].visual.shot.impulse);
assert.ok(A.WEAPONS[6].visual.shot.coilPulse > 0);
assert.equal(A.WEAPONS.filter(w => w.visual.shot.coilPulse).length, 2);
assert.deepEqual(JSON.parse(JSON.stringify(A.WEAPONS.map(w => w.visual.reload))), ['slide','bolt','feed-cover','pump','bolt-action','cylinder','coils','drum','bolt','coils']);
assert.ok(A.WEAPONS.filter(w => w.visual.casing).length >= 7);
assert.equal(A.WEAPONS[6].visual.casing, null);
assert.equal(A.WEAPONS[9].visual.casing, null);
assert.equal(A.pickType(1, () => 0), 'grunt');
assert.equal(A.pickType(8, () => 0.999), 'healer');
assert.equal(A.bossPhase(0.8), 1);
assert.equal(A.bossPhase(0.5), 2);
assert.equal(A.bossPhase(0.2), 3);
assert.equal(A.mapForWave(1), 0);
assert.equal(A.mapForWave(6), 1);
assert.equal(A.mapForWave(11), 2);
assert.equal(A.mapForWave(16), 0);
assert.equal(typeof A.createIndustrialMaterialLibrary, 'function');
assert.deepEqual(JSON.parse(JSON.stringify(A.MAPS.map(m => m.theme))), ['HANGAR // SETOR DE CARGA', 'DOCA // CHUVA ÂMBAR', 'PLANTA // NÚCLEO CIANO']);
assert.deepEqual(JSON.parse(JSON.stringify(A.MAPS.map(m => m.look ?? null))), ['industrial', null, null]);
assert.ok(A.MAPS[0].blocks.every(block => block[5] !== 0x6b4a2b));
assert.match(gameSource, /const pbrColor = new THREE\.Color\(color\)\.multiplyScalar\(1\.16\)\.getHex\(\);/);
assert.match(gameSource, /const material = pbrMaterials\.material\(kind, pbrColor, \{ detailMaps: false \}\)/);
assert.match(gameSource, /pbrMaterials\.material\('floor', color, \{ detailMaps: false \}\)/);
assert.match(gameSource, /const stripeMat = pbrMaterials\.material\('paintedMetal',[^\n]*detailMaps: false/);
assert.match(gameSource, /const panelMat = pbrMaterials\.material\('paintedMetal',[^\n]*detailMaps: false/);
assert.match(gameSource, /const railMat = pbrMaterials\.material\('steel',[^\n]*detailMaps: false/);
assert.match(materialsSource, /detailMaps: options\.detailMaps !== false/);
assert.match(materialsSource, /function surfaceCanvases\(type, size, detailMaps = true\)/);
assert.match(materialsSource, /const height = detailMaps \? document\.createElement\('canvas'\) : null/);
assert.match(materialsSource, /const roughness = detailMaps \? document\.createElement\('canvas'\) : null/);
assert.match(materialsSource, /bumpMap: detailMaps \? makeTexture\(canvases\.height, repeat\) : null/);
assert.match(materialsSource, /roughnessMap: detailMaps \? makeTexture\(canvases\.roughness, repeat\) : null/);
assert.match(gameSource, /const skyTextureCache = new Map\(\)/);
assert.match(gameSource, /if \(skyTextureCache\.has\(hex\)\) return skyTextureCache\.get\(hex\)/);
assert.doesNotMatch(gameSource, /scene\.background\.dispose\(\)/);
assert.match(gameSource, /const explosionLight = new THREE\.PointLight\([^\n]*explosionLight\.visible = true/);
const explosionLogic = gameSource.slice(gameSource.indexOf('function pulseExplosionLight'), gameSource.indexOf('// Marcas de impacto'));
assert.doesNotMatch(explosionLogic, /explosionLight\.visible\s*=/);
assert.match(gameSource, /const antennaGeo = new THREE\.CylinderGeometry\(/);
assert.match(gameSource, /const rigBasic = color => rigBasicMats\[color\]/);
assert.match(gameSource, /const badge = new THREE\.Mesh\(eGeo\.badge, rigBasic\(/);
assert.match(gameSource, /const beacon = new THREE\.Mesh\(eGeo\.badge, rigBasic\(/);
assert.match(gameSource, /function warmScene\(\)/);
assert.match(gameSource, /renderer\.compile\(scene, camera\)/);
assert.match(gameSource, /if \(warmReady\) warmScene\(\)/);
assert.match(gameSource, /function prewarmAll\(\)/);
assert.match(gameSource, /prewarmAll\(\);/);
assert.match(gameSource, /floor\.material = floorMaterial\(floorTint\)/);
assert.match(gameSource, /cachedIndustrialDressing = group/);
assert.match(gameSource, /perfScenarioActive && locked && alive && !portrait && document\.visibilityState === 'visible'/);
assert.match(gameSource, /O primeiro frame após iniciar\/retomar cruza uma transição/);
assert.deepEqual(JSON.parse(JSON.stringify(A.MAPS[0].blocks.map(([x,z,w,h,d]) => [x,z,w,h,d]))), [
  [-8,-6,3,2,3],[9,-9,2,2,2],[-14,10,4,1.5,2],[12,8,3,3,3],[-4,14,2,2,2],
  [17,-2,2,2.5,5],[0,-16,6,1.5,1.5],[-19,-14,2,3,2],[6.5,4,1.6,4,1.6],[-10,2,1.6,4,1.6]
]);
assert.deepEqual(JSON.parse(JSON.stringify(A.MAPS[1].blocks.map(([x,z,w,h,d]) => [x,z,w,h,d]))), [
  [-11,-9,14,2.5,1.2],[11,9,14,2.5,1.2],[-18,17,2,4,2],[18,-17,2,4,2],[-18,-17,2,4,2],
  [18,17,2,4,2],[0,-20,5,2,3],[0,20,5,2,3],[-21,0,1.5,1.5,6],[21,0,1.5,1.5,6]
]);
assert.deepEqual(JSON.parse(JSON.stringify(A.MAPS[2].blocks.map(([x,z,w,h,d]) => [x,z,w,h,d]))), [
  [-13,-9,1.2,3,26],[13,9,1.2,3,26],[0,-21,16,3,1.2],[0,21,16,3,1.2],[-21,13,8,3,1.2],
  [21,-13,8,3,1.2],[-6,-7,2,4,2],[6,7,2,4,2],[-20,-4,3,2,3],[20,4,3,2,3]
]);
assert.equal(A.waveProfile(1).id, 'swarm');
assert.equal(A.waveProfile(2).id, 'crossfire');
assert.equal(A.waveProfile(5).id, 'boss');
assert.equal(A.waveCount(1), 9);
assert.equal(A.waveCount(5), 17);
assert.equal(A.pickType(2, () => 0.999), 'runner');
assert.equal(A.TYPES.runner.flanker, true);
assert.equal(A.TYPES.ranged.strafe, true);
const perks = A.rollPerks({}, 3, () => 0);
assert.equal(perks.length, 3);
assert.equal(new Set(perks.map(p => p.id)).size, 3);
assert.ok(A.perkStats({ dmg: 2, hp: 1 }).dmg > 1);
const right = A.audioSpatial(4, 0, 0, 0, 0);
const left = A.audioSpatial(-4, 0, 0, 0, 0);
assert.ok(right.pan > 0.9 && left.pan < -0.9);
assert.ok(right.gain < 1 && right.gain > 0.2);
const audioProbe = A.createAudio(() => 0.5);
assert.equal(typeof audioProbe.sfx.casing, 'function');
assert.equal(typeof audioProbe.sfx.building, 'function');
assert.doesNotThrow(() => audioProbe.sfx.building('alarm'));
assert.doesNotThrow(() => audioProbe.sfx.casing(1, 2, 0.7));

const boxes = [{ minX: -1, maxX: 1, minZ: -1, maxZ: 1 }];
const grid = A.createGrid(4, 1, boxes, 0.4);
assert.equal(A.cellBlockedAt(grid, 0, 0), true);
assert.equal(A.cellBlockedAt(grid, 3, 3), false);
const route = A.findPath(grid, -3, -3, 3, 3);
assert.ok(route && route.length >= 2);
assert.ok(route.every(([x, z]) => !A.cellBlockedAt(grid, x, z)));

// Tactical AI: alternate objectives, difficulty presets, team flanks and staggered fire.
assert.equal(A.objectiveForWave('survival', 2), null);
assert.equal(A.objectiveForWave('operations', 1), null);
assert.equal(A.objectiveForWave('operations', 2).id, 'hack');
assert.equal(A.objectiveForWave('operations', 4).id, 'relay');
assert.equal(A.objectiveForWave('operations', 6).id, 'hold');
assert.equal(A.difficultyConfig('cadet').damage, 0.78);
assert.equal(A.difficultyConfig('normal').hp, 1);
assert.ok(A.difficultyConfig('nightmare').count > 1);
assert.equal(A.recordKey('survival', 'normal'), 'arenaFpsRecord:v2:survival:normal');
const squad = A.squadAssignments([{ id: 4 }, { id: 1 }, { id: 2 }, { id: 3 }]);
assert.deepEqual(JSON.parse(JSON.stringify(squad.map(x => x.id))), [1, 2, 3, 4]);
assert.deepEqual(JSON.parse(JSON.stringify(squad.map(x => x.side))), [-1, 1, -1, 1]);
assert.ok(squad[0].fireDelay < squad[1].fireDelay);
const flankLeft = A.flankPoint(0, 0, 0, 8, -1);
const flankRight = A.flankPoint(0, 0, 0, 8, 1);
assert.notEqual(flankLeft[0], flankRight[0]);
const oneBox = [{ minX: -1, maxX: 1, minZ: -1, maxZ: 1, h: 2 }];
const isBlocked = (x, z, r) => oneBox.some(b => x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ);
const lineClear = (ax, az, bx, bz) => {
  for (let i = 1; i < 40; i++) { const t = i / 40; if (isBlocked(ax + (bx - ax) * t, az + (bz - az) * t, 0)) return false; }
  return true;
};
const coverOptions = A.coverCandidates(oneBox, { x: 0, z: 6 }, { x: 0, z: -6 }, isBlocked, lineClear);
assert.ok(coverOptions.length > 0);
assert.ok(coverOptions.every(p => !lineClear(p.x, p.z, 0, -6)));
assert.ok(A.chooseCoverPoint(coverOptions));

// Offline career: achievements, challenges, cosmetics, persistence and independent records.
const memory = new Map();
const storage = { getItem: key => memory.get(key) || null, setItem: (key, value) => memory.set(key, value) };
const career = A.createCareerStore(storage);
career.beginDay('2026-11-16');
for (let i = 0; i < 20; i++) career.event('kill');
career.event('wave', { wave: 5 });
career.event('objective'); career.event('objective'); career.event('objective');
career.event('kill', { boss: true });
career.event('combo', { combo: 5 });
const runA = career.finishRun({ score: 1200, wave: 5, kills: 21, mode: 'survival', difficulty: 'normal' });
const runB = career.finishRun({ score: 900, wave: 3, kills: 15, mode: 'operations', difficulty: 'nightmare' });
assert.equal(runA.best, 1200);
assert.equal(runB.best, 900);
assert.notEqual(A.recordKey('survival', 'normal'), A.recordKey('operations', 'nightmare'));
const profile = career.get();
assert.equal(profile.totals.kills, 21);
assert.equal(profile.totals.objectives, 3);
assert.ok(profile.achievements.includes('veteran'));
assert.ok(profile.achievements.includes('bossbreaker'));
assert.ok(profile.achievements.includes('operator'));
assert.ok(profile.achievements.includes('chain'));
assert.ok(profile.achievements.includes('daily'));
assert.ok(profile.unlockedSkins.includes('violet') && profile.unlockedSkins.includes('gold') && profile.unlockedSkins.includes('mint') && profile.unlockedSkins.includes('aurora'));
assert.equal(career.selectSkin('gold'), true);
assert.equal(A.createCareerStore(storage).get().selectedSkin, 'gold');
assert.equal(A.createCareerStore(storage).get().records['arenaFpsRecord:v2:operations:nightmare'], 900);

console.log('core tests: OK');

// ---- Incursão (p20) ----
assert.equal(A.INCURSION_STAGES.length, 4);
assert.equal(A.INCURSION.terminals.t3.x, 23);
assert.equal(A.INCURSION_LEVELS.length, 4);
assert.deepEqual(JSON.parse(JSON.stringify(Object.values(A.INCURSION.terminals).map(t => t.kind))), ['kvm', 'network', 'datacenter']);
assert.ok(Object.values(A.INCURSION.terminals).every(t => Number.isFinite(t.rotation)));
assert.match(fs.readFileSync('index.html', 'utf8'), /terminal-props\.js/);
assert.match(fs.readFileSync('sw.js', 'utf8'), /terminal-props\.js/);
assert.match(fs.readFileSync('index.html', 'utf8'), /incLevelSelect/);
assert.match(fs.readFileSync('index.html', 'utf8'), /NEXUS/);
assert.match(fs.readFileSync('index.html', 'utf8'), /nexus-network/);
assert.match(fs.readFileSync('style.css', 'utf8'), /prefers-reduced-motion/);
assert.match(fs.readFileSync('script.js', 'utf8'), /NEXUS \/ ROUTE GRAPH/);
const solidAt = (x, z, r = 0.6) => A.INCURSION.blocks.some(([bx, bz, w, h, d]) => x + r > bx - w / 2 && x - r < bx + w / 2 && z + r > bz - d / 2 && z - r < bz + d / 2);
assert.ok(!solidAt(0, 0, 4), 'centro (raio 4) livre');
for (const t of Object.values(A.INCURSION.terminals)) { const near = A.INCURSION.blocks.filter(([bx, bz, w, h, d]) => Math.abs(bx - t.x) < w / 2 + 0.01 && Math.abs(bz - t.z) < d / 2 + 0.01); assert.equal(near.length, 1, 'terminal tem só a própria mesa'); }
assert.ok(!solidAt(A.INCURSION.exit.x, A.INCURSION.exit.z, 0.6), 'saída livre');
const g = A.createGrid(28, 1, A.INCURSION.blocks.map(([x, z, w, h, d]) => ({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, h })), 0.62);
for (const [name, to] of [['t1', A.INCURSION.terminals.t1], ['t2', A.INCURSION.terminals.t2], ['t3', A.INCURSION.terminals.t3], ['saída', A.INCURSION.exit]]) {
  const path = A.findPath(g, 0, 0, to.x, to.z); assert.ok(path && path.length > 0, 'existe caminho até ' + name);
}
for (const [x, z] of A.INCURSION.terminals.t3 ? [[A.INCURSION.terminals.t3.x, A.INCURSION.terminals.t3.z]] : []) assert.ok(x && z);
const none = A.incursionEffects(null, []); assert.equal(none.spawnMul, 1); assert.equal(none.alarmSeconds, 0);
const all = A.incursionEffects('cameras', ['dados', 'destruir', 'virus', 'derrubar']);
assert.equal(all.alarmSeconds, 75); assert.equal(all.risk, 6); assert.equal(all.score, 1000 + 1500 + 1500);
assert.equal(A.incursionEffects('drone', []).droneTime, 16);
assert.equal(A.incursionEffects(null, ['dados', 'dados']).credits, 400, 'objetivo repetido conta uma vez');
for (const level of A.INCURSION_LEVELS) {
  const blocks = level.blocks.map(([x, z, w, h, d]) => ({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, h }));
  const grid = A.createGrid(28, 1, blocks, 0.62);
  assert.ok(!blocks.some(b => b.minX < 4 && b.maxX > -4 && b.minZ < 4 && b.maxZ > -4), 'centro livre em ' + level.id);
  for (const [name, to] of [['t1', level.terminals.t1], ['t2', level.terminals.t2], ['t3', level.terminals.t3], ['saída', level.exit]]) {
    const path = A.findPath(grid, 0, 0, to.x, to.z); assert.ok(path && path.length > 0, `${level.id}: caminho até ${name}`);
  }
  const freeSpawns = level.spawns.filter(([x, z]) => !blocks.some(b => x > b.minX - .6 && x < b.maxX + .6 && z > b.minZ - .6 && z < b.maxZ + .6));
  assert.ok(freeSpawns.length >= 8, `${level.id}: spawns livres suficientes`);
}
assert.equal(A.incursionBudget(A.INCURSION_STAGES[3], none), -1);
assert.ok(A.incursionBudget(A.INCURSION_STAGES[0], A.incursionEffects('cameras', ['derrubar'])) < 10);
assert.equal(A.incursionInterval(A.INCURSION_STAGES[0], none, true), A.INCURSION_STAGES[0].spawn.every * 0.5);
const sp = A.pickIncursionSpawn(0, 0, (x, z) => solidAt(x, z, 0.6), () => 0.5); assert.ok(Math.hypot(sp[0], sp[1]) > 13);
console.log('incursão: OK');

// ---- p24: portas, câmeras, bloqueio por dano e consoles ----
for (const L of A.INCURSION_LEVELS) {
  assert.ok(L.doors.length >= 4, L.id + ': tem portas');
  assert.equal(L.cameras.length, 3, L.id + ': 3 câmeras');
  const solid = (x, z) => L.blocks.some(([bx, bz, w, h, d]) => Math.abs(x - bx) < w / 2 + 0.3 && Math.abs(z - bz) < d / 2 + 0.3);
  for (const c of L.cameras) assert.ok(Math.abs(c.x) <= 27 && Math.abs(c.z) <= 27 && !solid(c.x, c.z), L.id + ': câmera fora de blocos');
  for (const d of L.doors) assert.ok(!L.blocks.some(([bx, bz, w, h, dd]) => Math.abs(d.x - bx) < w / 2 && Math.abs(d.z - bz) < dd / 2), L.id + ': porta no vão');
}
const cam = { x: 0, z: 0, dir: 0 };
assert.ok(A.cameraSees(cam, 0, 0, 10) && !A.cameraSees(cam, 0, 10, 0) && !A.cameraSees(cam, 0, 0, 20) && !A.cameraSees(cam, 0, 0, -5));
assert.ok(A.camerasOff('cameras', []) && A.camerasOff(null, ['derrubar']) && !A.camerasOff('drone', ['dados']));
assert.ok(A.holdAllowed({ inRange: true, held: true, lockout: false }));
assert.ok(!A.holdAllowed({ inRange: true, held: true, lockout: true }), 'com bloqueio (depois de dano) a barra não sobe');
assert.ok(!A.holdAllowed({ inRange: false, held: true, lockout: false }) && !A.holdAllowed({ inRange: true, held: false, lockout: false }));
{ // consoles: materiais próprios por terminal e poucas malhas (precisa do THREE)
  const vm2 = require('vm'), calls = [], c2d = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 30 }) : (...a) => { calls.push(k); }, set: (t, k, v) => { t[k] = v; return true; } }), ctx = { console, document: { createElement: () => ({ width: 0, height: 0, getContext: () => c2d }) } }; ctx.window = ctx; ctx.self = ctx; vm2.createContext(ctx);
  vm2.runInContext(fs.readFileSync('three.min.js', 'utf8'), ctx); vm2.runInContext(fs.readFileSync('terminal-props.js', 'utf8'), ctx);
  const T = ctx.Arena, views = ['kvm', 'network', 'datacenter'].map((kind, i) => T.createIncursionTerminal({ x: i * 5, z: 0, kind, name: kind }));
  views.forEach(v => { let n = 0; v.traverse(o => { if (o.isMesh) n++; }); assert.ok(n <= 24, 'console com poucas malhas (' + n + ')'); });
  T.updateIncursionTerminal(views[0], 'intrusion', 1); T.updateIncursionTerminal(views[1], 'locked', 1); T.updateIncursionTerminal(views[2], 'committed', 1);
  const col = v => v.userData.screenMats[0].color.getHexString();
  assert.notEqual(col(views[0]), col(views[1])); assert.notEqual(col(views[1]), col(views[2])); assert.notEqual(col(views[0]), col(views[2]));
  assert.notStrictEqual(views[0].userData.screenMats[0], views[1].userData.screenMats[0], 'telas não compartilham material');
  assert.equal(col(views[1]), 'ff3b5f', 'bloqueado = vermelho'); assert.equal(col(views[2]), '3ddc84', 'concluído = verde');

  // p35: telas de computador (terminal + mascote original)
  {
  const T = ctx.Arena, mark = calls.length;
  T.drawShellScreen(c2d, 256, 128, { mono: true, time: 1 });
  assert.ok(calls.length - mark > 20, 'desenha janela, mascote e prompt');
  T.drawShellScreen(c2d, 320, 200, { skin: 'arch', time: 2, lines: [{ t: 'ola', k: 'ok' }, { t: 'erro', k: 'err' }] });
  const v = T.createIncursionTerminal({ x: 0, z: 0, kind: 'kvm', name: 'kvm' }); const n = calls.length;
  T.paintIncursionScreen(v, 'standby', 3, true); assert.ok(calls.length > n, 'terminal ocioso mostra o shell');
  }
  // p25: tela física com textura própria, UV nas malhas fundidas e repintura limitada
  {
  const T2 = ctx.Arena, v = T2.createIncursionTerminal({ x: 0, z: 0, kind: 'kvm', name: 'kvm' }), n0 = calls.length;
  assert.ok(v.userData.tex && v.userData.screenMats.every(m => m.map === v.userData.tex), 'telas usam a textura do terminal');
  v.traverse(o => { if (o.isMesh) assert.ok(o.geometry.attributes.uv, 'malha fundida mantém UV'); });
  T2.paintIncursionScreen(v, 'intrusion', 1, true); const n1 = calls.length; T2.paintIncursionScreen(v, 'intrusion', 1.05); assert.equal(calls.length, n1, 'dentro de 0,16 s não repinta');
  T2.paintIncursionScreen(v, 'intrusion', 1.4); assert.ok(calls.length > n1, 'depois do intervalo repinta'); assert.ok(n1 > n0);
  }
}
console.log('p24: portas, câmeras, bloqueio e consoles OK');
// ---- p87: reconciliação visual p24 sobre a base p86 ----
assert.equal(A.incursionVisualState(null), 'normal');
assert.equal(A.incursionVisualState({ stage: 1, targets: [], alarmT: 0 }), 'unlocked');
assert.equal(A.incursionVisualState({ stage: 1, targets: ['virus'], alarmT: 0 }), 'unlocked');
assert.equal(A.incursionVisualState({ stage: 1, targets: ['dados'], alarmT: 0 }), 'alert');
assert.equal(A.incursionVisualState({ stage: 1, targets: ['destruir'], alarmT: 0 }), 'overload');
assert.equal(A.incursionVisualState({ stage: 1, targets: ['dados'], alarmT: 12 }), 'alarm');
assert.equal(A.incursionVisualState({ stage: 1, targets: [], alarmT: 0, overrun: true }), 'emergency');
assert.match(gameSource, /function updateIncursionReactions\(/);
assert.match(gameSource, /sfx\.building\(state\)/);
console.log('p87: estados visuais e feedback sonoro do prédio OK');

// ---- p25: marcadores 3D do drone ----
{
  const c = A.droneScreenPos(0, 0, 0.5, 1000, 600);
  assert.ok(c && c.x === 500 && c.y === 300 && !c.edge, 'centro da tela');
  const f = A.droneScreenPos(3, 0, 0.5, 1000, 600);
  assert.ok(f && f.edge && f.x === 972, 'fora da tela fica preso à borda');
  assert.equal(A.droneScreenPos(0, 0, 1.2, 1000, 600), null, 'atrás da câmera não aparece');
}
console.log('p25: marcadores do drone OK');

// ---- p26: porta fechada barra tiro ----
{
  const D = [{ x: 0, z: 10, axis: 'x', open: 0 }, { x: 10, z: 0, axis: 'z', open: 1 }];
  assert.ok(A.doorBlocks(D[0], 1, 10.2), 'dentro da porta fechada');
  assert.ok(!A.doorBlocks(D[0], 3, 10), 'fora da largura');
  assert.ok(!A.doorBlocks(D[1], 10, 0), 'porta aberta não bloqueia');
  assert.ok(A.segmentBlockedByDoors(D, 0, 0, 0, 20), 'segmento atravessa a porta fechada');
  assert.ok(!A.segmentBlockedByDoors(D, 5, 0, 5, 20), 'segmento ao lado passa');
  assert.ok(!A.segmentBlockedByDoors([], 0, 0, 0, 20), 'sem portas, livre');
}
console.log('p26: portas barram tiro OK');

// ---- p27: torretas ----
{
  const inBlock = (x, z, list) => list.some(([bx, bz, w, , d]) => Math.abs(x - bx) < w / 2 + 0.4 && Math.abs(z - bz) < d / 2 + 0.4);
  A.INCURSION_LEVELS.forEach((L, n) => {
    assert.equal(L.turrets.length, 2, `nível ${n}: 2 torretas`);
    L.turrets.forEach(t => { assert.ok(!inBlock(t.x, t.z, L.blocks), `nível ${n}: torreta fora das paredes (${t.x.toFixed(1)}, ${t.z.toFixed(1)})`); assert.ok(Math.abs(t.x) < 29 && Math.abs(t.z) < 29, 'dentro do mapa'); });
  });
  const t = { cd: 0, charge: 0 };
  assert.equal(A.turretStep(t, 0.3, { active: true, dist: 8, los: true }), false, 'ainda carregando');
  assert.equal(A.turretStep(t, 0.4, { active: true, dist: 8, los: true }), true, 'dispara após 0,6 s');
  assert.equal(A.turretStep(t, 0.4, { active: true, dist: 8, los: true }), false, 'recarga 1,6 s');
  assert.equal(A.turretStep(t, 0.1, { active: false, dist: 8, los: true }), false, 'desligada não atira');
  assert.equal(t.charge, 0, 'perder o alvo zera a carga');
  assert.equal(A.turretStep({ cd: 0, charge: 5 }, 0.1, { active: true, dist: 20, los: true }), false, 'fora do alcance');
}
console.log('p27: torretas OK');

// ---- p28: Campus (blocos A–E) ----
{
  const C = A.INCURSION_LEVELS[3], inB = (x, z) => C.blocks.some(([bx, bz, w, , d]) => Math.abs(x - bx) < w / 2 + 0.3 && Math.abs(z - bz) < d / 2 + 0.3);
  assert.equal(C.id, 'campus'); assert.equal(C.hints.length, 4);
  assert.ok(!inB(0, 0), 'começa livre no bloco C');
  C.spawns.forEach(([x, z]) => assert.ok(!inB(x, z), `spawn livre (${x}, ${z})`));
  C.cameras.forEach(c => assert.ok(!inB(c.x, c.z), 'câmera fora das paredes'));
  assert.equal(C.doors.length, 8, '4 divisórias × 2 portas');
  assert.ok(Object.values(C.terminals).every(t => Math.abs(t.x) < 28 && Math.abs(t.z) < 16), 'consoles dentro da área');
}
console.log('p28: campus OK');

// ---- p29: torretas destrutíveis ----
{
  const t = { cd: 0, charge: 0, hp: A.TURRET.hp };
  assert.equal(A.turretHit(t, 15), false); assert.equal(t.hp, 25);
  assert.equal(A.turretHit(t, 30), true, 'morre ao zerar o HP'); assert.ok(t.dead);
  assert.equal(A.turretHit(t, 30), false, 'já destruída não "morre" de novo');
  assert.equal(A.turretStep(t, 5, { active: true, dist: 5, los: true }), false, 'destruída não atira');
}
console.log('p29: torretas destrutíveis OK');

// ---- p30: cyberdeck (laptop Kali/Arch, simulado) ----
{
  const run = (l, c = {}) => A.deckRun(l, { skin: 'kali', scanCd: 0, jamCd: 0, targets: [{ label: 'CAM-01', dist: 12.4 }, { label: 'CONSOLE', dist: 4 }], ...c });
  assert.equal(run('').lines.length, 0, 'linha vazia não faz nada');
  assert.ok(run('help').lines.some(l => l.t.includes('scan')), 'help lista scan');
  const sc = run('scan'); assert.equal(sc.fx.scan, A.DECK.scan.time); assert.ok(sc.lines.some(l => l.t.includes('192.0.2.')), 'IPs fictícios (faixa de documentação)');
  assert.ok(sc.lines.findIndex(l => l.t.includes('CONSOLE')) < sc.lines.findIndex(l => l.t.includes('CAM-01')), 'ordena por distância');
  assert.equal(run('sudo nmap -sV x').fx.scan, A.DECK.scan.time, 'sudo e alias nmap');
  assert.equal(run('scan', { scanCd: 9 }).fx.scan, undefined, 'recarga bloqueia'); assert.ok(run('scan', { scanCd: 9 }).lines[0].t.includes('9'));
  assert.equal(run('jam').fx.jam, A.DECK.jam.time); assert.equal(run('jam', { jamCd: 5 }).fx.jam, undefined);
  assert.equal(run('theme arch').fx.skin, 'arch'); assert.equal(run('theme xyz').fx.skin, undefined);
  assert.ok(run('foo').lines[0].t.startsWith('zsh:'), 'Kali = zsh'); assert.ok(run('foo', { skin: 'arch' }).lines[0].t.startsWith('bash:'), 'Arch = bash');
  assert.ok(run('neofetch', { skin: 'arch' }).lines.some(l => l.t.includes('Arch Linux (simulado)')));
  for (const real of ['hydra', 'msfconsole', 'sqlmap', 'ping']) { const r = run(real + ' alvo'); assert.ok(r.lines[0].t.includes('desativado') && !r.fx.scan && !r.fx.jam, `${real} real não executa`); }
  assert.equal(run('clear').fx.clear, true); assert.equal(run('exit').fx.exit, true);
  const all = JSON.stringify(['help', 'scan', 'jam', 'neofetch', 'uname -a', 'cat notas.txt'].map(c => run(c).lines));
  assert.ok(!/\b(?:\d{1,3}\.){3}\d{1,3}\b/.test(all.replace(/192\.0\.2\.\d+|192\.0\.2\.0\/24/g, '')), 'só IPs da faixa 192.0.2.x');
}
console.log('p30: cyberdeck OK');

// ---- p31: detalhes do deck (Tab, boot, status, comandos extras) ----
{
  assert.equal(A.deckComplete('sca').line, 'scan ', 'completa único'); assert.equal(JSON.stringify(A.deckComplete('s').options.slice().sort()), '["scan","ssh","status"]', 'várias opções');
  assert.equal(A.deckComplete('theme a').line, 'theme arch ', 'completa argumento'); assert.equal(A.deckComplete('xyz').line, 'xyz');
  assert.ok(A.deckBoot('kali').some(t => t.includes('zsh')) && A.deckBoot('arch').some(t => t.includes('bash')), 'boot por skin');
  const st = A.deckRun('status', { skin: 'kali', scanCd: 3, jamCd: 0, time: 75, status: { stage: 2, mission: 'REDE', camsOff: true, alarm: 0, threats: 0 } });
  assert.ok(st.lines.some(l => l.t.includes('resfriando 3 s')) && st.lines.some(l => l.t.includes('FORA DO AR')), 'status mostra recarga e câmeras');
  assert.ok(A.deckRun('date', { time: 75 }).lines[0].t.includes('T+01:15'), 'tempo de missão');
  assert.ok(A.deckRun('ip a', {}).lines.some(l => l.t.includes('192.0.2.2')), 'ip fictício');
  assert.ok(A.deckRun('history', { history: ['scan', 'jam'] }).lines.length === 2, 'history');
}
console.log('p31: detalhes do deck OK');

// ---- p32: connect (deck ↔ console) ----
{
  const run = (st) => A.deckRun('connect', { skin: 'kali', connect: { state: st, name: 'CONSOLE KVM' } });
  assert.equal(run('ready').fx.connect, true, 'perto do console: prepara'); assert.ok(run('ready').lines.some(l => l.t.includes('CONSOLE KVM')));
  for (const st of ['far', 'primed', 'exit']) { assert.ok(!run(st).fx.connect, `${st}: não prepara`); assert.equal(run(st).lines[0].k, 'warn'); }
  assert.ok(A.deckRun('help', {}).lines.some(l => l.t.includes('connect')), 'help cita connect'); assert.equal(A.deckComplete('conn').line, 'connect ');
  assert.ok(!A.deckRun('connect', {}).fx.connect, 'sem contexto = longe');
}
console.log('p32: connect OK');
console.log('consolidado: telas de computador OK');
assert.match(gameSource, /cachedSkyline = null; cachedIndustrialDressing = null;/);

{ const fs = require('fs'), path = require('path');
  const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const sw = rd('sw.js'), app = rd('app.js'), idx = rd('index.html'), man = JSON.parse(rd('manifest.json'));
  assert.ok(!/install[\s\S]{0,200}skipWaiting\(\)\)/.test(sw.split("addEventListener('message'")[0]), 'P49: install nao deve forcar skipWaiting');
  assert.match(sw, /event\.data === 'SKIP_WAITING'/);
  assert.match(app, /beforeinstallprompt/); assert.match(app, /SKIP_WAITING/); assert.match(app, /controllerchange/);
  assert.match(idx, /id="installBtn"/); assert.match(idx, /id="updateBar"/); assert.match(idx, /<script src="app\.js">/);
  const core = sw.match(/const CORE = \[([\s\S]*?)\];/)[1].match(/'\.\/([^']*)'/g).map(s => s.slice(3, -1)).filter(Boolean);
  for (const f of core) assert.ok(fs.existsSync(path.join(__dirname, '..', f)), 'CORE ausente: ' + f);
  for (const i of man.icons) assert.ok(fs.existsSync(path.join(__dirname, '..', i.src)), 'icone ausente: ' + i.src);
  assert.ok(man.icons.some(i => i.sizes === '192x192') && man.icons.some(i => i.sizes === '512x512') && man.icons.some(i => i.purpose === 'maskable'));
  console.log('p49: app instalavel e aviso de atualizacao OK'); }
assert.match(gameSource, /const fitInstanced = m =>/);
assert.ok(!/\w\.computeBoundingSphere\(\)/.test(gameSource.replace(/typeof m\.computeBoundingSphere[^;]*;/, '')), 'P49: nao chamar computeBoundingSphere direto (r128 nao tem)');
assert.match(gameSource, /const VM_SCALE = 0\.88/);
assert.match(gameSource, /HOLD_BASE\.x \* \(1 - adsT \* 0\.5\)/);
assert.match(gameSource, /showOverlay\('lobby'\)/);
assert.match(gameSource, /VOLTAR AO LOBBY/);
assert.match(require('fs').readFileSync(require('path').join(__dirname,'..','app.js'),'utf8'), /sempre aparece/);
{ const fs = require('fs'), path = require('path'); const idx = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  for (const id of ['modeSelect','incLevelSelect','difficultySelect','sensRange','fovRange','volumeRange','ctrlSelect','radarSelect','qualitySelect','ovBtn','ovTitle','ovText','helpCard','careerContent','installBtn'])
    assert.ok(idx.includes(`id="${id}"`), 'lobby: falta #' + id);
  assert.match(gameSource, /el\.overlay\.dataset\.view = mode/);
  console.log('p51: lobby redesenhado OK'); }
{ const fs = require('fs'), path = require('path'); const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), idx = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(idx, /id="downloadBtn"/); assert.match(app, /buildSingleFile/); assert.match(app, /a\.download = 'arena-fps\.html'/);
  console.log('p52: download em arquivo unico OK'); }
assert.match(require('fs').readFileSync(require('path').join(__dirname, '..', 'sw.js'), 'utf8'), /new Request\(url, \{ cache: 'reload' \}\)/);

// ---- p36: arquivos, avisos, login ----
{
  assert.ok(A.DECK_FILES.length >= 4 && A.DECK_FILES.every(f => f.name && typeof f.content === 'function'), 'arquivos fictícios');
  assert.ok(A.deckFile('briefing.txt', { status: { mission: 'REDE', stage: 2 } })[0].t.includes('REDE'), 'briefing usa a missão');
  assert.equal(A.deckFile('inexistente.txt'), null);
  const run = (l, c = {}) => A.deckRun(l, { skin: 'kali', ...c });
  assert.ok(run('ls').lines[0].t.includes('briefing.txt'), 'ls lista os arquivos'); assert.ok(run('cat briefing.txt').lines.length >= 3, 'cat lê arquivo');
  assert.equal(run('cat xxx').lines[0].k, 'err');
  assert.equal(run('avisos').lines[0].t, 'nenhum aviso ainda.'); assert.ok(run('avisos', { notes: [{ t: 'teste', k: 'warn', at: '00:05' }] }).lines[0].t.includes('[T+00:05] teste'));
  assert.ok(A.deckBoot('kali').some(t => t.startsWith('login:')) && A.deckBoot('arch').some(t => t.startsWith('Password:')), 'login no boot');
}
console.log('p36: interfaces do deck OK');

// ---- p55 (mescla p54 + p36 + p37): mãos, hologramas, drone com câmera própria e cinemática ----
assert.match(gameSource, /function updateDeckHands\(\)/); assert.match(gameSource, /holoPool/); assert.match(gameSource, /WebGLRenderTarget\(256, 160\)/);
assert.match(gameSource, /let wantFov = /); assert.match(gameSource, /function cineStart\(\)/);
console.log('p55: mãos, hologramas, drone PiP e cinemática OK');

// ---- p56: tiros do jogador barrados por porta fechada, rótulos do mapa sem sobreposição, sol listrado ----
assert.match(gameSource, /porta fechada barra o tiro/); assert.match(gameSource, /placed\.some\(/);
assert.match(require('fs').readFileSync(require('path').join(__dirname, '..', 'style.css'), 'utf8'), /transparent 8px 12px/);
console.log('p56: portas barram tiros do jogador e detalhes visuais OK');

// ---- p57: armas com quinas chanfradas (mãos intactas) ----
assert.match(gameSource, /function bevelBoxGeometry\(w, h, d\)/); assert.ok(!/function gloveSleeve\(/.test(gameSource), 'mãos não mudam');
console.log('p57: armas chanfradas OK');

// ---- p58: modo hack mais real ----
assert.match(gameSource, /function hackSample\(\)/); assert.match(gameSource, /function hackMonDraw\(\)/); assert.match(gameSource, /function updateDeckLeds\(\)/); assert.match(gameSource, /arenaCrt/);
console.log('p58: CRT, sysmon, journal, tráfego e laptop 3D detalhado OK');

// ---- p59: mira, HUD e conforto (itens Fáceis da lista visual) ----
assert.match(gameSource, /reduceFx/); assert.match(gameSource, /hpGhost/); assert.match(gameSource, /hitKind = 'kill'/); assert.match(gameSource, /lampMat/);
console.log('p59: mira personalizável, hitmarker de abate, vida animada, luz nas portas e modo conforto OK');

// ---- p60: lista visual, nível Médio ----
assert.match(gameSource, /function rimMat\(color\)/); assert.match(gameSource, /function signTexture\(/); assert.match(gameSource, /glass = !!/); assert.match(gameSource, /ammoTick|classList\.add\('tick'\)/);
console.log('p60: contorno de inimigos, impactos por material, placas de direção e pulso de munição OK');

// ---- p61: lista visual, nível Difícil (parte visual) ----
assert.match(gameSource, /function countUpStats\(/); assert.match(gameSource, /bossPhase = ph/); assert.match(gameSource, /waveSplash/); assert.match(gameSource, /o ferrolho recua com o tiro/); assert.match(gameSource, /key === 'brute'/);
console.log('p61: fases do chefe, numeral da onda, telas de fim, ferrolho e classes OK');

// ---- p62: acabamento em qualidade Alta ----
assert.match(gameSource, /function addPuddles\(M\)/); assert.match(gameSource, /appliedQuality === 'high'\) addPuddles/); assert.match(gameSource, /curPR < prCap \* 0\.75/);
console.log('p62: poças, vinheta e faíscas adaptativas OK');

// ---- p63: rastro para na porta, grep/ssh simulados, janelas arrastáveis ----
assert.match(gameSource, /function doorStopPoint\(/); assert.match(gameSource, /end = doorStopPoint\(_dir\)/);
assert.match(gameSource, /function deckMakeDraggable\(/);
{
  const ctx = { skin: 'kali', history: [] }, run = l => A.deckRun(l, ctx);
  const g = run('grep scan'); assert.ok(g.lines.some(x => /^scan\.log:1:/.test(x.t)), 'grep acha em scan.log');
  assert.ok(run('grep zzzz').lines[0].t.includes('nada encontrado'));
  assert.ok(run('grep').lines[0].t.includes('uso'));
  assert.ok(run('grep x nao.txt').lines[0].t.includes('não encontrado'));
  assert.ok(run('ssh operador@192.0.2.10').lines.some(x => x.t.includes('acesso negado')), 'ssh é falso');
  assert.ok(run('ssh example.com').lines[0].t.includes('fictícia'), 'ssh recusa host real');
  assert.ok(A.DECK_COMMANDS.includes('grep') && A.DECK_COMMANDS.includes('ssh'));
}
console.log('p63: tracer na porta, grep/ssh e janelas arrastáveis OK');

// ---- p64: conquistas da Incursão + ícones do HUD ----
{
  const mem = {}, st = { getItem: k => mem[k] || null, setItem: (k, v) => { mem[k] = v; } };
  const c = A.createCareerStore(st);
  assert.equal(JSON.stringify(c.event('incursion', { time: 500, silent: false })), JSON.stringify(['escapist']));
  assert.equal(JSON.stringify(c.event('incursion', { time: 300, silent: true }).sort()), JSON.stringify(['ghost', 'sprinter']));
  for (let i = 0; i < 4; i++) assert.equal(JSON.stringify(c.event('turret')), JSON.stringify([]));
  assert.equal(JSON.stringify(c.event('turret')), JSON.stringify(['saboteur']));
  assert.ok(A.createCareerStore(st).get().totals.turrets === 5, 'persistiu');
  assert.ok(A.CAREER_ACHIEVEMENTS.length >= 10);
  assert.ok(!A.createCareerStore({ getItem: () => null, setItem() {} }).event('incursion', { time: 400, silent: false }).includes('sprinter'), '400 s não é relâmpago');
}
assert.match(gameSource, /career\.event\('incursion'/); assert.match(gameSource, /career\.event\('turret'\)/); assert.match(gameSource, /◉ CÂMERAS/);
console.log('p64: conquistas da Incursão OK');

// ---- p65: seta de direção até o objetivo ----
assert.match(gameSource, /function updateObjArrow\(/); assert.match(gameSource, /updateObjArrow\(active\)/);
assert.ok(/id="objArrow"/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8')), 'seta no HTML');
console.log('p65: seta de objetivo OK');

// ---- p66: arquivos do deck por prédio + remapeamento do gamepad ----
{
  const ids = ['complexo', 'refinaria', 'laboratorio', 'campus'];
  for (const b of ids) {
    const list = A.deckFileList({ building: b }); assert.equal(list.length, A.DECK_FILES.length + 3, b + ': 3 arquivos extras');
    for (const f of list.slice(-3)) { const lines = A.deckFile(f.name, { building: b, status: { stage: 2 } }); assert.ok(lines && lines.length >= 2, f.name); }
  }
  assert.equal(A.deckFileList({ building: 'xyz' }).length, A.DECK_FILES.length, 'prédio desconhecido = só os arquivos base');
  assert.equal(A.deckFile('complexo-pistas.txt', { building: 'refinaria' }), null, 'arquivo de outro prédio não aparece');
  assert.ok(A.deckFile('refinaria-plantao.txt', { building: 'refinaria', status: { stage: 3 } }).some(l => /reator/i.test(l.t)), 'plantão muda por setor');
  const r = A.deckRun('ls', { building: 'campus' }); assert.ok(r.lines[0].t.includes('campus-pistas.txt'));
  assert.ok(A.deckRun('grep bloco', { building: 'campus' }).lines.some(l => l.t.startsWith('campus-pistas.txt')), 'grep acha nos arquivos do prédio');
  // gamepad
  const d = A.padDefaults(); assert.equal(d.fire, 7); assert.equal(Object.keys(d).length, A.PAD_ACTIONS.length);
  const m = A.padAssign(d, 'fire', 5);                       // 5 era "próxima arma": as duas trocam
  assert.equal(m.fire, 5); assert.equal(m.next, 7); assert.equal(new Set(Object.values(m)).size, A.PAD_ACTIONS.length);
  assert.equal(A.padAssign(d, 'fire', 99).fire, 7, 'botão inválido é ignorado'); assert.equal(A.padAssign(d, 'nada', 3).jump, 0);
  assert.equal(A.padSanitize(null).fire, 7); assert.equal(A.padSanitize({ fire: 'x' }).fire, 7);
  assert.equal(new Set(Object.values(A.padSanitize({ fire: 3, jump: 3 }))).size, A.PAD_ACTIONS.length, 'repetidos viram únicos');
  assert.equal(A.padSanitize(m).fire, 5, 'mapa válido é preservado');
  assert.equal(A.padLabel(7), 'RT (7)'); assert.equal(A.padLabel(20), 'Botão 20');
}
assert.match(gameSource, /padMap\.fire/); assert.doesNotMatch(gameSource, /just\(7\)/, 'sem índices fixos de botão');
assert.match(fs.readFileSync('index.html', 'utf8'), /gamepad-map\.js/); assert.match(fs.readFileSync('sw.js', 'utf8'), /gamepad-map\.js/);
console.log('p66: arquivos por prédio e remapeamento do gamepad OK');

// ---- p67/p68: mezanino com rampa (4 prédios, Média/Alta) ----
for (const M of A.INCURSION_LEVELS) {
  const g = (x, z) => A.groundAt(M, x, z), d = M.decks[0], r = M.ramps[0], cx = (d.x0 + d.x1) / 2, rx = (r.x0 + r.x1) / 2, id = M.id;
  assert.equal(g(0, 0), 0, id + ': piso comum = 0'); assert.equal(g(cx, (d.z0 + d.z1) / 2), d.h, id + ': em cima do mezanino');
  assert.equal(g(rx, r.z0), 0, id + ': início da rampa'); assert.ok(Math.abs(g(rx, (r.z0 + r.z1) / 2) - d.h / 2) < 1e-9, id + ': meio da rampa');
  assert.equal(g(rx, r.z1), d.h, id + ': rampa encontra o mezanino'); assert.equal(r.z1, d.z0, id + ': rampa chega na borda sul');
  assert.ok(r.x0 >= d.x0 && r.x1 <= d.x1, id + ': rampa dentro da largura do mezanino');
  for (let z = r.z0; z < r.z1; z += 0.25) assert.ok(g(rx, z + 0.25) >= g(rx, z), id + ': rampa só sobe');
  assert.ok(d.h + 1.7 + 0.5 <= M.ceiling, id + ': cabe em pé sob o teto');
  const rails = A.deckRails([d], [r]); assert.equal(rails.length, 5, id + ': norte, oeste, leste + 2 pedaços do sul');
  const south = rails.filter(q => Math.abs(q[1] - (d.z0 + 0.15)) < 1e-9); assert.equal(south.length, 2);
  assert.ok(south.every(q => q[0] + q[2] / 2 <= r.x0 + 1e-9 || q[0] - q[2] / 2 >= r.x1 - 1e-9), id + ': parapeito não tampa a rampa');
  assert.ok(rails.every(([x, z, w, dd]) => x - w / 2 >= d.x0 - 1e-9 && x + w / 2 <= d.x1 + 1e-9 && z - dd / 2 >= d.z0 - 1e-9 && z + dd / 2 <= d.z1 + 1e-9), id + ': parapeito dentro');
  const zone = [...M.decks.map(q => [q.x0, q.x1, q.z0, q.z1]), ...M.ramps.map(q => [q.x0, q.x1, q.z0, q.z1])];       // nada do mapa invade o mezanino/rampa, nem terminais, portas, câmeras e torretas
  for (const [bx, bz, bw, , bd] of M.blocks) for (const [x0, x1, z0, z1] of zone) assert.ok(bx + bw / 2 <= x0 || bx - bw / 2 >= x1 || bz + bd / 2 <= z0 || bz - bd / 2 >= z1, `${id}: bloco ${bx},${bz} invade o mezanino`);
  const pts = [...Object.values(M.terminals), ...M.doors, ...(M.cameras || []), ...(M.turrets || [])];
  for (const q of pts) for (const [x0, x1, z0, z1] of zone) assert.ok(!(q.x > x0 - 0.5 && q.x < x1 + 0.5 && q.z > z0 - 0.5 && q.z < z1 + 0.5), `${id}: objeto em ${q.x},${q.z} dentro do mezanino`);
}
assert.equal(A.groundAt(null, 1, 1), 0);
assert.match(gameSource, /function buildDecks\(/); assert.match(gameSource, /appliedQuality !== 'low'/); assert.match(gameSource, /groundEye/);
console.log('p67: mezanino e rampa OK');

// ---- p68: botão de diagnóstico no menu ----
assert.match(fs.readFileSync('index.html', 'utf8'), /id="perfLobbyBtn"/); assert.match(gameSource, /searchParams\.set\('perf', '1'\)/);
console.log('p68: mezaninos nos 4 prédios + diagnóstico no menu OK');

// ---- p69: comando "missao" no deck ----
assert.equal(A.deckCompass(0, -10), 'norte'); assert.equal(A.deckCompass(10, 0), 'leste'); assert.equal(A.deckCompass(-10, 10), 'sudoeste'); assert.equal(A.deckCompass(-10, -10), 'noroeste');
{
  const r = A.deckRun('missao', { status: { stage: 2, mission: 'REDE DE SEGURANÇA', hint: 'Vá à SALA DE REDE', dist: 31, dx: 20, dz: -22 }, time: 125 });
  const txt = r.lines.map(l => l.t).join('|'); assert.ok(/setor 2\/4/.test(txt) && /SALA DE REDE/.test(txt) && /31 m ao nordeste/.test(txt) && /2:05/.test(txt), txt);
  assert.ok(A.deckRun('objetivo', { status: { dist: 0 } }).lines.some(l => /segure E/.test(l.t)));
  assert.ok(A.DECK_COMMANDS.includes('missao'));
}
console.log('p69: comando missao OK');

// ---- p70: volume do deck e HUD compacto (opcionais) ----
assert.equal(typeof audioProbe.setDeckVolume, 'function'); audioProbe.setDeckVolume(0.4); audioProbe.setDeckVolume(99); audioProbe.setDeckVolume('x');
assert.ok(audioProbe.sfx.deckScan && audioProbe.sfx.deckKey, 'sons do deck continuam existindo');
{ const html = fs.readFileSync('index.html', 'utf8'); assert.match(html, /id="deckVolume"/); assert.match(html, /id="hudCompact"/); assert.match(html, /id="hudCompact"[^>]*><option value="off" selected/); }
assert.match(gameSource, /hud-compact/); assert.match(fs.readFileSync('style.css', 'utf8'), /body\.hud-compact/);
console.log('p70: volume do deck e HUD compacto OK');

// ---- p71: help <comando> ----
{
  const t = c => A.deckRun(c, {}).lines.map(l => l.t).join('|');
  assert.match(t('help scan'), /^scan: .*FICTÍCIA/); assert.match(t('man nmap'), /^scan:/); assert.match(t('help xyz'), /sem manual/);
  assert.match(t('help'), /help <comando>/); assert.ok(A.DECK_COMMANDS.includes('man'));
}
console.log('p71: help <comando> OK');

// ---- p72: veredito do diagnóstico em linguagem simples ----
assert.match(gameSource, /function perfVerdict/); assert.match(gameSource, /data-perf-action="copy"/); assert.match(gameSource, /action === 'copy'/);
{ // a função é pura: extrai e testa os limites (ms por quadro → FPS)
  const m = /function perfVerdict[\s\S]*?\n}\n/.exec(gameSource); const fn = new Function(m[0] + '; return perfVerdict;')();
  assert.match(fn(16, false).txt, /^ÓTIMO/); assert.match(fn(22, false).txt, /^BOM/); assert.match(fn(33, false).txt, /^LIMITE/); assert.match(fn(60, false).txt, /^PESADO/); assert.match(fn(10, true).txt, /SEM ACELERA/);
}
console.log('p72: veredito do diagnóstico OK');

// ---- p73: chefe percebe scan/jam (somente aviso) ----
assert.match(gameSource, /function bossNotice/); assert.match(gameSource, /bossNotice\(fx\.scan \? 'scan' : 'jam'\)/);
{ const m = /function bossNotice[\s\S]*?\n}\n/.exec(gameSource)[0]; assert.ok(!/\.hp|damage|nextAtk|pos\.|speed/.test(m), 'aviso não mexe em vida, ataque, posição nem velocidade'); }
console.log('p73: aviso do chefe OK');

// ---- p74: céu avermelhado (opcional) ----
{ const html = fs.readFileSync('index.html', 'utf8'); assert.match(html, /id="skyTone"[^>]*><option value="default" selected/); }
assert.match(gameSource, /reddenSky/); assert.match(gameSource, /prefEls\.skyTone\.value === 'red'/);
console.log('p74: ceu avermelhado OK');

// ---- p75: mezaninos maiores continuam livres de paredes, móveis, portas, consoles e câmeras ----
for (const M of A.INCURSION_LEVELS) {
  const d = M.decks[0], MG = 0.4, id = M.id;
  assert.ok(d.x0 >= -27.4 && d.x1 <= 27.4 && d.z0 >= -27.4 && d.z1 <= 27.4, id + ': dentro da arena');
  for (const [cx, cz, w, , dd] of M.blocks) assert.ok(!(d.x1 + MG > cx - w / 2 && d.x0 - MG < cx + w / 2 && d.z1 + MG > cz - dd / 2 && d.z0 - MG < cz + dd / 2), id + ': deck não invade bloco em ' + cx + ',' + cz);
  for (const k in M.terminals) { const t = M.terminals[k]; assert.ok(!(t.x > d.x0 - 1.5 && t.x < d.x1 + 1.5 && t.z > d.z0 - 1.5 && t.z < d.z1 + 1.5), id + ': console ' + k + ' fora do deck'); }
  const dm = id === 'campus' ? 0.5 : 2.5;   // campus não mudou no P75 (deck do P68); os outros três ganharam folga maior
  for (const dr of M.blocks.doors || []) assert.ok(!(dr.x > d.x0 - dm && dr.x < d.x1 + dm && dr.z > d.z0 - dm && dr.z < d.z1 + dm), id + ': porta fora do deck');
  assert.ok(M.ramps[0].x0 >= d.x0 && M.ramps[0].x1 <= d.x1, id + ': rampa dentro da largura do deck');
}
console.log('p75: mezaninos maiores OK');

// ---- p76: luz por área ----
for (const M of A.INCURSION_LEVELS) {
  const t1 = M.terminals.t1, far = A.areaTint(M, 0, 0), near = A.areaTint(M, t1.x, t1.z);
  assert.ok(near.k > 0.5 && near.k <= 0.55, M.id + ': junto do console a cor chega perto do máximo');
  assert.equal(near.color, A.AREA_TINT[t1.kind]);
  assert.ok(far.k >= 0 && far.k <= 0.55);
}
assert.equal(A.areaTint(null, 3, 3).k, 0); assert.equal(A.areaTint({ terminals: {} }, 3, 3).k, 0);
assert.match(gameSource, /updateAreaLight\(dt\)/); assert.match(gameSource, /hemiLight\.color\.copy\(hemiBase\)/);
console.log('p76: luz por área OK');

// ---- p77: névoa por área ----
for (const M of A.INCURSION_LEVELS) {
  const dc = M.terminals.t3, kv = M.terminals.t1;
  assert.ok(Math.abs(A.areaFogMul(M, dc.x, dc.z) - A.AREA_FOG.datacenter) < 0.02, M.id + ': junto do datacenter a névoa chega ao fator do setor');
  assert.ok(A.areaFogMul(M, kv.x, kv.z) > A.AREA_FOG.datacenter, M.id + ': KVM é mais leve que datacenter');
  assert.ok(A.areaFogMul(M, 0, 0) <= 1 && A.areaFogMul(M, 0, 0) >= A.AREA_FOG.datacenter);
}
assert.equal(A.areaFogMul(null, 1, 1), 1); assert.equal(A.areaFogMul({ terminals: {} }, 1, 1), 1);
assert.match(gameSource, /areaFogMul/); assert.match(gameSource, /FOG_FAR \* m/);
console.log('p77: névoa por área OK');

// ---- p78: foco de câmera opcional (Alta) ----
{ const html = fs.readFileSync('index.html', 'utf8'), css = fs.readFileSync('style.css', 'utf8');
  assert.match(html, /id="dofEdgeSel"[^>]*><option value="off" selected/); assert.match(html, /id="dofEdge"/);
  assert.match(css, /body\.q-high\.dof-on #dofEdge \{ display: block/); assert.match(css, /#dofEdge \{ display: none/); }
assert.match(gameSource, /classList\.toggle\('dof-on', prefEls\.dof\.value === 'on'\)/);
console.log('p78: foco de câmera OK');

// ---- p79: teto 5,2 m e 2º nível no Laboratório ----
{
  const lab = A.INCURSION_LEVELS.find(M => M.id === 'laboratorio'), g = (x, z) => A.groundAt(lab, x, z), [d1, d2] = lab.decks, [r1, r2] = lab.ramps, rx = (r2.x0 + r2.x1) / 2;
  for (const M of A.INCURSION_LEVELS) { assert.equal(M.ceiling, 5.2); for (const q of M.decks) assert.ok(q.h + 1.7 + 0.5 <= M.ceiling, M.id + ': cabe em pé sob o teto'); }
  for (const M of A.INCURSION_LEVELS) for (const gl of M.glows) assert.ok(gl[1] <= M.ceiling, M.id + ': luminária abaixo do teto');
  assert.equal(d2.h, 2.6); assert.equal(r2.base, 1.3); assert.equal(r2.z0, d1.z1, 'rampa 2 sai do mezanino 1'); assert.equal(r2.z1, d2.z0, 'rampa 2 chega no mezanino 2');
  assert.equal(g(rx, r2.z0), 1.3); assert.ok(Math.abs(g(rx, (r2.z0 + r2.z1) / 2) - 1.95) < 1e-9); assert.equal(g(rx, r2.z1), 2.6);
  for (let z = r2.z0; z < r2.z1; z += 0.25) assert.ok(g(rx, z + 0.25) >= g(rx, z), 'rampa 2 só sobe');
  for (const r of [r1, r2]) assert.ok((r.z1 - r.z0) >= 4.5 && (r.h / (r.z1 - r.z0)) < 0.3, 'inclinação suave');
  const rails = A.deckRails(lab.decks, lab.ramps);
  const north1 = rails.filter(q => Math.abs(q[1] - (d1.z1 - 0.15)) < 1e-9); assert.equal(north1.length, 2, 'norte do mezanino 1 tem vão para a rampa 2');
  assert.ok(north1.every(q => q[0] + q[2] / 2 <= r2.x0 + 1e-9 || q[0] - q[2] / 2 >= r2.x1 - 1e-9));
  assert.ok(rails.filter(q => q[4] === 2.6).length >= 4 && rails.filter(q => q[4] === 1.3).length >= 5, 'cada parapeito guarda a altura do seu piso');
  assert.equal(A.deckRails([d1], [r1]).length, 5);
}
console.log('p79: 2º nível OK');

// ---- p80: trilha sonora procedural ----
{
  const T = A.MUSIC_TRACKS; assert.equal(Object.keys(T).length, 16, '4 estados × 4 estilos'); for (const st of Object.values(A.MUSIC_STYLES)) for (const nm of Object.values(st)) assert.ok(T[nm], 'faixa existe: ' + nm);
  for (const [k, tr] of Object.entries(T)) {
    assert.ok(tr.bpm >= 70 && tr.bpm <= 190, k + ': bpm'); assert.equal(tr.chords.length, 4);
    for (const pat of [tr.bass, tr.arp, tr.kick, tr.hat, tr.snare, tr.power]) assert.ok(!pat || pat.length === 0 || pat.length === 16, k + ': padrão de 16 passos');
    let n = 0; for (let s = 0; s < 64; s++) for (const ev of A.musicEvents(k, s)) { n++; assert.ok(!ev.note || (ev.note >= 20 && ev.note <= 100), k + ': nota no alcance audível'); }
    assert.ok(n > 20, k + ': tem música');
    assert.equal(JSON.stringify(A.musicEvents(k, 5)), JSON.stringify(A.musicEvents(k, 5 + 64)), k + ': o loop de 4 compassos repete');
  }
  assert.ok(A.musicEvents('combate', 0).some(e => e.type === 'kick') && A.musicEvents('combate', 0).some(e => e.type === 'pad'));
  assert.ok(!A.musicEvents('menu', 0).some(e => e.type === 'kick'), 'menu é calmo: sem bumbo');
  for (const st of ['synthwave', 'cyberpunk']) assert.ok(!A.musicEvents(st + '-menu', 0).some(e => e.type === 'kick'), st + ': menu sem bumbo');
  assert.ok(A.musicEvents('punk-combate', 0).some(e => e.type === 'power') && !A.musicEvents('punk-combate', 0).some(e => e.type === 'pad'), 'punk usa guitarra, não pad');
  assert.ok(A.musicEvents('punk-incursao', 0).some(e => e.muted), 'punk furtivo usa palm mute');
  assert.equal(A.musicEvents('nao-existe', 0).length, 0);
  assert.ok(A.musicStepSeconds('alarme') < A.musicStepSeconds('combate') && A.musicStepSeconds('combate') < A.musicStepSeconds('menu'), 'alarme é mais rápido que combate, que é mais rápido que o menu');
  const f = A.musicTrackFor; assert.equal(f({ playing: false }), 'menu'); assert.equal(f({ playing: true, incursion: false }), 'combate');
  assert.equal(f({ playing: true, incursion: true, alarmed: false }), 'incursao'); assert.equal(f({ playing: true, incursion: true, alarmed: true }), 'alarme');
  assert.equal(Math.round(A.midiFreq(69)), 440);
  const html = fs.readFileSync('index.html', 'utf8'); assert.match(html, /id="musicVolume"[^>]*value="0.5"/); assert.match(html, /<script src="music.js">/);
  assert.match(fs.readFileSync('sw.js', 'utf8'), /music\.js/);
}
console.log('p80: trilha sonora OK');

// ---- p81: recuo visual e mira que abre ao atirar (só visual) ----
{ const html = fs.readFileSync('index.html', 'utf8'); assert.match(html, /id="recoilVisual"[^>]*max="1.5"[^>]*value="1"/);
  assert.match(gameSource, /\* recoilVis\b/); assert.match(gameSource, /fireBloom/);
  const shoot = /function tryShoot\(\)[\s\S]*?\n}\n/.exec(gameSource)[0];
  assert.ok(!/spread\s*[+*]?=/.test(shoot.split('fireBloom')[1] || ''), 'o bloom não altera a dispersão real');
  assert.match(gameSource, /return cur\(\)\.spread \* precision/, 'dispersão real continua a mesma fórmula'); }
console.log('p81: recuo visual OK');

// ---- p82: estilos synthwave / cyberpunk / punk ----
{
  const st = A.MUSIC_STYLES, f = A.musicResolve;
  assert.equal(f('synthwave', 'combate'), 'synthwave-combate'); assert.equal(f('punk', 'alarme'), 'punk-alarme'); assert.equal(f('classico', 'menu'), 'menu');
  const seen = new Set(); for (let i = 0; i < 8; i++) seen.add(f('mix', 'combate', i)); assert.equal(seen.size, 4, 'o mix passa pelos 4 estilos');
  assert.equal(f('mix', 'combate', 3), f('mix', 'combate', 7), 'o mix é periódico (4)'); assert.equal(f('inexistente', 'menu', 0), f('mix', 'menu', 0));
  for (const state of ['menu', 'combate', 'incursao', 'alarme']) { const bpm = n => A.MUSIC_TRACKS[n].bpm; assert.ok(bpm(st.punk[state]) !== bpm(st.classico[state]) || state === 'x'); }
  assert.ok(A.MUSIC_TRACKS['punk-combate'].bpm >= 160 && A.MUSIC_TRACKS['cyberpunk-combate'].bpm < 120 && A.MUSIC_TRACKS['synthwave-combate'].bpm < 125, 'andamentos característicos');
  const html = fs.readFileSync('index.html', 'utf8'); assert.match(html, /id="musicStyle"[^>]*><option value="mix" selected/);
  for (const v of ['synthwave', 'cyberpunk', 'punk', 'classico']) assert.ok(html.includes('value="' + v + '"'));
  assert.match(gameSource, /function wantedMusic/); assert.ok(!/music\.setTrack\(Arena\.musicTrackFor/.test(gameSource), 'o jogo sempre passa pelo resolvedor de estilo');
}
console.log('p82: estilos de música OK');

// ---- p83: mira avançada (opcional, padrão desligada) ----
{ const html = fs.readFileSync('index.html', 'utf8'); assert.match(html, /id="aimAdvanced"[^>]*><option value="off" selected/);
  assert.match(gameSource, /advAim = prefEls\.aimAdv\.value === 'on'/); assert.match(gameSource, /\(advAim \? aimBloom \* precision : 0\)/);
  assert.match(gameSource, /else \{ aimBloom = 0; pitchClimb = 0; \}/, 'desligada, não sobra dose');
  assert.match(gameSource, /return cur\(\)\.spread \* precision \* \(1 \+ moving \* 0\.8\)/, 'fórmula base da dispersão intacta');
  const cap = +/AIM_BLOOM_CAP = ([0-9.]+)/.exec(gameSource)[1]; assert.ok(cap <= 0.03, 'a dose tem teto');
  const W = A.WEAPONS || null; if (W) for (const w of W) assert.ok(w.recoil * 0.05 * 20 >= 0 && !('aimBloom' in w), 'armas não são alteradas'); }
console.log('p83: mira avançada OK');

// ---- p84: mãos com pegada natural (visual, padrão ligada) ----
{ const html = fs.readFileSync('index.html', 'utf8'); assert.match(html, /id="handsGrip"[^>]*><option value="on" selected/);
  assert.match(gameSource, /handsGrip = prefEls\.handsGripSel\.value === 'on'/);
  assert.match(gameSource, /GRIP_LEFT = 0\.72, GRIP_RIGHT = 0\.80/); assert.match(gameSource, /handsGrip ?\? ?GRIP_LEFT/);
  assert.ok(!/handsGrip[^;]*damage|handsGrip[^;]*spread/.test(gameSource), 'só visual: não toca dano/dispersão'); }
console.log('p84: mãos com pegada OK');

// ---- p85: sair para o menu, lobby de notebook e correções pequenas ----
{ const html = fs.readFileSync('index.html', 'utf8'), css = fs.readFileSync('style.css', 'utf8');
  assert.match(html, /id="ovBtn2"[^>]*class="hidden"/); assert.match(gameSource, /\$\('ovBtn2'\)\.classList\.toggle\('hidden', mode !== 'pause'\)/);
  assert.match(gameSource, /career\.finishRun\(/); assert.match(css, /not\(#ovBtn\):not\(#ovBtn2\)/); assert.match(css, /min-width: 900px\) and \(max-height: 860px/);
  assert.ok(!/curW === 4 \? 0 : 0\.35|scoped && curW === 4/.test(gameSource), 'sniper não depende mais do índice');
  assert.match(gameSource, /function isSniperScope\(\)[^}]*zoom \|\| 1\) >= 4/); assert.match(gameSource, /projected\.z > 1\) return/);
  assert.equal(A.WEAPONS.filter(w => w.zoom >= 4).length, 1, 'só a sniper tem zoom ≥ 4'); }
console.log('p85: menu de pausa e correções OK');
{ const app = fs.readFileSync('app.js', 'utf8'); const m = /html\.replace\((\/<script[^\n]*?\/g)/.exec(app); assert.ok(m, 'regex do empacotador existe');
  const re = eval(m[1]); assert.ok('<script src="a.js"></script>'.match(re) && '<script defer src="b.js"></script>'.match(re) && '<script src="c.js" defer></script>'.match(re), 'aceita atributos extras'); }
console.log('p85: empacotador tolera atributos OK');

// ---- p86: granada × porta e anel do chefe opcional ----
{ const html = fs.readFileSync('index.html', 'utf8');
  assert.match(html, /id="bossRingScale"[^>]*><option value="off" selected/); assert.match(gameSource, /let bossRingScale = false/);
  assert.match(gameSource, /12 \* \(bossRingScale \? Arena\.difficultyConfig\(currentDifficulty\)\.damage : 1\)/, 'desligado, dano continua 12');
  const g = /function updateGrenades[\s\S]*?\n\}\n/.exec(gameSource)[0]; assert.match(g, /Arena\.pointBlockedByDoors\(incDoors, p\.x, p\.z\)/, 'granada respeita porta'); }
console.log('p86: granada x porta e anel do chefe OK');
