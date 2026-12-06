# IMUnoDEF V1.19 — relatório de entrega

**V1.19 implementada, testada e confirmada em produção em https://imunodef.pages.dev/.** Publicação pela integração Git existente do Cloudflare Pages, após aprovação dos testes críticos e preview. O último SHA/deployment confirmado está em `auditoria/STATUS-V119.json` no pacote de auditoria.

## Alterações implementadas

- Base V1.18 confirmada como maior versão disponível e correspondente ao commit publicado `9eb6c4e`. Criada somente a pasta V1.19. Versões anteriores preservadas; inventário e hashes em `auditoria/BASE-V119.json`.
- Removidos os seletores e toda a alternância de geometria da Oxidação. Prévia, colisão, explosões extras, resíduo e ativações automáticas usam exclusivamente o círculo original. Os campos antigos são reconhecidos somente para compatibilidade e migração.
- Ao carregar um save que usava a geometria removida, a preferência, snapshot e resíduos são normalizados para círculo, com backup dos bytes originais antes da gravação. O aviso de migração informa a restauração circular. Falha de backup/gravação preserva o original e bloqueia sobrescrita silenciosa. Importação guarda origem e perfil anterior. Nenhum outro progresso é reiniciado.
- Endless removido do cabeçalho e integrado ao mapa por um portal celular ilustrado em SVG, com estado bloqueado até a fase 3. Posição aprovada pelo usuário: 9% da largura e 12% da altura, canto superior esquerdo livre. A imagem com anotação não veio no anexo; a posição proporcional proposta foi aprovada explicitamente na conversa. Não foram alterados caminhos, pontos, arte do mapa nem desbloqueio.
- Transporte Perfurante: um sorteio de 20% por ativação válida da Febre, manual ou automática. Se funcionar, ativa Neutrófilos com propagação garantida, conforme confirmação explícita do usuário. Mantém área, duração, duração dupla e regras reais da habilidade; a propagação fora do círculo usa a duração reduzida já existente. Não altera a recarga manual nem gera recursão.
- Secreção Acelerada: Oxidação automática a cada 10 s, preferindo grupos de alvos que aceitam dano da habilidade. Usa dano, raio, extras e resíduo existentes; recarga manual independente. Busca espacial com candidatos limitados em multidões, sem sorteios extras para mirar.
- Complexo IgM: Neutrófilos a cada 10 s, mirando a ameaça mais próxima da barreira; aplica melhorias existentes e preserva a recarga manual.
- Termogênico: crítico adicional de 10%, limitado a 100%; Febre a cada 15 s fixos; penalidade de integridade reduzida para 30%. Preservada a ordem dos modificadores da V1.18: penalidade sobre base e talentos; evoluções fixas de HP adicionadas depois. Assim, as evoluções de +30 HP continuam concedendo +30 HP. Exemplos: 100 → 70 HP; base + talentos de 300 → 210 HP; com uma evolução de HP → 240 HP. Crítico de 9% → 19%.
- Automatismos de 10 s não acumulam pulsos perdidos sem alvo. Pausa e término interrompem os relógios; snapshot salva o tempo restante. As automações já adquiridas por estrelas continuam independentes; duas fontes legítimas podem coincidir, sem duplicar relógios na retomada.
- Arsenal preserva artes, preços, compra, roleta e evoluções. Os cinco seletores ficam na faixa inferior em todos os viewports. Exibe ATK, disparos/s, anticorpos, DPS direto, crítico e integridade efetivos. Chips distinguem benefícios e penalidades. Explicações curtas por hover, foco e toque; Escape fecha a dica. Rolagem interna acomoda alturas pequenas, sem cobrir a faixa dos emissores.

## Valores base conferidos

Sem talentos/evoluções; DPS direto exclui crítico, habilidades, perfuração e sentinela.

| Emissor | ATK | Disparos/s | Anticorpos | DPS direto | Integridade | Fragmentos |
|---|---:|---:|---:|---:|---:|---:|
| IgG | 10 | 2 | 1 | 20 | 100 HP | Inicial |
| Transporte Perfurante | 5 | 2 | 1 | 10 | 100 HP | 50 |
| Secreção Acelerada | 5 | 4 | 1 | 20 | 100 HP | 75 |
| Complexo IgM | 10 | 1 | 2 | 20 | 100 HP | 100 |
| Termogênico | 10 | 2 | 1 | 20 | 70 HP | 125 |

## Preservação e ranking

Novas batalhas usam regras 19. Tentativas já salvas mantêm regras e atributos da versão original, exceto a remoção explicitamente solicitada da geometria alternativa. Uma nota na pausa informa que os novos efeitos dos emissores entram na próxima batalha. RNG, HP atual, timers anteriores, recompensas, talentos, evoluções, aquisição e saldos permanecem preservados.

