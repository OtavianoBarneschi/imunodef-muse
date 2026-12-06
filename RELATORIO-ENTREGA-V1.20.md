# IMUnoDEF V1.20 — relatório de entrega

## Escopo e implementação

Upgrade audiovisual sobre a maior base numérica V1.19 (9b6c481), com versões V1.0–V1.19 preservadas. Sete atlas de Sinestesia, 19 gravações de Kenney e MP3 alternativos. Origem/licenças CC0 específicas comprovadas em ASSETS-EXTERNOS.md e auditoria/fontes120. Nenhuma dependência de assets externos em runtime.

| Problema original | Integração | Resultado |
|---|---|---|
| Raios geométricos nos acertos | Hit Animation / Hit Animation 2, atlas 4×4 em av120.js | Acerto discreto de 190 ms; crítico de 290 ms, maior e com som próprio; flash localizado anterior preservado |
| Linhas na morte / queda longa | Atlas de dissolução recolorido e contração de 240 ms | Dissolução de 360 ms; efeito cosmético após a morte lógica; queda dispensada em multidões |
| Habilidades ilustradas, porém estáticas | Atlas sobre Oxidação/Neutrófilos e arte aprovada de área | Expansão animada, contenção e propagação; Febre com calor localizado e ilustração global discreta |
| Retângulo de impacto na Barreira | Atlas local, pulso de contenção e som grave | Contato legível, estado crítico sonoro limitado; repulsão com sprites; tremor anterior curto e redução de movimento mantidos |
| Osciladores de protótipo | audio120.js, OGG/MP3, WebAudio BufferSource, compressor | 19 gravações, dez vozes, throttle e prioridade; gesto obrigatório, mute imediato, volume e chave anteriores |
| Resultado dependente de uma moldura com controles posicionados | interface120.js + v120.css, composição com Barreira, ameaça e emissor reais | Vitória/derrota distintas, primeira vitória/chefe, estrelas escalonadas, recompensas reais e controles responsivos |
| Evolução/compra pouco destacadas | Atlas de recompensa, sons e feedback de painel | Evolução/Suprema após confirmação salva; nenhuma rolagem ou transação nova |
| Recorde Endless e configuração | Efeito curto na cena existente, gravação especial, créditos no menu | Recorde legível sem depender do servidor; ranking e compartilhamento existentes preservados |

Cascata do Complemento, Energia e sistema autônomo de Conquistas não existem na base; não foram criados. Descargas existentes (arc) receberam atlas; áreas técnicas de poças e resíduos permanecem como na base para manter a leitura do alcance. Ícones e UI Pack genéricos não substituíram ilustrações biológicas superiores.

## Preservação e limites técnicos

- Todos os 99 arquivos anteriores em jogo/src, jogo/assets, functions e migrations: SHA256 idêntico à base. As 70 artes anteriores permanecem intactas. O único arquivo de jogo anterior alterado é index.html, que liga os adaptadores, o estilo e o rótulo V1.20.
- Cinco emissores, 60 s simulados por emissor: snapshots completos, RNG, eliminações e saldos idênticos entre V1.19 e V1.20 em Chromium. Regras 19, temporada endless19-1, schema 6, release dos dados 1.16 e chave imunodef-v1.8 mantidos. Sem migração.
- Orçamento cosmético: 56 efeitos comuns/frame em condições leves, 32/20 com queda de FPS, no máximo 24 com mais de 700 inimigos; até 12 efeitos prioritários. Redução de movimento: 16 comuns, frame contido, sem bloom, rotação/escala animada ou tremor extra. Nunca reduz entidades, colisões, dano, drops ou mortes.
- Sete atlas assíncronos, sem espera no combate. Recursos reutilizados pelo registry. Áudio só após gesto e habilitação, cache limitado aos 19 buffers (~2,94 MiB decodificados), prioridade e até dez vozes; sons comuns não preemptam conquista. Disparo limitado a 125 ms com fade. Mute/pausa invalidam solicitações pendentes e param fontes.
- Falha de OGG tenta MP3. Falha dupla permanece silenciosa; falha de atlas mantém o renderer anterior nos efeitos principais. Não bloqueia a simulação. Créditos e animações encerram ao sair da cena.

## Testes efetivamente executados

