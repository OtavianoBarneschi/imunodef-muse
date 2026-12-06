# Entrega IMUnoDEF V1.32

V1.31 (`0f48be9`) → **V1.32**. Nova pasta irmã `DEFENDER V1.32`, branch de trabalho `codex/v1.32`; destino de produção `origin/main`, remoto `https://github.com/OtavianoBarneschi/imunodef.git`. Versões anteriores preservadas. O registro final de commit/deployment e a conferência online ficam em `auditoria/v132/publicacao.json`, incluído no ZIP.

## Implementado

1. **Estabilidade mobile (P0):** orientação usa `innerWidth/innerHeight`, o mesmo viewport de layout da arena, em vez de depender de dimensões possivelmente antigas de `visualViewport`. Retomada reavalia imediatamente em `visibilitychange`, `pageshow`, `focus`, `orientationchange` e `fullscreenchange`, mais verificações finitas em 80/250/700 ms. Mantidos resize, visualViewport, media queries e Screen Orientation. Conexão idempotente evita listeners/portões duplicados. CSS e `inert` acompanham o estado recalculado. Uma batalha pausada permanece pausada para o jogador escolher continuar.
2. **Batalha:** Nutrientes e Antígenos reais, com ícones oficiais, no topo. Recompensas sincronizadas no evento e no ciclo da HUD; sem encobrir integridade, progresso da horda, controles ou combate. Validado em 568×320 e resoluções maiores.
3. **Mapa:** quatro saldos disponíveis do perfil, sem criar recurso: Nutrientes `gold`, Antígenos `fragments.available`, Imunidades `yellow.available`, Adaptações `red.available`. Mantido atalho de Adaptações na carteira, com teclado.
4. **Talentos/Arsenal/Adaptações:** mesmo componente, atualizado nas compras, trocas de tela e recarga. Usa formatação econômica existente e os arquivos oficiais `nutrientes`, `fragmentos`, `estrela_amarela`, `estrela_vermelha` do registry. Não cria ledger nem muda armazenamento, custo ou ganho.
5. **Botões:** material reutilizável em `v132.css`, com contorno iluminado, profundidade, sombras e estados de hover, pressionado, foco, ativo e desabilitado. Variantes primária, secundária, compra/confirmar e destrutiva. Aplicado a configurações, mapa, pop-up de fase, arsenal, adaptações, pausa e resultados. Nós de talentos, fases e habilidades preservam geometria/artes próprias. Redução de movimento respeitada. Nenhuma biblioteca visual/dependência de produção adicionada.
6. **Monstros:** auditoria executável dos oito comuns, quatro chefes e invocados; Normal/Severa, 22 fases e Endless em Markdown, CSV e XLSX. Nenhum atributo de combate foi alterado.

## Auditoria de botões

| Tela | Elementos verificados | Resultado |
|---|---|---|
| Talentos | Navegação e carteira; referência artística preservada | Aprovado |
| Configurações | Exportar/importar, ajuda, tela cheia, mapa, créditos, fechar | Aprovado |
| Campanha | Menu, Talentos, regiões e pop-up Normal/Severa/Defender | Aprovado |
| Arsenal | Equipar/comprar e navegação; compra real com Antígenos | Aprovado |
| Adaptações | Comprar, confirmação, estados adquiridos/desabilitados | Aprovado |
| Vitória/derrota | Ações e lembrete de melhorias; cenários reais do motor | Aprovado |
| Pausa e reset | Continuação e ações secundárias; confirmação destrutiva | Aprovado |

## Validação

