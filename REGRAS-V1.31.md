# IMUnoDEF V1.31 — regras e compatibilidade

Base: origin/main ab18497 (V1.30). Destino único: DEFENDER V1.31, branch codex/v1.31. Versões anteriores preservadas; cópia integral da V1.30 em output/baseline-v130 e ZIP original de git archive. A raiz do workspace é outro Git sem remoto; este diretório é um worktree do repositório publicável existente.

## Campanha e atributos aprovados

Novas batalhas: rulesVersion 31, waveVersion 6. Os geradores 1–5 e as fórmulas antigas continuam disponíveis por versão; partidas interrompidas conservam suas regras, composição, equipamentos e RNG. Horários e posições vêm da V1.30; apenas a composição dos comuns é substituída. Maior resto, desempate na ordem abaixo; intercalação por maior déficit. Boss adicional nas fases 5/10/16/22, fora das quotas. Sem mudanças de preços, economia, talentos ou número de inimigos.

| Fase | Comuns | imp | hound | brute | caster | bacillus | refractory | cyst | anchor |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 26 | 95 | 0 | 0 | 0 | 5 | 0 | 0 | 0 |
| 2 | 42 | 50 | 40 | 0 | 0 | 10 | 0 | 0 | 0 |
| 3 | 65 | 20 | 35 | 20 | 0 | 25 | 0 | 0 | 0 |
| 4 | 95 | 0 | 50 | 25 | 5 | 20 | 0 | 0 | 0 |
| 5 | 140 | 20 | 30 | 20 | 10 | 20 | 0 | 0 | 0 |
| 6 | 190 | 0 | 85 | 0 | 15 | 0 | 0 | 0 | 0 |
| 7 | 250 | 20 | 35 | 0 | 20 | 0 | 25 | 0 | 0 |
| 8 | 325 | 0 | 0 | 0 | 0 | 100 | 0 | 0 | 0 |
| 9 | 420 | 0 | 30 | 0 | 20 | 0 | 50 | 0 | 0 |
| 10 | 540 | 0 | 25 | 10 | 10 | 30 | 25 | 0 | 0 |
| 11 | 680 | 0 | 0 | 20 | 20 | 20 | 20 | 20 | 0 |
| 12 | 850 | 0 | 10 | 25 | 15 | 0 | 20 | 30 | 0 |
| 13 | 1050 | 0 | 20 | 0 | 25 | 0 | 35 | 20 | 0 |
| 14 | 1300 | 0 | 0 | 35 | 30 | 0 | 35 | 0 | 0 |
| 15 | 1600 | 10 | 15 | 15 | 15 | 0 | 20 | 25 | 0 |
| 16 | 1950 | 0 | 0 | 0 | 0 | 25 | 25 | 25 | 25 |
| 17 | 2350 | 0 | 0 | 0 | 0 | 75 | 25 | 0 | 0 |
| 18 | 2800 | 0 | 15 | 10 | 15 | 15 | 15 | 15 | 15 |
| 19 | 3300 | 0 | 0 | 25 | 30 | 0 | 15 | 15 | 15 |
| 20 | 3900 | 0 | 0 | 0 | 0 | 0 | 33 | 33 | 34 |
| 21 | 4600 | 0 | 0 | 0 | 40 | 0 | 0 | 60 | 0 |
| 22 | 5400 | 10 | 15 | 15 | 15 | 0 | 15 | 15 | 15 |

Percentuais excluem chefes e reforços.

| Tipo / chefe | HP | Dano | Velocidade |
|---|---:|---:|---:|
| Bacilo invasor (imp) | 35 | 7 | 40 |
| Vírus (hound) | 75 | 9 | 55 |
| Bactéria (brute) | 225 | 20 | 35 |
| Fungo (caster) | 75 | 11 | 34 |
| Bacilo veloz (bacillus) | 35 | 3 | 150 |
| Patógeno Refratário (refractory) | 115 | 10 | 50 |
| Cisto microbiano blindado (cyst) | 150 | 11 | 45 |
| Bacilo Âncora (anchor) | 300 | 5 | 40 |
| Biofilme-Mãe (5) | 2500 | 30 | 40 |
| Colosso Fúngico (10) | 5000 | 30 | 45 |
| Célula-Fábrica (16) | 8000 | 19 | 40 |
| Colônia Alfa (22) | 15000 | 40 | 55 |

Infecção Severa: HP ×5, dano ×10, velocidade ×2, uma vez. Outros atributos e a redução existente de 30% no projétil caster permanecem. Chefes possuem bossStage independente da fase do perfil, inclusive renderização, cache, nome, atributos, projéteis e invocação.

