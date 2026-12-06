# IMUnoDEF V1.18 — auditoria de entrega

**V1.18 implementada e confirmada em produção em https://imunodef.pages.dev/.** Autenticação renovada pela CLI oficial, bancos D1 reais criados e migrados, preview testado e main promovida pelo fluxo Git existente. O estado final de SHA/deployment está em auditoria/STATUS-V118.json no pacote de auditoria.

## Implementação

- Base selecionada numericamente: V1.17. ZIP parcial comparado: 337 arquivos coincidentes, nenhuma divergência nos arquivos presentes no ZIP. As versões V1.0–V1.17 foram preservadas. O relatório da pesquisa é referência de design, não fonte dos números atuais.
- Evoluções I–V: custos confirmados no motor 50/150/450/1350/5000; Nutrientes/Imunidades/Nutrientes/Imunidades/Imunidades. Sorteio uniforme criptográfico com rejeição de viés; repetições cumulativas por emissor. O resultado é gravado na transação antes da revelação. Nenhum nível de talento é comprado ou alterado. Web Locks e verificação de save desatualizado impedem transações concorrentes por abas suportadas; se não houver Web Locks a compra é recusada.
- Resgate devolve exatamente 80% do investimento ativo e conserva os 20% de taxa em `history.v118.refunds`; aquisição do emissor permanece paga. Backup obrigatório antes do resgate, validação exata com BigInt, rollback de gravação e proteção contra repetição. Especializações legadas continuam funcionando; conversão explícita informa remoção, devolução e taxa.
- Nova roleta com artes oficiais, 1,5 s, resultado persistente, feedback de áudio existente e redução de movimento. Suprema recebe acabamento dourado.
- Endless novo limitado a 89/s a partir da etapa 10; HP/ataque/velocidade crescem desde a 11. A implementação antiga e seu codec permanecem para retomar tentativas legadas, fora da temporada nova. Nenhuma tentativa antiga é encerrada automaticamente.
- Desaparecimento investigado: a amostragem de sprites acima de 600 entidades em `sprites.js` ocultava inimigos vivos. Removida. Cada criatura viva permanece na composição. Cache de composição dos inimigos imóveis na barreira preserva todos; entradas são compostas imediatamente, mortes/dano/saídas invalidam o cache; apenas respiração ociosa atualiza a 8 Hz. Simulação não perde entidades nem altera colisões ou eliminações. Novo codec compacto mantém números exatos e separa regras 16/18.
- Resultado Endless com tempo → eliminações → recorde, barreira danificada, artes oficiais, nutrientes, Fragmentos, nova tentativa, ranking e compartilhamento. Cartão PNG e texto; Web Share quando disponível, alternativa por cópia e download. Nome só entra no cartão com opção marcada. Posição só entra após confirmação do servidor e quando corresponde à pontuação da tentativa.
- Plasmócito Sentinela desenhado em Canvas, unidade fixa desbloqueada após eliminar o primeiro chefe (fase 5). Anticorpos distintos, um alvo por vez, prioridade ao menor x; disparos sem perfuração/repulsão. DPS esperado limitado a 20% da arma principal contra alvo comum comparável; mortes antecipadas/deslocamento podem reduzir sua contribuição real.
- Oxidação Disco/Faixa: preferência persistente e congelada no snapshot da tentativa; padrão Disco para saves anteriores. Faixa horizontal de comprimento 4r e largura πr/4, área πr². Extras, área, dano, recarga e resíduo seguem a geometria selecionada. Prévia visual e colisão usam a mesma função.

## Números efetivos das evoluções

Percentuais de Dano/Velocidade somam bônus nominais sobre a base do talento; a revelação mostra a diferença efetiva sobre o estado anterior, portanto uma segunda evolução de Dano não promete 15% sobre um valor já aumentado. Anticorpos/perfuração atravessam faixas probabilísticas e respeitam multiplicadores dos emissores; o texto mostra a diferença efetiva, inclusive o mínimo do Transporte Perfurante. Crítico satura em 100%; recarga da Barreira satura em 1 s. Propagação soma três níveis virtuais, passando de propagação para duração dupla e saturando ambas em 100%. Melhorias sem benefício restante nesses limites são excluídas. Valores próximos ao limite exibem a diferença concedida, não uma promessa nominal maior.

## Curva Endless

Cada etapa equivale a um segundo, como na base. Para t = max(0, etapa − 10): HP × min(1.000.000, 1 + 0,08t + 0,0008t²); ataque × min(10.000, 1 + 0,06t); velocidade × 2(1 + 0,75t/(t+90)). O ×2 inicial do Endless é preservado; a velocidade total se aproxima de ×3,5. Tetos evitam overflow; não representam promessa de tempo infinito ou FPS constante com população ilimitada. Tabela em `validacao/simulation-v118.json`.

## Ranking e infraestrutura

Pages Functions `/api/endless/{identity,start,submit,ranking,name}` com D1 real separado para produção e preview. `wrangler.jsonc` configura os bindings, `migrations/0001.sql` cria as tabelas e índices. A sessão oficial foi renovada automaticamente por `wrangler whoami`, depois de um 401 inicial. Ambos os bancos foram criados e migrados remotamente. Fluxo executado: push de branch de preview → testes remotos → fast-forward de main → integração Git nativa → verificação da URL pública.

