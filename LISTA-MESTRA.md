# LISTA MESTRA — Arena FPS (base P62 + tudo do projeto P22/P23)

**Resultado da fusão:** o projeto P22-buildings (zip enviado) não tem nenhum arquivo, função, ID de HTML,
escolha ou objetivo que o P62 não tenha. O P62 já contém tudo dele (Complexo, Refinaria, Laboratório,
terminais físicos, interação com E, NEXUS) e mais: Campus (4º prédio), deck, modo hack, portas, 10 armas,
lobby novo e P56–P62 visuais. Base única = **P62**. Esta lista junta os pendentes das duas linhas.

## Já feito (não repetir)
P87: reconciliação visual p24 sobre a base p86 — estados dos prédios, glows/LEDs, beacons, portas/câmeras e áudio procedural por transição.
P83: Mira avançada (opcional).
P82: mais músicas — synthwave, cyberpunk e punk cibernético (16 faixas) com seletor de estilo.
P81: recuo visual ajustável e mira que abre ao atirar (só visual).
P80: trilha sonora original (4 faixas procedurais, volume nos Ajustes).
P79: teto 5,2 m e 2º nível no Laboratório.
P78: foco de câmera opcional (Alta).
P77: névoa por área.
P76: luz por área (cor do ambiente por setor).
P75: mezaninos maiores (Complexo, Refinaria, Laboratório) após FPS medido.
P74: opção Céu avermelhado nos Ajustes.
P73 (achado): scan/jam só existem na Incursão e lá o chefe NUNCA aparece (chefe é só dos modos de ondas). Item "chefe reage a scan/jam" encerrado, sem mudança de IA. O aviso do P73 fica inofensivo.
P73: chefe avisa ao sentir scan/jam (só aviso; reações que mudam a IA seguem pendentes).
P72: veredito e "Copiar resumo" no diagnóstico de FPS.
P71: help/man por comando no deck.
P70: volume dos sons do deck e HUD compacto (opções no menu).
P69: comando `missao` no deck (connect, relógio e notificações já existiam).
P68: mezaninos nos 4 prédios · botão de diagnóstico no menu.
P67: mezanino com rampa no Complexo (Média/Alta).
P66: arquivos/pistas por prédio · remapeamento do gamepad. Porta já barra tiros/ataques inimigos.
P65: seta de direção até o objetivo (alarme legível). Estojos/fumaça/peças móveis das armas já existiam.
P64: conquistas da Incursão · ícones do HUD.
P63: rastro para na porta · `grep`/`ssh` simulados · janelas arrastáveis. Já existiam: torretas (destrutíveis), câmeras, marcadores 3D do drone.
Lobby em painéis · prédios (4) · terminais físicos + NEXUS nos monitores · portas bloqueiam tiro do jogador ·
deck/modo hack (CRT, sysmon, rede, journal) · mira/HUD/combate visual · cenários · poças, vinheta,
faíscas adaptativas (Alta) · resolução adaptativa · `?perf=1` · PWA offline.

## 🟢 Fácil
- [x] Letreiros: já existem faixas nas paredes da arena (ARENA FPS, MAIS FORTES SEMPRE, etc.). Letreiros novos só com sua referência. Céu avermelhado e HUD enxuto viraram opções nos Ajustes.
- [x] GUIA-RAPIDO atualizado (P74): diagnóstico, opções do menu, deck

## 🟡 Médio
- [ ] Fundir peças dos inimigos: FPS já é ótimo (350 draw calls); baixa prioridade

## 🔴 Difícil
- [x] 2º nível de verdade no Laboratório (P79, teto subiu para 5,2 m nos 4 prédios)
- [ ] 2º nível em Complexo/Refinaria/Campus: não há espaço sem mudar salas
- [x] Luz por área feita no P76
- [x] Névoa por área feita no P77 (sutil; fatores ajustáveis)
- [x] Foco de câmera (bordas desfocadas) feito no P78 como opção em Alta; aberração cromática descartada (exige pós-processamento externo)
- [x] Mãos: pegada + animação (P84)
- [ ] Mãos: formato da luva (aguarda arma-teste)

## 👤 Depende de você
- [x] FPS medido (25/11): Intel UHD, Alta, 60 FPS, ~4 ms CPU, ~350 draw calls. Folga grande.
- [ ] Playtest humano: 4 prédios, Baixa/Média/Alta, desktop e toque
- [x] Valores do deck mantidos como estão (scan 8/20 s, jam 12/40 s, torreta dano 4/hp 40), por decisão delegada; ajuste só se o playtest mostrar problema

## Regras fixas
Sem libs externas · arquivos separados · não mexer em armas/dano/IA/colisão/balanceamento sem decisão ·
hacking 100% fictício · sem mascotes/logos conhecidos · cada pacote: Fácil→Médio→Difícil + relatório.

- [x] Mira avançada (dose de recuo + recuperação) feita no P83 como opção desligada por padrão


## Lista do Kimi (27/11)
- Guardada em LISTA-KIMI.md: [x] 5 aplicados no P85; pendentes: anel do chefe × dificuldade, granada × porta, zoom lança-granadas (precisam da sua decisão), validação de módulos, A*, teste de spawn.
- P86: [x] granada × porta; [x] anel do chefe como opção. Falta decidir só o zoom da Lança-granadas.
