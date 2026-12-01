/* =====================================================================
   deck.js — CYBERDECK do jogador: um "laptop" com shell estilo Kali ou Arch.
   É 100% FICTÍCIO: nenhum comando real é executado e não há rede. Os nomes
   (nmap, apt, pacman...) só dão sabor; a saída é texto pronto do jogo.
   Regra pura (sem DOM): recebe a linha digitada + contexto e devolve linhas e efeitos.
   ===================================================================== */
(() => {
'use strict';
window.Arena = window.Arena || {};

Arena.DECK = { scan: { time: 8, cd: 20 }, jam: { time: 12, cd: 40 } };

Arena.DECK_SKINS = {
  kali: { id: 'kali', label: 'KALI', shell: 'zsh', os: 'Kali GNU/Linux (simulado)', kernel: '6.x-kali-sim', promptTop: '┌──(operador㉿deck)-[~]', prompt: '└─$',
    notFound: c => `zsh: command not found: ${c}` },
  arch: { id: 'arch', label: 'ARCH', shell: 'bash', os: 'Arch Linux (simulado)', kernel: '6.x-arch-sim', promptTop: '', prompt: '[operador@deck ~]$',
    notFound: c => `bash: ${c}: comando não encontrado` }
};

// Ferramentas reais que o jogo NÃO executa (só avisa). Mantém o deck seguro e cenográfico.
const REAL_TOOLS = ['hydra', 'msfconsole', 'sqlmap', 'aircrack-ng', 'john', 'hashcat', 'ping', 'curl', 'wget', 'nc', 'netcat', 'metasploit', 'burpsuite', 'wireshark', 'ettercap'];
const o = (t, k = 'out') => ({ t, k });
// Sistema de arquivos FICTÍCIO do deck (nada é lido do computador do jogador). content(ctx) devolve as linhas do arquivo.
Arena.DECK_FILES = [
  { name: 'briefing.txt', content: c => [`MISSÃO: ${(c.status && c.status.mission) || 'INCURSÃO'} (setor ${(c.status && c.status.stage) || 1}/4)`, 'Objetivo: invadir os consoles na ordem e escapar.', 'Câmeras e torretas vigiam os corredores.', 'Use scan para ver os alvos e jam para silenciar a vigilância.'] },
  { name: 'notas.txt', content: () => ['dica: "scan" marca inimigos, câmeras e torretas; "jam" silencia câmeras e torretas. Ambos têm recarga.', 'dica: "connect" perto do console adianta 50% da barra de E.'] },
  { name: 'mapa.txt', content: () => ['Blocos conectados por portas. Portas fechadas barram tiros.', 'Consoles ficam nas paredes dos fundos; a saída fica perto do ponto de partida.'] },
  { name: 'scan.log', content: c => [`último scan: ${(c.scanCd || 0) > 0 ? 'há pouco (em resfriamento)' : 'nenhum recente'}`, 'faixa de rede fictícia: 192.0.2.0/24'] },
  { name: 'jammer.sh', content: () => ['#!/bin/sh', '# (fictício) interferência local — use o comando "jam" no deck'] }
];
// P66: arquivos e pistas FICTÍCIOS por prédio. Cada prédio tem 3 arquivos; o plantão muda conforme o setor (ctx.status.stage)
const stageLine = (c, lines) => lines[Math.min(3, Math.max(1, (c.status && c.status.stage) || 1)) - 1];
Arena.DECK_BUILDING_FILES = {
  complexo: [
    { name: 'complexo-plantao.txt', content: c => ['PLANTÃO // COMPLEXO (fictício)', stageLine(c, ['Vigia da noite: "a ronda passa de tempos em tempos; fique atento às câmeras."', 'Técnico de rede: "o KVM está liberado; a gerência de rede ainda pede autorização."', 'Gerente: "o datacenter fica no fundo; só o console central aceita comando final."'])] },
    { name: 'complexo-rotas.txt', content: () => ['Rotas: os blocos são ligados por portas.', 'Dica: portas fechadas barram tiros — use-as como abrigo.', 'Dica: o "jam" silencia câmeras e torretas por pouco tempo.'] },
    { name: 'complexo-pistas.txt', content: () => ['PISTA 1: CONSOLE KVM é o primeiro alvo (sala noroeste).', 'PISTA 2: PORTA DE GERENCIAMENTO DE REDE abre o caminho para o datacenter.', 'PISTA 3: CONSOLE CENTRAL DO DATACENTER decide o objetivo final.'] }
  ],
  refinaria: [
    { name: 'refinaria-plantao.txt', content: c => ['PLANTÃO // REFINARIA (fictício)', stageLine(c, ['Operador: "o escritório está vazio, só os drones de ronda."', 'Chefe de turno: "a sala de controle tem torretas; cuidado com o corredor âmbar."', 'Engenheiro: "o reator só responde ao console dele. Sem pressa… ou com alarme."'])] },
    { name: 'refinaria-rotas.txt', content: () => ['Rotas: caixas e tubulações servem de cobertura.', 'Dica: o brilho âmbar das lâmpadas avisa quando a porta está trancada.', 'Dica: o drone [F] revela torretas atrás das paredes.'] },
    { name: 'refinaria-pistas.txt', content: () => ['PISTA 1: CONSOLE DO ESCRITÓRIO — comece por aqui.', 'PISTA 2: CONSOLE DA SALA DE CONTROLE — vigiado por torretas.', 'PISTA 3: CONSOLE DO REATOR — objetivo final.'] }
  ],
  laboratorio: [
    { name: 'laboratorio-plantao.txt', content: c => ['PLANTÃO // LABORATÓRIO (fictício)', stageLine(c, ['Vigilante: "o laboratório principal está silencioso demais."', 'Enfermeiro: "a cirurgia tem câmeras novas; elas giram devagar."', 'Arquivista: "o arquivo central guarda tudo; só abre com a rede da cirurgia caída."'])] },
    { name: 'laboratorio-rotas.txt', content: () => ['Rotas: salas compactas e visão curta.', 'Dica: câmeras giram em arco — espere a varredura passar.', 'Dica: "scan" mostra inimigos mesmo fora da linha de visão.'] },
    { name: 'laboratorio-pistas.txt', content: () => ['PISTA 1: CONSOLE DO LABORATÓRIO — primeiro alvo.', 'PISTA 2: CONSOLE DA CIRURGIA — fica no canto oposto.', 'PISTA 3: CONSOLE DO ARQUIVO CENTRAL — objetivo final.'] }
  ],
  campus: [
    { name: 'campus-plantao.txt', content: c => ['PLANTÃO // CAMPUS (fictício)', stageLine(c, ['Zelador: "o bloco D está vazio; só a ronda passa por lá."', 'Monitor da TI: "o bloco A tem a rede de segurança; há torretas guardando a rede."', 'Coordenador: "o bloco E concentra os dados; o alarme é geral."'])] },
    { name: 'campus-rotas.txt', content: () => ['Rotas: blocos A–E ligados por portas.', 'Dica: portas fechadas barram tiros dos dois lados.', 'Dica: a seta sob o painel de missão aponta o próximo console.'] },
    { name: 'campus-pistas.txt', content: () => ['PISTA 1: CONSOLE DO BLOCO D — primeiro alvo.', 'PISTA 2: CONSOLE DO BLOCO A — rede de segurança.', 'PISTA 3: CONSOLE CENTRAL DO BLOCO E — objetivo final.'] }
  ]
};
Arena.deckFileList = (ctx = {}) => Arena.DECK_FILES.concat(Arena.DECK_BUILDING_FILES[ctx.building] || []);
Arena.deckFile = (name, ctx = {}) => { const f = Arena.deckFileList(ctx).find(x => x.name === name); return f ? f.content(ctx).map(t => ({ t, k: 'out' })) : null; };

// ctx = { skin, scanCd, jamCd, targets: [{ label, dist }] }  →  { lines: [{t,k}], fx: { scan?, jam?, skin?, clear?, exit? } }
// P71: manual curto de cada comando (texto didático, tudo simulado)
Arena.DECK_MAN = {
  scan: 'Varre a rede FICTÍCIA e marca alvos na tela. Tem recarga (veja "status"). Alias: nmap.',
  jam: 'Interfere nas câmeras e torretas por alguns segundos. Tem recarga própria.',
  missao: 'Mostra setor, ordem atual, direção (bússola) e distância até o console.',
  connect: 'Só funciona perto do console: prepara a sessão e adianta 50% da barra de E.',
  status: 'Lista recargas do scan/jam, câmeras, alarme e quantas ameaças ativas existem.',
  grep: 'grep <termo> [arquivo] procura texto nos arquivos do deck deste prédio.',
  cat: 'cat <arquivo> mostra um arquivo. Use "ls" para ver os nomes.',
  ls: 'Lista os arquivos do deck (os do prédio atual aparecem junto).',
  theme: 'theme kali | theme arch — troca o visual do terminal.',
  ssh: 'Simulado: só aceita endereços 192.0.2.x e sempre responde "acesso negado".'
};
Arena.deckRun = (line, ctx = {}) => {
  const skin = Arena.DECK_SKINS[ctx.skin] || Arena.DECK_SKINS.kali;
  const raw = String(line || '').trim(), fx = {};
  if (!raw) return { lines: [], fx };
  let parts = raw.split(/\s+/);
  if (parts[0] === 'sudo' && parts.length > 1) parts = parts.slice(1);
  const cmd = parts[0].toLowerCase(), args = parts.slice(1);
  const L = [];

  if ((cmd === 'help' || cmd === 'ajuda' || cmd === 'man') && args[0]) {          // P71: help <comando>
    const k = args[0].toLowerCase() === 'nmap' ? 'scan' : args[0].toLowerCase();
    L.push(Arena.DECK_MAN[k] ? o(`${k}: ${Arena.DECK_MAN[k]}`) : o(`sem manual para "${args[0]}". Digite help para a lista.`, 'warn'));
  } else if (cmd === 'help' || cmd === 'ajuda' || cmd === '?' || cmd === 'man') {
    L.push(o('Comandos do CYBERDECK (tudo simulado):', 'dim'),
      o('  scan      varre a rede fictícia e marca alvos na tela (alias: nmap)'),
      o('  jam       interfere nas câmeras e torretas por alguns segundos'),
      o('  missao    resumo do objetivo: ordem, direção e distância do console'),
      o('  connect   (perto do console) prepara a invasão: adianta 50% da barra de E'),
      o('  theme     troca o visual: theme kali | theme arch'),
      o('  neofetch  mostra o sistema do deck   ·   uname, whoami, ls, cat notas.txt'),
      o('  status    mostra recargas, câmeras, alarme   ·   avisos, date, uptime, ip a, history'),
      o('  help <comando>  explica um comando (ex.: help scan)'),
      o('  Tab completa o comando   ·   ↑/↓ histórico   ·   clear limpa   ·   exit (ou Esc) fecha'));
  } else if (cmd === 'clear' || cmd === 'cls') { fx.clear = true; }
  else if (cmd === 'exit' || cmd === 'quit') { fx.exit = true; }
  else if (cmd === 'whoami') L.push(o('operador'));
  else if (cmd === 'id') L.push(o('uid=1000(operador) gid=1000(operador) (simulado)'));
  else if (cmd === 'missao' || cmd === 'missão' || cmd === 'objetivo') {          // P69: resumo do objetivo atual
    const st = ctx.status || {};
    L.push(o(`missão  : setor ${st.stage || 1}/4 · ${st.mission || '—'}`), o(`ordem   : ${st.hint || '—'}`),
      o(st.dist > 0 ? `console : a ~${Math.round(st.dist)} m ao ${Arena.deckCompass(st.dx, st.dz)}` : 'console : você está junto dele — segure E', st.dist > 0 ? 'out' : 'ok'),
      o(`tempo   : ${Math.floor((ctx.time || 0) / 60)}:${String(Math.floor((ctx.time || 0) % 60)).padStart(2, '0')}`));
  }
  else if (cmd === 'status') {
    const st = ctx.status || {};
    L.push(o(`missão  : setor ${st.stage || 1}/4 · ${st.mission || '—'}`), o(`scan    : ${(ctx.scanCd || 0) > 0 ? 'resfriando ' + Math.ceil(ctx.scanCd) + ' s' : 'pronto'}`),
      o(`jam     : ${(ctx.jamCd || 0) > 0 ? 'resfriando ' + Math.ceil(ctx.jamCd) + ' s' : 'pronto'}`), o(`câmeras : ${st.camsOff ? 'FORA DO AR' : 'ativas'}`), o(`alarme  : ${st.alarm > 0 ? Math.ceil(st.alarm) + ' s' : 'desligado'}`),
      o(`vigilância: ${st.threats || 0} câmera(s)/torreta(s) ativa(s)`, st.threats ? 'warn' : 'ok'));
  }
  else if (cmd === 'connect' || cmd === 'conectar') {                 // prepara a invasão do console próximo: já adianta metade da barra (ver script.js)
    const c = (ctx.connect && ctx.connect.state) || 'far', name = (ctx.connect && ctx.connect.name) || 'CONSOLE';
    if (c === 'ready') {
      L.push(o(`[SIM] abrindo sessão com ${name} …`, 'dim'), o('handshake', 'bar'), o('[SIM] handshake fictício .......... ok', 'dim'), o('[SIM] credencial de demonstração aceita (simulada)', 'dim'),
        o('[SIM] sessão pronta: feche o deck (Esc) e SEGURE E para concluir. Progresso adiantado em 50%.', 'ok'));
      fx.connect = true;
    } else if (c === 'primed') L.push(o('sessão deste setor já foi preparada.', 'warn'));
    else if (c === 'exit') L.push(o('nenhum console neste setor: vá até a SAÍDA.', 'warn'));
    else L.push(o('nenhum console ao alcance: aproxime-se do console do setor e tente de novo.', 'warn'));
  }
  else if (cmd === 'date') L.push(o(`T+${String(Math.floor((ctx.time || 0) / 60)).padStart(2, '0')}:${String(Math.floor((ctx.time || 0) % 60)).padStart(2, '0')} (tempo de missão, simulado)`));
  else if (cmd === 'uptime') L.push(o(`up ${Math.floor((ctx.time || 0) / 60)} min, 1 usuário, carga 0.42 (simulado)`));
  else if (cmd === 'ip' || cmd === 'ifconfig') L.push(o('1: lo      127.0.0.1/8 (loopback)'), o('2: deck0   192.0.2.2/24 (fictício, sem saída)', 'dim'), o('[SIM] sem interface de rede real', 'warn'));
  else if (cmd === 'echo') L.push(o(args.join(' ')));
  else if (cmd === 'history') (ctx.history || []).slice(-10).forEach((h, i) => L.push(o(`${String(i + 1).padStart(3)}  ${h}`, 'dim')));
  else if (cmd === 'motd') L.push(...Arena.deckBoot(skin.id).slice(-2).map(t => o(t, 'dim')));
  else if (cmd === 'pwd') L.push(o('/home/operador'));
  else if (cmd === 'uname') L.push(o(args[0] === '-a' ? `Linux deck ${skin.kernel} #1 SMP PREEMPT (simulado) x86_64 GNU/Linux` : 'Linux'));
  else if (cmd === 'ls') L.push(o(Arena.deckFileList(ctx).map(f => f.name).join('  '), 'dim'));
  else if (cmd === 'cat') { const f = Arena.deckFile(args[0] || '', ctx); if (f) L.push(...f); else L.push(o(`cat: ${args[0] || ''}: arquivo não encontrado`, 'err')); }
  else if (cmd === 'avisos' || cmd === 'notify') { const n = (ctx.notes || []).slice(-8); if (!n.length) L.push(o('nenhum aviso ainda.', 'dim')); else n.forEach(x => L.push(o(`[T+${x.at}] ${x.t}`, x.k === 'warn' ? 'warn' : 'out'))); }
  else if (cmd === 'neofetch' || cmd === 'fastfetch') L.push(o(`operador@deck`), o('-------------'), o(`OS:      ${skin.os}`), o(`Kernel:  ${skin.kernel}`), o(`Shell:   ${skin.shell}`), o('Máquina: CYBERDECK CX-7 (fictício)'), o('Rede:    NENHUMA (modo offline)'));
  else if (cmd === 'theme' || cmd === 'skin') {
    const id = (args[0] || '').toLowerCase();
    if (Arena.DECK_SKINS[id]) { fx.skin = id; L.push(o(`visual alterado: ${Arena.DECK_SKINS[id].label}`, 'ok')); } else L.push(o('uso: theme kali | theme arch', 'warn'));
  }
  else if (cmd === 'scan' || cmd === 'nmap') {
    if ((ctx.scanCd || 0) > 0) L.push(o(`scan em resfriamento (${Math.ceil(ctx.scanCd)} s)`, 'warn'));
    else {
      const list = (ctx.targets || []).slice().sort((a, b) => a.dist - b.dist).slice(0, 8);
      L.push(o('[SIM] varrendo a rede local fictícia 192.0.2.0/24 …', 'dim'), o('varredura', 'bar'));
      list.forEach((t, i) => L.push(o(`192.0.2.${10 + i}   443/tcp aberta   ${String(t.label).padEnd(12)} ${Math.round(t.dist)} m`)));
      L.push(o(`[SIM] ${list.length} alvo(s) marcado(s) na tela por ${Arena.DECK.scan.time} s`, 'ok'));
      fx.scan = Arena.DECK.scan.time;
    }
  }
  else if (cmd === 'jam' || cmd === 'jammer' || cmd === './jammer.sh') {
    if ((ctx.jamCd || 0) > 0) L.push(o(`jammer em resfriamento (${Math.ceil(ctx.jamCd)} s)`, 'warn'));
    else { L.push(o('[SIM] emitindo interferência …', 'dim'), o('interferência', 'bar'), o(`[SIM] câmeras e torretas fora do ar por ${Arena.DECK.jam.time} s`, 'ok')); fx.jam = Arena.DECK.jam.time; }
  }
  else if (cmd === 'grep') {                                   // P63: busca de texto nos arquivos FICTÍCIOS do deck
    const term = (args[0] || '').replace(/^["']|["']$/g, '').toLowerCase(), only = args[1];
    if (!term) L.push(o('uso: grep <termo> [arquivo]', 'warn'));
    else {
      const all = Arena.deckFileList(ctx), files = only ? all.filter(f => f.name === only) : all; let hits = 0;
      if (only && !files.length) L.push(o(`grep: ${only}: arquivo não encontrado`, 'err'));
      files.forEach(f => f.content(ctx).forEach((t, i) => { if (t.toLowerCase().includes(term)) { hits++; L.push(o(`${f.name}:${i + 1}: ${t}`)); } }));
      if (!hits && (!only || files.length)) L.push(o('(nada encontrado)', 'dim'));
    }
  }
  else if (cmd === 'ssh') {                                    // P63: conexão FALSA — nada sai do jogo
    const host = args[0] || '';
    if (!host) L.push(o('uso: ssh operador@192.0.2.<n>', 'warn'));
    else if (!/(^|@)192\.0\.2\.\d{1,3}$/.test(host)) L.push(o(`[SIM] ${host}: só hosts da rede fictícia 192.0.2.0/24`, 'warn'));
    else L.push(o(`[SIM] conectando a ${host.split('@').pop()} (fictício) …`, 'dim'), o('conexão', 'bar'), o('[SIM] acesso negado: use "connect" no console físico.', 'warn'));
  }
  else if (cmd === 'apt' || cmd === 'apt-get' || cmd === 'pacman' || cmd === 'yay') L.push(o('[SIM] sem rede externa: modo offline. Nada foi instalado.', 'warn'));
  else if (REAL_TOOLS.includes(cmd)) L.push(o(`[SIM] "${cmd}" real está desativado neste jogo. Use scan ou jam.`, 'warn'));
  else L.push(o(skin.notFound(cmd), 'err'));
  return { lines: L, fx };
};

// Lista de comandos (para o autocompletar com Tab)
// P69: direção em palavras. No mapa, norte = -z e oeste = -x (como nos textos das missões)
Arena.deckCompass = (dx, dz) => {
  const a = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;                 // 0° = norte, 90° = leste
  return ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'][Math.round(a / 45) % 8];
};
Arena.DECK_COMMANDS = ['missao', 'help', 'man', 'scan', 'nmap', 'jam', 'connect', 'status', 'theme', 'neofetch', 'uname', 'whoami', 'id', 'pwd', 'ls', 'cat', 'grep', 'ssh', 'avisos', 'date', 'uptime', 'ip', 'echo', 'history', 'motd', 'clear', 'exit'];
// Tab: completa o 1º termo (ou o argumento de "theme"). Devolve { line, options } — options só quando há mais de uma opção.
Arena.deckComplete = (line) => {
  const m = /^(\s*)(\S*)$/.exec(line), t = /^(\s*theme\s+)(\S*)$/i.exec(line);
  const pick = (head, word, list) => {
    const hits = list.filter(c => c.startsWith(word.toLowerCase()));
    if (!hits.length) return { line, options: [] };
    if (hits.length === 1) return { line: head + hits[0] + ' ', options: [] };
    let pre = hits[0]; for (const h of hits) while (!h.startsWith(pre)) pre = pre.slice(0, -1);
    return { line: head + pre, options: hits };
  };
  if (t) return pick(t[1], t[2], Object.keys(Arena.DECK_SKINS));
  if (m && m[2]) return pick(m[1], m[2], Arena.DECK_COMMANDS);
  return { line, options: [] };
};
// Sequência de "boot" por skin (texto fictício)
Arena.deckBoot = (id) => id === 'arch'
  ? ['CYBERDECK CX-7 · firmware 3.1 (fictício)', 'Montando /dev/deck0 ........ [ OK ]', 'Carregando módulos de rádio local ... [ OK ]', 'Iniciando bash 5.x (simulado) ........ [ OK ]', 'login: operador', 'Password: ********', 'Arch Linux (simulado) — digite "help"']
  : ['CYBERDECK CX-7 · firmware 3.1 (fictício)', 'Verificando integridade .......... [ OK ]', 'Carregando ferramentas de varredura (cenográficas) [ OK ]', 'Iniciando zsh 5.x (simulado) ....... [ OK ]', 'login: operador', 'Password: ********', 'Kali GNU/Linux (simulado) — digite "help"'];
})();