- `npm test`: 67/67, incluindo regressões de campanha, saves legados, economia, compras, roleta/resgate, ranking e proteção de arquivos por hash. `npm run check`: sintaxe e caminhos locais aprovados.
- Chromium real em 1366×768, 1920×1080, 844×390 e 390×844. Capturas de combate, crítico, três habilidades, morte/Barreira, chefe, vitória, derrota, evolução, interface e créditos. Botões essenciais de resultado alcançáveis por scroll/foco.
- Resultado de chefe em QA: 141 inimigos da onda real eliminados via hurtEnemy; +640 Nutrientes (inclui prêmio único), +3 Imunidades e Fragmentos calculados pelo motor, sem objeto fictício de prêmio. Capturas identificadas como QA controlado, não partida humana ou mockup.
- Evolução real desconta 50 Fragmentos e permanece após reload. Créditos abrem/voltam sem perder o contexto do menu. Redução de movimento, teclado, mouse e combate por toque em viewport mobile horizontal aprovados.
- Áudio: 19 arquivos decodificados; MP3 usado após HTTP 404 induzido no OGG; dez vozes máximas; som prioritário substitui voz comum; mute zera vozes. Volume/mute permanecem após reload, sem contexto de áudio antes de gesto.
- Sete atlas com 404 induzido: fallback sem erro e perfil inalterado. Recorde Endless real do motor exibido sem conexão ao ranking; nenhuma pontuação de QA enviada ao backend.
- Stress do motor reaproveita os cenários da V1.19: 60 s por emissor, 50 ms/passo, checkpoint/reload, spawns e emissões automáticas. Invulnerabilidade somente no harness de QA. Não é medição de FPS.

## Comparação medida de desempenho

Chromium headless neste PC, 1366×768, mesma fixture de renderer, 20 s por população e versão; cache de contato original mantido. Medição local, sensível a warmup, agendamento e carga da máquina; não prova ganho universal. Fixture mantém todos os inimigos vivos e congela a lógica para isolar apresentação.

| População | V1.19 FPS | V1.20 FPS | V1.19 P95 frame | V1.20 P95 frame | Heap após GC V1.19 / V1.20 |
|---:|---:|---:|---:|---:|---:|
| 1500 | 78.9 | 125.1 | 14.0 ms | 13.9 ms | 2.49 / 2.65 MiB |
| 6000 | 32.9 | 38.9 | 34.8 ms | 27.9 ms | 3.17 / 3.25 MiB |
| 11000 | 22.3 | 24.9 | 48.7 ms | 41.8 ms | 4.04 / 4.12 MiB |

Ensaio contínuo adicional V1.20: 120.0 s, 11.000 inimigos vivos em todas as amostras, 24.6 FPS médios, sete atlas e 19 buffers carregados continuamente, zero falha de assets. Heap pós-GC: 4.35→4.43 MiB; 3 vozes no pico, zero após mute. Quantidade de inimigos e compositor anterior intactos; não houve desaparecimento observado nas capturas/ensaio. Não é uma garantia de ausência de falhas em todo dispositivo.

Runtime V1.19: 39,575,720 bytes; V1.20: 40,638,536; diferença 1,062,816 bytes. Mídia nova com MP3 alternativos: 1,024,739 bytes. Atlas decodificados estimados por dimensões RGBA: 12 MiB; GPU/VRAM/processo total não medidos.

Carga local em contexto novo: V1.19 DOM 381 ms / assets da tela prontos 636 ms / 7,921,407 bytes; V1.20 192 / 341 ms / 8,583,674 bytes. Áudio não entra no carregamento inicial com mute. Os tempos locais variam e não representam rede móvel.

## Evidências e limitações

- JSON: browser-v120, extra-v120, performance-v120, soak-v120, stress-v120 e audio-metadata-v120 em validacao/. Screenshots em capturas-v120/. Comparação V1.19/V1.20 de vitória incluída.
- QA controlado em perfis sintéticos; não se apresentam fixtures como experiência humana. Não houve ensaio em celulares físicos, Safari/iOS real, rede móvel, medição de GPU/draw calls por driver ou auditoria de alto-falantes. Compatibilidade alternativa MP3 foi decodificada no Chromium, não comprovada em todos os navegadores.
- 11.000 inimigos ainda resultam em aproximadamente 25 FPS neste ambiente. O upgrade não resolve todo limite de CPU da simulação/crowd e não limita inimigos para esconder isso.
- Não foram adicionados sistemas inexistentes, alteradas as regras/segurança do ranking ou enviados recordes fictícios. Limites antitrapaça da V1.19 permanecem. Packs itch.io não usados por HTTP 403; áudio Kenney veio de espelhos fixados com licenças originais.
- Qualidade artística foi conferida nas capturas reais; som validado por decodificação, duração, mixagem/limites e reprodução via WebAudio. Avaliação em hardware de áudio físico permanece pendente.

## Commit, push e deploy

Fluxo: codex/v1.20-audiovisual → preview Git do Pages → main → produção, sem force push ou deploy manual duplicado. Estado final, SHA e URLs verificadas serão registrados em auditoria/STATUS-V120.json no ZIP; esta seção é complementada pelo estado observado após a publicação.
