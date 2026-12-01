# Lista guardada — análise do Kimi (27/11/2026) + minha verificação

Legenda: [x] feito no P85 · [ ] pendente · [d] precisa de decisão sua (mexe em balanceamento/jogo)

## Aplicados no P85 (seguros, sem mudar o jogo)
- [x] Botão "SAIR PARA O MENU" na pausa (abandono salva recorde, como no game over)
- [x] Lobby compacto para notebook (faixa de altura ≤ 860 px)
- [x] Sniper identificada por `zoom >= 4` em vez de `curW === 4`
- [x] Número de dano não aparece espelhado quando o inimigo está atrás da câmera
- [x] Empacotador de arquivo único aceita `defer`/`async`/atributos extras

## Pendentes
- [x] P86: Anel do chefe × dificuldade como OPÇÃO (desligada por padrão)
- [x] P86: Granada agora explode na porta fechada da Incursão (falta conferir jogando)
- [d] Lança-granadas sem `zoom` (não quebra: cai em 1) — dar zoom 1,2 muda a mira
- [ ] Validar módulos no carregamento (`const { WEAPONS, TYPES } = Arena`) com mensagem amigável
- [ ] `bossPhaseStart`: capturar retorno de `spawnEnemy` em vez de `enemies[length-1]` (frágil, mas funciona hoje)
- [ ] A*: checar entradas obsoletas do heap (otimização; FPS já está 60)
- [ ] Teste automatizado "spawn sempre alcançável" nos mapas
- [ ] Em jogo: `selectWeapon` durante recarga; quadrantes do indicador de dano; `MAX_ALIVE` em enxame

## Ideias (opcionais, nada é feito sem você pedir)
- Bloom só no clarão/energia; texturas de canvas em piso/parede; skybox/gradiente por mapa; partículas de impacto em um único `Points`
- Armas: DMR "Falcão", escopeta de ação dupla/SMG, besta de plasma silenciosa, torreta portátil; diferenciar Metralhadora × Fuzil

## Itens do Kimi que NÃO procedem
- Sniper "spread 0,05 enorme": ao mirar (scope) a dispersão da sniper já é 0 (`precision = 0`)
- Lança-granadas "crash": `undefined > 1` é false; sem crash (o próprio Kimi corrigiu na parte 2)
- Mãos/P84 do zip do Kimi: era o P83 + patch de pausa/notebook; o P85 junta tudo com a minha pegada de mãos
