# Validação V1.16

Executado nesta sessão em Windows/Node 22+ e Chromium real. Perfis exclusivamente sintéticos, armazenamento isolado. Mobile simulado por viewport.

- Base V1.15: 34 testes aprovados antes da alteração.
- V1.16: 49 testes Node aprovados, incluindo estatística de 100000 mortes reais (9987 drops; 9,987%), idempotência, RNG/snapshot, compras, saldos, cinco bônus distintos, custos, troca, perfuração máxima 41, área, Febre, três modos e inimigos invocados.
- Regressões adaptadas às mudanças autorizadas: combate Normal/Hard, estrelas, prêmios únicos, talentos, habilidades, cooldowns, automações, regenerações, resgates e migrações V1.9/V1.11/V1.12/V1.14/V1.15. Pagamentos históricos preservados; migração/import/reload e falha de armazenamento exercitados.
- Integridade SHA-256 dos 66 assets aprovados preservada; novo ícone SVG explicitamente permitido. Sem bibliotecas externas de runtime.
- Chromium 1366×768, 844×390 e 390×844: compra, seleção sem cobrança, cinco evoluções distintas, Suprema, compra/troca/reequipar, ledger; mapa/pop-up em desktop e paisagem; zero erros de console/página/HTTP no relatório aprovado.
- Endless: liberação após fase 3, início, spawns por tempo, pausa por blur, tempo parado, reload, retomada, derrota e campanha preservada.
- Node VM: 120 s simulados; 106217 entidades geradas e vivas, sem cap. Teste artificial invulnerável, sem tiros/mortes, para acumulação. Relatório original `stress-v116.json` mede o custo de snapshot completo anterior ao codec; mantido como evidência da limitação encontrada, não confundido com a versão compactada.
- Chromium, cargas progressivas: aproximadamente 143/141/83/34 FPS para cargas iniciais de 2582/17387/46997/106217 entidades. Spawns posteriores também exatos. Saves compactados de ~165 kB/~420 kB/~1,0 MB/~2,2 MB, gravação e restauração verificadas em cada carga. Números completos em `stress-browser-v116.json`.

Limitações: picos no maior estresse, gravação de ~260,5 ms, sem promessa de 60 FPS; não é partida humana completa de 120 s nem teste em celular físico. Snapshot anterior de 35 MB e lentidão do Node VM motivaram as otimizações. Overflow numérico extremo pausa explicitamente; armazenamento indisponível preserva o último checkpoint e permite exportar a memória. Balanceamento de progressão econômica não foi aprovado por playtest humano prolongado.

Publicação só é confirmada pelo relatório final com SHA, status oficial e browser online; resultados locais não substituem essa etapa.