O crescimento de spawns/atributos, eliminações, moedas, sentinela, manual das habilidades e demais regras não foram alterados. A sentinela mantém o mesmo algoritmo e a mesma proporção sobre os atributos ofensivos efetivos do emissor.

Como os novos efeitos mudam a dificuldade, resultados novos usam `endless19-1`. O mesmo banco D1 e a mesma identidade são reutilizados, sem apagar registros. A temporada `endless18-1` fica consultável no ranking, com seus recordes e pendências locais intactos. Tickets antigos já emitidos ainda podem ser enviados na temporada original dentro da validade existente; novos tickets são da V1.19. Não há migração SQL destrutiva nem dados fictícios em produção.

## Evidências locais

- 64 testes Node aprovados: tabela completa, perfuração e anticorpos, chance e propagação do proc, automatismos, melhorias, recargas independentes, pausa/retomada, migração com backup/quota/importação, codec 19, compras/evoluções antigas, campanha/Hard/estrelas e backend SQL/temporadas. Log: `validacao/testes-v119.txt`.
- Chromium real em 1366×768, 1920×1080, 844×390 e 390×844: portal bloqueado/desbloqueado, ausência do acesso no cabeçalho, posição proporcional, nenhuma interseção com os pontos de fase, ausência de seletor de geometria, cinco emissores acessíveis na faixa inferior, valores efetivos, hover/foco/Escape, evolução e dicas por toque. `browser-v119.json` e `capturas-v119/` usam perfis sintéticos isolados.
- A primeira inspeção em landscape encontrou conteúdo interceptando os seletores. Corrigida a altura do scroll interno e a composição compacta; testes de clique real nos cinco emissores passaram em todas as resoluções.
- Suprema e resgate de 80% exercitados pela UI nas quatro resoluções também na URL pública, sem alterar saves reais. O saldo final preservou o custo de aquisição e a taxa de 20% exatamente.
- Simulação real do motor por 60 s para cada emissor, com snapshots/reload a cada 10 s: seis ativações de Oxidação da Secreção, seis de Neutrófilos do IgM e quatro de Febre do Termogênico nos instantes esperados. Cada tentativa gerou 4.681 invasores, sem descarte de vivos. Barreira invulnerável somente no harness; não é medição de FPS nem playtest humano. `stress-v119.json`.
- Preview real `cc375814.imunodef.pages.dev`, commit de código `a462168`: D1 recebeu recordes novos, retornou posições, tratou empates/duplicatas/entradas inválidas/sem conexão. Outro navegador viu o mesmo ranking. Os dois registros da temporada V1.18 no preview permaneceram idênticos antes/depois. Dados QA ficaram exclusivamente no banco de preview. `ranking-online-v119.json`.
- Produção confirmou título, versão e cabeçalho V1.19, portal sem acesso antigo, pop-up circular, backup de migração, tabela dos emissores e automatismos com recargas manuais intactas. Arquivos servidos foram comparados ao código local normalizando apenas CRLF/LF conforme .gitattributes. `production-v119.json` e `browser-online-v119.json`.
- Módulos de economia, campanha, talentos, hordas, inimigos, estrelas, assets e sprites continuam byte a byte iguais à base. A lógica ofensiva e de atualização da sentinela também foi comparada e preservada. Todas as artes anteriores permanecem intactas. `auditoria/PRESERVACAO-V119.json`.
- Compilação oficial de Pages Functions, verificação estática e testes críticos também aprovados no build remoto do Cloudflare.

## Limites e publicação

Funcionalidades do escopo implementadas e publicação confirmada. Permanecem pendentes validação em aparelhos físicos, Safari/Firefox e playtest humano prolongado de conforto/balanceamento. Toque foi exercitado por emulação real de eventos do Chromium. Não foi realizada uma nova certificação de FPS/VRAM ou soak de horas nesta versão. A proteção do ranking segue proporcional à V1.18: o servidor verifica ticket, tempo, limites, identidade e duplicidade, mas não é uma simulação autoritativa contra clientes adulterados.

Repositório: `OLD/publicacao/imunodef`, origin `https://github.com/OtavianoBarneschi/imunodef.git`. Fluxo existente: branch de preview → testes remotos → promoção de main → integração Git do Cloudflare Pages → verificação online. Commit de código `a462168`, push confirmado em main e deployment de produção `ce0f7d28-5db0-4bcb-865a-015e2b2788ff` com status success. Revisão final de documentação/testes segue no histórico Git; estado final de SHA, push, árvore limpa e deployment em auditoria/STATUS-V119.json. Nenhum deploy manual paralelo foi executado. Os GETs de produção confirmaram temporadas V1.19 e V1.18; ambas sem registros de QA.