| Verificação | Resultado / evidência |
|---|---|
| Testes Node, preservação e regressão | **119/119 aprovados**, `validacao/tests132-release.txt` |
| Build de produção | Aplicação estática, sem compilação. Gate configurado: `npm test && npm run check`; validação estática aprovada, 236 arquivos de runtime |
| Navegadores | **12/12 aprovados**: Chromium, WebKit, Firefox × 1366×768, 844×390, 568×320, 1024×768; `auditoria/v132/browser132.json` |
| Quatro recursos | Compras reais de talento, Adaptação e Emissor, recompensa real com RNG controlado, saldos imediatos e persistência após reload/export/import aprovados |
| Mobile | Três ciclos portrait/landscape por cenário mobile; retorno com visualViewport obsoleto, pageshow, focus, visibilitychange, fullscreenchange e orientação aprovados |
| Suspensão/restauração | Eventos de documento oculto e pageshow persistido simulados; pausa e identidade do perfil preservadas; menu liberado em landscape |
| Estados de botão | Gradiente/sombra, hover, pressionado, foco por teclado, disabled e reduced motion aprovados, `button-states132.json` |
| Evidência visual | Capturas reais V1.31/V1.32: mapa, talentos, configurações, arsenal, adaptações, batalha, vitória, derrota e pop-up; layouts desktop/mobile revisados |
| Preservação | SHA256 canônico de todo runtime anterior, backend e migrações; **somente quatro arquivos de runtime novos/alterados**: index, mobile126.js, interface132.js, v132.css |
| Desempenho Endless | **Chromium aprovado; WebKit reprovado.** Ensaios de 83 s com spawns, chefes e saves conferidos. WebKit p95 de frame: 138 ms (0–10 s), 78 ms (10–30 s), 133 ms (30–50 s), 117 ms (50–75 s), 110 ms (75–83 s); limite100 ms nas janelas até75 s. Toque p95:23 ms. Chromium: p95 de66,6 ms entre50–75 s; toque148,6 ms (limite150 ms). `auditoria/v132/performance132.json` |
| Aparelhos reais | **Não testado:** Android Chrome/iPhone Safari físicos, alternância real de apps, bloqueio/desbloqueio de tela e descarte de processo pelo SO |

Os eventos automatizados não comprovam retomada física em todos os aparelhos. O gate de desempenho WebKit está reprovado. Em 06/11/2026, após receber os valores e o motivo do bloqueio, o responsável autorizou expressamente: “pode publicar mesmo assim”. A publicação prossegue com essa ressalva, sem mudar os resultados dos testes. A mensagem de giro é removida corretamente com viewport de layout horizontal, inclusive com visualViewport artificialmente retido em retrato. Não se promete preservação de um estado ainda não salvo se o sistema operacional encerrar abruptamente o processo: o mecanismo de checkpoints existente foi preservado.

As capturas citadas no texto do pedido não foram anexadas como imagens acessíveis nesta sessão. As comparações usam o jogo real V1.31. Capturas e logs herdados de outras versões não contam como evidência da V1.32.

## Balanceamento, sem alterações

[Auditoria completa](BALANCEAMENTO-V1.32.md). HP total cai nas fases 6, 8, 13, 17 e 21. As transições 8→9 e 17→18 sobem 250,8% e 192,6%. Bacilo tem 35 HP e velocidade150; Âncora,300 HP e velocidade40; ambos rendem1 Nutriente por abate normal. Imunidades e tempos de contato diferenciam a pressão real.

Recomendação: medir vitórias/tempo de abate com perfis equivalentes nas transições, comparar builds de anticorpos e habilidades e avaliar recompensa por tempo real de abate. Não aplicar mudanças antes de aprovação. As estimativas analíticas de HP/DPS não são partidas humanas nem telemetria de jogadores.

## Publicação autorizada com ressalva e pacote

O teste de frames WebKit continua reprovado. O bloqueio inicial foi registrado no commit `4038eec`. Em 06/11/2026, o responsável autorizou expressamente publicar apesar dessa limitação. Nenhum limite de teste foi relaxado e nenhuma evidência de falha foi removida. O push para `origin/main` e a integração nativa Cloudflare Pages serão acompanhados; o resultado final, SHA e conferência do domínio canônico ficam em `auditoria/v132/publicacao.json`, no ZIP. Testes físicos Android/iPhone continuam pendentes.

O fluxo configurado é push sem force para `main` e integração Git nativa do projeto Cloudflare Pages **imunodef**, saída `jogo`. Não duplicar por deploy manual. A publicação só deve ser declarada confirmada quando o SHA do deployment estiver correto, seu estágio deploy estiver em success e o domínio canônico carregar V1.32 com mapa e pop-up funcionais.

Evidências finais e SHA em `auditoria/v132/publicacao.json`; relatório final atualizado e logs de produção no ZIP externo **`../DEFENDER-V1.32-AUDITORIA.zip`**. O pacote contém documentação atual, CSV/XLSX, capturas, logs finais, manifests e diff, sem node_modules, caches, credenciais, saves pessoais ou cópias integrais anteriores.