Uma identidade por armazenamento do navegador com token aleatório; banco guarda apenas hash do token. Ranking usa eliminações decrescentes, timestamp de conquista crescente e ID estável para empate; tempo não desempata. Um melhor resultado por identidade/temporada. Tickets emitidos no início, expiração em sete dias, submissão única e idempotente, limite de quantidade possível de inimigos e comparação com relógio do servidor. Nomes Unicode de 2–20 caracteres, escape de HTML, SQL preparado, filtro básico de termos ofensivos e limitação persistente por IP/hora. Nome editável sem exigir novo recorde.

Limites: browser adulterado pode fabricar resultados plausíveis, automatizar identidade e mentir sobre dano/talentos. Relógio/ticket não são replay autoritativo. Filtro de nomes é básico e exige moderação futura. Apagar armazenamento cria outra identidade; não há recuperação entre dispositivos nem cadastro. Competição é compartilhada globalmente, identidade não é uma conta sincronizada. Mudança relevante de dificuldade deve criar outro `BALANCE` e preservar linhas antigas como arquivo; V1.18 inaugura `endless18-1`, regras antigas não entram nela.

## Evidências locais

- 48 testes Node aprovados: evoluções, economia, legado V1.9–V1.17, campanha/Hard, habilidades, estrelas, backend com SQL SQLite real e handler Pages, empates, duplicatas, adulteração, nomes, origem, limites e falha sem D1. `validacao/testes-v118.txt`.
- Simulação de 1.000.000 etapas e 20 combinações de emissores/talentos confirma tetos e razão teórica 20% da sentinela. Não substitui balanceamento humano.
- Chromium real nos viewports 1366×768, 1920×1080, 844×390, 390×844: compras/reload/resgate, preparação, Faixa persistente, resultado e erros de envio/ranking; capturas e relatório `browser-v118.json`. Fixtures sintéticas em perfis isolados. Não representam partidas humanas.
- Estresse Chromium de 15 s reais por carga inicial sintética de 10/60/120 s, barreira invulnerável somente no harness. Medição final aproximada: 1.562 vivos/132 FPS/10 MB heap; 6.014 vivos/96 FPS/32 MB; 11.351 vivos/41 FPS/46 MB. Todos os vivos na composição; saves de 70/144/238 KB retomaram com sucesso. Memória JS não inclui toda VRAM; FPS headless depende deste computador. A primeira medição sem composição cacheada caiu para aproximadamente 13 FPS na maior carga. Não foi certificado um soak de horas nem desempenho físico em celulares.
- `npm run check` e compilação oficial de Pages Functions aprovados. Não há alteração em artes oficiais existentes.

## Riscos e pendências de QA

Concluídos os testes de submissão/ranking no D1 remoto de preview, segundo navegador, erros de conexão, ajustes landscape e download do cartão. A chamada Web Share foi verificada por stub de QA; a folha nativa do sistema não foi automatizada. Produção confirmou Defender.VERSION = V1.18, título V1.18, pop-up do mapa, sentinela, Faixa e ranking HTTP 200 na temporada endless18-1. Nenhum recorde de QA foi enviado para produção. Falta playtest humano prolongado para satisfação das evoluções e curva de dificuldade, validação de dispositivos físicos e navegadores fora do Chromium. Populações extremas ainda podem reduzir FPS; não há descarte de inimigos para mascarar a carga.

## Publicação e entrega

Repositório confirmado: origin https://github.com/OtavianoBarneschi/imunodef.git. Branch de implementação codex/v1.18; promoção fast-forward para main, push sem force. Deployment de código a4f4a00: e68214b6-fead-469e-a63a-47ec496b6405, produção, status success. Revisão final de documentação, proteção do formato do save e acabamento de troféus segue no histórico Git; o último SHA e deployment confirmado acompanham auditoria/STATUS-V118.json. Nenhum deploy manual em paralelo ao Git. V1.17 não foi declarada publicada isoladamente; seu visual foi incorporado nesta entrega.

A conferência online compara arquivos de código normalizando apenas CRLF/LF, como .gitattributes. Ilustrações aprovadas continuam byte a byte preservadas. Evidências: production-v118.json, deployments-v118.json e capturas-producao-v118.

Teste prolongado adicional: 600 s simulados em 12.000 passos reais do motor, 424,7 s de execução neste computador, sem renderização. Barreira invulnerável e disparo desligado somente no harness; 52.741 vivos preservados. Dez checkpoints de save/validação/retomada aprovados; último save compacto ~1,72 MB. Heap JS variou com coleta de lixo, chegando a ~229 MB em um checkpoint; isso não prova ausência de vazamento em sessões de horas.

Mouse, toque e teclado: evolução por tap, resgate via foco/Enter, Faixa por toque no campo e pausa por toque aprovados no Chromium. Redução de movimento, Suprema e resgate integral pela UI aprovados nos quatro viewports. Acesso por rolagem interna do Arsenal foi exercitado quando necessário. A folha nativa de compartilhamento do sistema não foi certificada; o contrato da API foi testado por stub e a alternativa PNG/cópia foi exercitada.

Documentação primária de infraestrutura: https://developers.cloudflare.com/pages/functions/bindings/ e https://developers.cloudflare.com/pages/functions/wrangler-configuration/. Limites de integridade do cliente, dispositivos físicos, VRAM e balanceamento humano permanecem explicitados acima. O ZIP contém código, funções, migrations, testes, fixtures sintéticas e evidências desta entrega; exclui caches, dependências, credenciais, saves pessoais e versões anteriores completas.