## Endless e ranking

Uma espécie de cada por ciclo de oito comuns, alternando a ordem a cada ciclo; taxa e curva V1.18/V1.19 preservadas (89/s após o décimo segundo). Agenda infinita virtual por índice, sem pré-alocar futuro. Inserções de chefes independentes aos 10/30/50/70 segundos ativos: fases 5/10/16/22. O cursor inclui chefes; commonIndex mantém o índice independente dos comuns. Invocações têm summonIndex próprio, não entram na distribuição. Mortes e recompensas ordinárias usam os ledgers anteriores; nenhuma recompensa de campanha no Endless. Taxas e HUD contam comuns/s, pontuação inclui abates agendados e exclui reforços como antes.

Temporada endless31-1. endless18-1 e endless19-1 continuam consultáveis, sem exclusão ou migração de recordes. Tickets antigos ainda podem ser submetidos em sua temporada; novas tentativas usam apenas a atual. Backend valida o limite de comuns mais quatro chefes só na nova temporada. Não requer alteração de tabelas D1.

## Congelamento

Um método para todas as fontes. Em regras 31: quatro aplicações válidas por entidade; reaplicação conta, ticks não. A quarta dura normalmente, a quinta é recusada. Cisto permanece imune, chefes recebem metade da duração. freezeApplications e feverRemaining são persistidos sem arredondamento. Saves legados continuam com suas regras; não são inventadas contagens históricas. Mensagens por tipo limitadas a uma a cada 3 s, VFX por ID a cada 0,1 s, sem limitar efeitos mecânicos.

## Armas

- IgG: 10 dano, 2/s, 1 anticorpo; cadência dupla nos intervalos [15,17), [30,32), etc.
- Transporte: 6 dano, 2/s, 1 anticorpo; total por disparo dobrado em [10,13), [20,23), etc. Primeiro resolve extras probabilísticos e evolução, depois multiplica o inteiro por dois, sem arredondamento adicional. Efeitos antigos de perfuração dupla/Neutrófilos por Febre desativados em regras 31. Bônus fixo legado de +15 dano preservado, sem multiplicar pela troca de penalidade.
- Secreção: 5 dano, 4/s; 5% por morte atribuída aos anticorpos da arma, explosão de 25. Sem Oxidação automática antiga.
- IgM: 10 dano, 1,2/s, dois anticorpos, mais dois emissores reais; sem Neutrófilos automáticos antigos.
- Termogênico: 10 dano, 2/s; +0,10 chance crítica, cap 1. Uma das três habilidades sorteada a cada 10 s; alvo necessário ausente descarta a ativação, não acumula pulsos. Recarga manual independente. Integridade final, inclusive bônus fixos de evolução, ×0,60.

Timers usam tempo ativo; pausar/ocultar não acumula tempo. As janelas periódicas derivam do relógio salvo, sem segundo timer que possa duplicar. Auxiliares persistem posição, ID e recarga.

## Adaptações

As dez antigas permanecem, compras e custos históricos preservados. Oito novas, cada uma custa uma estrela, compra única: Reação em Cadeia (10%, 20 dano), Ricochete (15%), Choque (+20 px em crítico), Emergência (2 s a cada 60 s), Febre Persistente (5/s por 3 s), Congelamento Profundo (+25% anticorpos só enquanto congelado), Oxidação Contagiosa (20% em morte por Oxidação), Defesa Reativa (a cada 10% HP perdido). Dano e causas distintos; uma entidade só morre e recompensa uma vez.

## Hipóteses técnicas para avaliação humana

Estes parâmetros NÃO são decisões de balanceamento aprovadas pelo usuário. Estão isolados em PARAMS131 e derivados de padrões existentes:

- Raio das explosões: 50 px (raio-base da Oxidação). Explosão contagiosa: 25 dano (dano-base da Oxidação), pois o backlog não definiu o dano.
- Ricochete: um único salto, alcance 50 px, mesmo dano-base do acerto, sem nova rolagem crítica ou de repulsão. O bônus de alvo congelado é calculado separadamente em cada alvo.
- Explosões derivadas não geram novos procs; procs distintos da morte original são independentes. Evita recursão ilimitada e dupla recompensa.
- Febre Persistente renova até 3 s, sem empilhar DPS. Cisto mantém imunidade e Refratário mantém imunidade a dano de habilidade. Sentinela preservada.
- Defesa Reativa usa perda cumulativa efetiva, exclui dano bloqueado, considera integridade inicial como denominador. Cada limiar de 10% cruzado gera mais 10 px no mesmo evento, alcance 125 px diante da barreira. Cura não apaga o acumulador. Resistências antigas à repulsão mantidas.
- Auxiliares IgM em (136,240)/(136,460), sem HP próprio ou nova hitbox: emissores de apoio. Cada um usa dano, cadência e perfuração calculados da arma, um anticorpo por disparo e alcance derivado de velocidade × vida de projétil (1120×2). DPS direto básico: manual 24 + auxiliares 24 = 48, antes de críticos. Posições são hipótese de apresentação.

