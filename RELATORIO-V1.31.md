# IMUnoDEF V1.31 — implementação e validação

A V1.31 implementa o pacote aprovado a partir da V1.30 (`ab184977e51ac88388ff3abae28aebb9234080a8`). A publicação foi autorizada expressamente pelo responsável após a comunicação da ressalva de desempenho do WebKit e da ausência de teste físico. O teste reprovado foi preservado como reprovado; nenhum gate foi afrouxado para fabricar aprovação.

O recibo gerado após o deploy fica em `auditoria/publicacao131.json` e `auditoria/RELATORIO-FINAL-V1.31.md`, artefatos do ZIP de entrega. Eles contêm SHA, push, deployment e versão efetivamente servida. Este relatório descreve o código e os testes, independentemente do recibo posterior ao commit.

## Escopo implementado

| Área | Resultado |
|---|---|
| Campanha | 22 composições exatas do JSON; maior resto e desempate estável; posições/horários e totais preservados; quotas especiais não somadas por fora. |
| Atributos | 8 comuns e 4 chefes com HP/dano/velocidade aprovados; multiplicadores do modo Severo aplicados uma vez. |
| Endless | 1 de cada espécie por ciclo de 8; taxa/curva preservadas; 4 chefes adicionais aos 10/30/50/70 s ativos; origem independente, invocações separadas e restauração idempotente. |
| Congelamento | 4 aplicações válidas; quarta termina normalmente, quinta negada; Cisto imune desde o início; chefes com meia duração; contador persistido e feedback limitado. |
| Armas | 5 bases/efeitos revisados; efeitos antigos mantidos somente em batalhas legadas; dois auxiliares IgM visíveis, funcionais e com recarga persistida; termogênico sem consumir CD manual. |
| Adaptações | 8 novas opções de custo 1 e compra única; 10 antigas e todos os preços pagos preservados; catálogo com 18. |
| Artes | 20/20 WebPs corrigidos, hashes intactos: 8 ícones, 2 emissores e 10 VFX. PNGs e referências preservados fora do runtime. Nenhuma imagem nova gerada. |
| Ranking | Temporada `endless31-1`; arquivos `endless18-1` e `endless19-1` preservados, inclusive tickets emitidos. Backend e UI separados por temporada. |

A tabela completa das 22 fases e dos 12 atributos está em [REGRAS-V1.31.md](REGRAS-V1.31.md), junto das diferenças de mecânica e hipóteses técnicas. As fontes literais estão em `balanceamento131.json`, `artes131.json` e no pacote original incluído na auditoria.

## Saves e compatibilidade

Schema 6, release de dados 1.16 e chave `imunodef-v1.8` preservados. Novos combates usam regras 31 e ondas 6. Geradores e regras antigos continuam reproduzíveis; batalhas em andamento não são convertidas silenciosamente. O codec `imunodef-endless31` mantém sem arredondamento gerações, identidade dos chefes, status, auxiliares e ledgers.

A primeira escrita preserva os bytes anteriores em `imunodef-v1.8-before-v1.31`. Se o backup falhar, a escrita é recusada e o aviso existente é exibido. Importação mantém os backups anteriores e a conservação de compras/recursos. A V1.31 lê legados; software antigo não é prometido como leitor de adaptações/regras futuras.

Foram executadas continuações determinísticas após exportação/importação para as cinco armas com as 18 adaptações. Foram testadas falha de storage, rejeição de adulterações, custos históricos, RNG, ID/população, chefes/reload e contadores de congelamento.

## Testes executados

| Comando / evidência | Resultado real |
|---|---|
| `npm test` | 117 testes Node aprovados, zero falhas. |
| `npm run check` | 234 arquivos do site; sintaxe, HTML e recursos locais aprovados. |
| `python referencias/pacote-v131/validar_pacote.py` | 20 PNG + 20 WebP com SHA, dimensões e alpha válidos; 22 fases somando 100%. |
| `npm run test:browser` | 39 cenários em Chromium, Firefox e WebKit; 18 compras, confirmação, resultados, talentos, mapa, tablet/telefone e portrait. Zero pageerror. |
| `npm run test:mobile` | Resultados, ações alcançáveis e scroll contido; 568×260 adicional e matriz existente preservada; toque no alvo próximo conforme V1.30. |
| `npm run test:touch` | Toque/arrasto, multitoque, cancelamento, scroll, blur, entrada portrait, fullscreen/fallback e proporção dos sprites aprovados. |
| `npm run test:regression` | Desktop 1920/1366, cinco modos de resultado, ranking com handler real em SQLite, identidade expirada, offline, ticket tardio e origem file aprovados. |
| `node validacao/mobile130.cjs` | As 18 opções compradas por toque em 568, 800, 844 e 932 px, com reload/conservação cobertos pelos testes de save. |
| `node validacao/game131.cjs` | Fases 1/5/8/10/16/20/21/22, cinco armas, efeitos isolados/combinados, codecs, 20 assets decodificados e dez gatilhos reais de VFX em Chromium/WebKit. |
| `npm run test:stress` | Cinco execuções de 83 s no motor, todas com 6.732 spawns agendados; conservação de vivos/mortos/reforços e checkpoints aprovados. Parede invulnerável somente no cenário QA. |
| `node validacao/network131.cjs` | Chromium touch 568×320, 150 ms de latência e 250.000 bytes/s; mapa clicável, vinte artes carregadas, zero erros/404. |
| `npm run test:performance` | Renderizador sintético: 24, 500, 3.000 e 11.000 entidades preservadas; alvos normais de 45/30 FPS aprovados. |
| `node validacao/performance131.cjs` | Combate/render/save/toque em tempo real até 83 s: Chromium aprovado; WebKit com ressalva abaixo. |