## Artes e persistência

artes131.json replica o manifesto corrigido. Vinte WebPs com hashes intactos: 8 ícones, 2 auxiliares, 10 VFX estáticos. Referências visuais e PNGs master ficam no pacote de auditoria, fora do runtime. Os VFX do Bloco 2 não são cards de adaptação. Cache único por ID e preload apenas dos efeitos possuídos/arma equipada e dos chefes necessários; fallback existente mantido. Canvas mobile e hitboxes preservados. VFX transitórios não precisam ser persistidos; estados mecânicos são.

Schema 6, release de dados 1.16 e chave imunodef-v1.8 preservados. Sem migração destrutiva. Codec imunodef-endless31 independente dos codecs 16/18/19: reconstrói atributos por origem, identidade e geração e mantém todos os doubles e contadores dinâmicos. Validadores novos exigem conservação de população, IDs, atributos, mortes, recursos e timers; validadores legados permanecem.

## Interpretação da documentação recebida

O pedido atual autoriza implementar os backlogs; o rótulo histórico “não implementado” nos documentos de proposta descreve sua origem. AGENTS-CONTEXTO e DIRECAO-TEMATICA são referências, não substituem o AGENTS.md efetivo nem autorizam mecânicas antigas fora deste escopo. PROMPT-BASE-ANTERIOR foi lido como histórico. Todas as fontes, 20 PNGs, 20 WebPs, catálogo, referências e validador estão preservados em referencias/pacote-v131 e no ZIP de auditoria; só os WebPs necessários entram no jogo.

## Otimização mobile validada nesta entrega

Em hordas acima de 700 entidades, backing DPR 1, sprites cacheados com as margens totalmente transparentes recortadas uma vez (sem alterar nenhum pixel pintado ou pivô), camada de criaturas paradas recomposta em fatias de 5 ms entre frames. Novas chegadas são desenhadas imediatamente; chefes e criaturas em movimento continuam atualizados por frame. A recomposição visual de unidades paradas pode ficar alguns frames atrás do estado mecânico, inclusive flashes/vida/animação; física, dano e população são atualizados integralmente. Feedback flutuante limita-se a oito textos no mobile sob carga, priorizando imunidade; alertas de armazenamento e HUD permanecem. Nenhuma imagem fonte foi alterada e nenhuma criatura foi removida, amostrada ou agregada na simulação.

Mortes por Resíduo Oxidante conservam a origem Oxidação; mortes pelo DoT Febril conservam a elegibilidade para Termorregeneração.

Chefes do Endless usam a geração do segundo ativo em que nascem (`floor(marco)+1`), a mesma dos comuns imediatamente após o marco. Projéteis à distância preservam o gradiente e traço anteriores, cacheados uma vez por tipo.

Camadas de cache usam a resolução efetiva do canvas, com a projeção lógica preservada. Sob alta densidade, a composição cosmética dos inimigos pode ser reutilizada entre frames; novas chegadas são incorporadas imediatamente, chefes são desenhados a cada frame e mira/HUD permanecem independentes. Glifos de feedback e aparência dos projéteis são cacheados, com tamanho de cache limitado. Não se descartam entidades nem tempo de simulação.

A primeira gravação pela V1.31 preserva os bytes anteriores em `imunodef-v1.8-before-v1.31`, uma única vez. Se esse backup falhar, a escrita é recusada. A V1.31 lê os formatos antigos; isso não promete que software antigo entenda novas adaptações ou batalhas de regras 31. O backup permite restaurar o estado anterior, e importações continuam preservando o estado substituído.

A resolução adaptativa também reage ao tempo de frame observado; em renderizadores lentos pode usar backing DPR 0,75 ou 0,5, mantendo HUD/controles e coordenadas da simulação. Os dois fatores mobile existentes de escala dos sprites são compostos numa única transformação equivalente (conferência de pixels em navegador). O painel do IgM distingue DPS manual do acréscimo dos auxiliares.