A matriz inclui 568×320, 667×375, 800×360, 844×390, 932×430, 960×440 e 1024×768, telefone/tablet em portrait e desktop. DPR solicitado 2; o renderizador adapta somente pixels de backing sob carga. Não houve aparelho físico Android ou iPhone disponível.

Capturas são do motor real em navegador, com cenários montados identificados, não mockups nem alegação de playthrough humano. Os ensaios longos mantêm a barreira invulnerável somente no harness para alcançar a carga; não retiram spawns, dano, colisões ou IA. Comparações V1.30/V1.31 e capturas ficam em `validacao/capturas131` no ZIP.

A equivalência dos dois fatores mobile combinados foi conferida por pixels em Chromium/WebKit (diferença máxima 0). O recorte do cache preserva todos os pixels pintados e seus pivôs, sem alterar arquivos de arte.

## Desempenho observado e ressalva aceita

Medições abaixo são deste Windows em emulação, não FPS de telefone. O gate local era p95 de frame abaixo de 100 ms e p95 de toque abaixo de 150 ms.

| Motor / janela | FPS médio | Frame p95 | Toque p95 do ensaio | Backing DPR final |
|---|---:|---:|---:|---:|
| chromium · 50–75 s | 30.4 | 50.1 ms | 121.8 ms | 0.75 |
| webkit · 50–75 s | 13.1 | 103.0 ms | 1.0 ms | 0.5 |

Chromium: 6736 spawns reais no instante final, 3999 vivos, quatro chefes, zero entidades estacionárias sem representação no cache, save de 377,592 bytes e heap JS observado de 35.6 MB. Save p95 12.1 ms.

WebKit: 6734 spawns reais, 3865 vivos e quatro chefes; sem pageerror, sem asset quebrado, sem falha de save/população. **O p95 de frame foi 103 ms em 50–75 s, acima dos 100 ms, e chegou a 125 ms em 75–83 s. Esse gate continua reprovado.** Memória JS não foi disponibilizada pelo motor. O responsável autorizou expressamente publicar e fazer o teste físico posteriormente, mantendo a V1.30 disponível para retorno.

O ensaio de rede levou 37.7 s; a etapa explícita de decodificar as vinte artes levou 33.8 s sob a limitação de rede.

| Renderizador sintético Chromium | FPS médio |
|---|---:|
| 24 entidades | 59.5 |
| 500 entidades | 46.8 |
| 3000 entidades | 24.9 |
| 11000 entidades | 8.3 |

As otimizações afetam somente desenho: cache de sprites sem margens transparentes, projeção efetiva nas camadas, composição incremental de criaturas paradas, cache de texto/halo/projétil e orçamento de VFX. Todas as entidades são simuladas. Sob carga, estados cosméticos das camadas podem ser atualizados em cadência menor. HUD e mira permanecem independentes. A redução de resolução pode deixar o campo menos nítido; não altera hitboxes, spawns, dano ou timers.

## Hipóteses e riscos de balanceamento

Raio de explosão/ricochete 50 px, dano da explosão contagiosa 25, um salto, sem recursão de procs, DoT renovado sem empilhar, onda cumulativa de 10 px por limiar com alcance 125 e parâmetros dos auxiliares são hipóteses técnicas documentadas, derivadas do código existente; não são apresentados como números aprovados pelo usuário.

IgM básico: 24 DPS manuais + 24 DPS dos auxiliares antes de críticos. Pode tornar-se dominante; não foi reduzido sem autorização. Os demais DPS básicos são 20 IgG (22,67 na média de seu ciclo), 12 Transporte (15,6 com o ciclo) e 20 Secreção/Termogênico, antes de críticos/habilidades/AoE. A fase 8 contém 325 Bacilos velozes, e as fases tardias contêm as grandes quotas de Cisto/Âncora aprovadas. Os testes confirmam execução/contagem, não diversão nem vitória com build básica. Os percentuais não foram adulterados para facilitar as fases.

## Governança e publicação

Worktree `DEFENDER V1.31`, branch `codex/v1.31`, remoto `https://github.com/OtavianoBarneschi/imunodef.git`; publicação existente `main → Cloudflare Pages imunodef`, saída `jogo`. A raiz do workspace é um Git separado sem remoto e não foi usada para publicar. Foram preservadas as versões anteriores e a V1.30 integral por archive.

Diff, whitelist de 37 arquivos de runtime novos/alterados e 199 preservados são auditados por SHA canônico. Os quatro arquivos mobile126/mobile127 e a migração D1 permanecem intactos. O ZIP não inclui dependências, caches, credenciais, saves pessoais ou versões anteriores completas. A cópia literal do pacote recebido acompanha a auditoria; os PNGs de referência não entram no runtime.

Rollback disponível: commit V1.30 `ab184977e51ac88388ff3abae28aebb9234080a8`, deployment Cloudflare `2037b622-89fc-4eaa-bb86-1cbe88283595`. Não foi executado rollback. Um eventual retorno deve preservar o perfil atual e considerar os campos novos antes de restaurar o backup anterior.
