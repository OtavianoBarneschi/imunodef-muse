# IMUnoDEF V1.62-muse (paralelo — Muse, não é produção)

Lote da lista de tarefas aprovada em 06/12/2026, sem rebalancear a Fase 1.

- Skills com microficha ícone + 1 linha (Oxidação: "Dano em 1 alvo"; Neutrófilos: "Rede que prende"; Febre: "Dano em todos"), detalhe só sob demanda.
- Desbloqueio progressivo: só Oxidação na Fase 1, Neutrófilos na Fase 2, Febre na Fase 3; botões bloqueados mostram cadeado + "Fase 2/3"; aviso de desbloqueio no popup da fase.
- Febre com efeito de campo inteiro mais forte e mais longo; rede dos Neutrófilos com anel e gelo mais visíveis (inimigo preso não se move nem ataca).
- "Resgatar" virou "Reembolsar" em talentos, evoluções e adaptações; tooltips de 1 linha para Recuperação Imunológica (×2 por 3 min, após 3 derrotas), Pulso da barreira, Imunidades (0–3) e contador de invasores; "Melhor anterior" agora mostra ★; texto do "Como jogar" corrigido.
- Idiomas PT/EN começados: seletor persistente em Configurações, strings das skills e dos textos tocados neste lote.

# V1.40 — Ranking global do Endless

## V1.47

- Molduras, estados de interação e iconografia da árvore de talentos aplicados à campanha, ao Arsenal, às Adaptações, aos menus e ao HUD.
- Seis famílias de talentos e seus aprimoramentos acessíveis sem rolagem na árvore móvel. Cabeçalho de uma linha no modo paisagem a partir de 540 px.
- Popup de fase com ação “Infecção Severa”, sem o texto sobre o prêmio da primeira vitória.
- Removidas as opções de importação e exportação manual de progresso. O salvamento automático e o backup de recuperação continuam disponíveis.

## V1.46

- **A primeira brecha** estreia em produção, com pulo imediato e replay em **Como jogar**.

## V1.45 Preview

- Abertura de 9,6 segundos na primeira partida, com pulo imediato e replay em **Como jogar**.
- Quatro versões animadas para comparação em `aberturas.html`.

## V1.44

- Ícone de Nutrientes ao lado de 2×, 3× e 5×, sem fundo sólido nas abas do mapa.
- Disparos alinhados ao bocal e movimento dos auxiliares IgM e da Sentinela ao mirar e disparar.

## V1.43

- Botão com brilho térmico, aviso e identificação da Infecção Severa no HUD.
- Tecido em movimento nas bordas da batalha, inclusive nas laterais à meia altura.
- Multiplicadores regionais no mapa e guia de três instruções ilustradas.
- Novo arranjo das oito trilhas originais, com motivos próprios e percussão suave.

## V1.42

- Apresentação da V1.41 incorporada à versão final, com ranking global disponível.
- Oito trilhas originais e volumes independentes de música e efeitos.
- Aviso com fase, região e modo. Vitória com fanfarra, um toque por estrela e sinais para desbloqueios.

## V1.41 Preview

- Tecido em camadas, feedback de tiro, hierarquia de efeitos, barra de vida de chefes e HUD compacto.
- Guia ilustrado em três cenas, rota de campanha, progressão visual, comparativo de emissores e resumo de resultados.
- Preview na branch teste, com persistência local de Endless e bloqueio do endpoint de ranking.

- Envio automático da tentativa ao encerrar o Endless, com reenvio após falha temporária para tentativas iniciadas online.
- Posição da partida no resultado, com a posição do recorde pessoal quando for diferente.
- Ranking único com o melhor registro de cada jogador, incluindo os recordes históricos. Resultado com fundo próprio, sem exibir a partida anterior por trás.

# V1.39 — UX de Talentos e chegada dos chefes

- Remove a faixa de três resgates e reúne suas ações existentes em menu compacto no HUD, com confirmação e saldos preservados.
- Recupera 58 px de área vertical em mobile paisagem 844×390, sem aumentar o cabeçalho; permite Talentos e resgates em retrato.
- Chefes das fases 5, 10, 16 e 22 entram em 50% da agenda comum (20 s, 22,5 s, 25 s e 25 s). Inimigos comuns continuam chegando.
- Agenda 10 somente em novas batalhas. Checkpoints de agendas anteriores preservados, sem alteração das regras 37, combate, economia, recompensas, quantidades ou condições de vitória.

# V1.38 — Ritmo das hordas (2026-11-10)

- Último inimigo comum das 22 fases passa a entrar nos tempos definidos para V1.38; composição, quantidades, atributos, economia e chefes da V1.37 preservados.
- Nova versão de agenda para batalhas novas; checkpoints V1.37 continuam na agenda anterior. Presets A/B/C não foram alterados.
- Testes do motor, saves, navegador e pressão de entradas. Riscos das fases finais e intervalos antes dos chefes documentados em RELATORIO-V1.38.md.

# V1.37 — Produção (2026-11-10)

- Três presets isolados: V1.36 original, candidata auditada e experimental V1.37; parâmetros por fase em uma única estrutura.
- Curva experimental de 22 fases com composição determinística, intervalos configuráveis, Nutrientes por comum e ATK 25 do chefe 10 somente no preset C.
- Painel de edição separado, restrito à cópia local de playtest.
- Registro anônimo local de tentativas com exportação JSON/CSV na cópia de playtest; ausente do site público.
- Save experimental separado e cópia inicial do save anterior; checkpoints antigos preservam regras e ondas de origem.
- Testes de regras e navegador; curva C aprovada pelo usuário após playtest e autorizada para produção.

# V1.36

O logo oficial aparece sobre o fundo de cada tela. Removido o retângulo escuro aplicado pelo CSS atrás do PNG transparente.

# V1.35

O Cisto microbiano blindado recebe dano direto da Febre e dano contínuo da Febre Persistente. A regra vale na campanha, no Endless e em batalhas retomadas. Oxidação, congelamento e ausência de repulsão pela Febre seguem preservados.

# V1.34

Cisto microbiano blindado na campanha. No Normal, dano 11 → 5 e velocidade 45 → 30 px/s. Na Infecção Severa, dano 110 → 50 e velocidade 90 → 60 px/s. Os valores entram nas novas tentativas. Checkpoints anteriores conservam os atributos de origem.

# V1.33

- Infecção Severa com Estrela Vermelha oficial, informação da primeira vitória e aura vermelha discreta no botão Iniciar.
- Um Antígeno por inimigo abatido na Severa, inclusive chefes e invocados. Drop Normal preservado.
- Contagem animada de Nutrientes e Antígenos nos resultados, com opção de pular e apresentação imediata em movimento reduzido.
- Resgates independentes de Nutrientes, Imunidades e Adaptações na árvore, com ícones oficiais e confirmação existente.
- Recuperação Imunológica após três derrotas seguidas. Nutrientes ×2 por 180 segundos reais, com indicador no topo e expiração persistida.
- Atualizados totais, percentuais e HPs explícitos Normal/Severa do JSON nas 22 fases, com entradas originais dos quatro chefes.
- Biofilme-Mãe na campanha se divide em 15 Bacilos Invasores, que rendem zero Nutrientes e precisam ser eliminados para concluir a fase.
- Potência da Febre dobra o ganho de cada um dos cinco primeiros níveis. Níveis já comprados recebem o ganho novo automaticamente.

Detalhes em RELATORIO-V1.33.md e BALANCEAMENTO-V1.33.md.

# V1.32

Publicação autorizada expressamente em 06/11/2026 apesar do gate de performance WebKit reprovado (p95 117 ms entre 50–75 s, limite 100 ms). Testes e limitações mantidos no relatório.

Recuperação de orientação por viewport de layout e eventos de retorno, sem alteração de saves. Componente compartilhado de quatro recursos nos menus e Nutrientes/Antígenos na batalha. Botões com materiais e variantes reutilizáveis, configurações e resultados revisados. Auditoria das 22 fases, comuns, variantes, quatro chefes e Endless em Markdown, CSV e XLSX. Nenhuma alteração de balanceamento. Testes e limitações em RELATORIO-V1.32.md.

# V1.31

Composição e atributos aprovados, quatro chefes no Endless e nova temporada; quatro aplicações de congelamento; cinco armas revisadas; oito adaptações adicionais, sem remover as dez existentes; vinte WebPs do pacote corrigido. Saves e regras antigas preservados. Detalhes e hipóteses em REGRAS-V1.31.md; resultados reais em RELATORIO-V1.31.md.

# V1.30

Correção de rolagem/compra de todas as Adaptações no mobile; toque/arraste Gelo/Fogo; lembrete compatível com saves; projéteis caster −30%; teste de meia duração de congelamento existente; tabela de composição nas 22 fases com gerador 5; feedback audiovisual de chefes. Sem aumento de quantidade. Bacilo invasor na composição; Bacilo veloz preservado como especial. Talentos de Nutrientes exibem somente o nível atual.

# V1.29

# IMUnoDEF V1.29

Base V1.28 preservada. Implementadas as oito melhorias solicitadas: iconografia dos recursos nas abas, logo original enviado, nomes padronizados, arte do Plasmócito Sentinela, Bacilo, pausa redesenhada, congelamento dos chefes reduzido à metade e Cisto microbiano blindado.

## Combate e progressão

| Inimigo | HP base | ATK base | Velocidade base | Introdução |
|---|---:|---:|---:|---|
| Bacilo | 39 | 3 | 112 | Fase 4 |
| Cisto microbiano blindado | 109 | 11 | 27 | Fase 11 |

Referência: seis inimigos comuns anteriores, excluindo chefes e ambos os novos. Cisto usa a média aritmética de HP/ATK, conforme confirmação do usuário, com arredondamento para cima. Bacilo usa mínimo HP, metade do mínimo ATK e dobro da maior velocidade, arredondados para baixo. Multiplicadores da dificuldade continuam aplicáveis.

Novos invasores substituem comuns nas ondas; quantidades, horários e chefes são preservados. Fases de introdução escolhidas para distribuição gradual. Campanha nova usa waveVersion 4. Batalhas salvas mantêm suas ondas anteriores; Endless mantém sua composição. Save schema 6, chave imunodef-v1.8 e identificadores internos de moedas preservados.

Cisto é imune a dano, congelamento e empurrão das três habilidades, inclusive efeitos derivados. Anticorpos, barreira e Sentinela continuam eficazes. Todos os chefes recebem metade do tempo de congelamento, dentro e fora da área de propagação.

Plasmócito Sentinela: primeira vitória contra o chefe da fase 5 concede a recompensa permanente. Aparece automaticamente nas batalhas seguintes; não exige compra ou equipamento. Seu DPS equivale a 20% do DPS calculado dos anticorpos. Ajuda do jogo explica o desbloqueio.

## Interface e artes

Talentos recebe ícones de Nutrientes e Imunidade; Arsenal, Antígenos; Adaptações, o ícone vermelho. Arsenal diferencia categoria do bônus e preço em Antígenos. Nomes de recursos, recompensas, reembolsos, dificuldade e contadores finais padronizados. Pausa usa painel ilustrado em tons de verde e dourado, hierarquia e controles adequados ao jogo.

Quatro PNGs fornecidos incorporados sem alterar os bytes. Hashes em artes129.json. Alterações de runtime e preservação auditadas por alteracoes129.json e preservacao129.json; release.json usa hashes canônicos de texto para compatibilidade CRLF/LF.


---

# V1.28 — progressão, UX e qualidade de vida

Curvas de estrelas com retornos decrescentes; Propagação 20 em duas chances de 10%; Repulsão +2 px. Hover/focus/active das fases estáveis; aviso de Hard por tooltip; removida mensagem da sentinela; Hard padrão ao abrir fase com três estrelas; áudio novo ligado respeitando preferência; placas de região mobile compactas com toque 44 px. Sem alteração de custos, artes ou recursos. Ver RELATORIO-V1.28.md para fórmulas, migração legada e evidências.

# V1.27
Resultados mobile sem scroll inicial; detalhes separados; avisos removidos do combate; monstros +15% visual/assistência touch; duas skills em um toque no grupo. Regras e persistência mantidas.

# V1.26 — Mobile Edition

Shell landscape próprio; HUD/trilho touch; projeção responsiva com sprites proporcionais; DPR até 2; rotação com pausa; entrada JOGAR/fullscreen com fallback; todos os menus adaptados; manifesto/ícones. Campo lógico, artes, economia, saves e backend preservados. Evidências e limites em RELATORIO-V1.26.md.

# V1.24

Quatro fundos aprovados, ordem temática, mapa e sombras de contraste; lógica preservada.

# V1.24

Quatro fundos aprovados, ordem temática, mapa e sombras de contraste; lógica preservada.

# V1.24

Quatro fundos aprovados, ordem temática, mapa e sombras de contraste; lógica preservada.

# V1.23
20 artes fornecidas integradas: recursos, emblemas, cinco talentos, cinco inimigos, quatro chefes e IgG; alpha/recorte/WebP; enquadramento individual e cache visual. Nenhuma regra nova.

# V1.22
Quatro melhorias de UX: 10x condicional, pré-requisitos de talentos removidos, Arsenal centralizado e microscópio compartilhado com Estrelas Vermelhas. Fórmulas, ledger e efeitos preservados.

# V1.21
Quatro interfaces aprovadas, navegação por regiões e famílias, botões táteis, celebração e formulário de ranking expansível. Sem alteração de regras.

# V1.20 — upgrade audiovisual

Sete atlas animados de Sinestesia e 19 gravações de Kenney, CC0 e locais, com licenças e hashes. Impactos normal/crítico, dissolução, Oxidação, Neutrófilos, Febre, propagação e Barreira com hierarquia e orçamento cosmético adaptativo. Amostras OGG/MP3 substituem osciladores em runtime, com gesto, mute/volume persistentes, compressor, throttle e dez vozes.

Vitória/derrota recompostas com ilustrações aprovadas, primeira vitória/chefe, estrelas escalonadas, recompensas reais, controles responsivos, evolução/Suprema e recorde com atlas. Créditos no menu. Conservadas integralmente as regras, a economia, os saves, a temporada e as 70 artes da V1.19. Evidências e limites no relatório V1.20.

# V1.19

Oxidação somente circular com migração e backup; portal Endless no mapa; quatro emissores com efeitos atualizados; Arsenal com cinco seletores inferiores e dicas acessíveis. IgG, preços, arte e economia preservados.

[Relatório V1.19](RELATORIO-ENTREGA-V1.19.md)

# V1.18

As regras e evidências atuais desta versão estão em [RELATORIO-ENTREGA-V1.18.md](RELATORIO-ENTREGA-V1.18.md). Conteúdo anterior abaixo mantido como histórico.

# V1.17 — Redesign visual

- Implementação das direções aprovadas sobre V1.16; Arsenal mantém Fragmentos e especializações.
- Nós cinematográficos, arma em destaque, seleção inferior desktop, descrições inline sem hover expansivo.
- Vitória C e derrota B com artes decorativas; controles funcionais e dados reais.
- HUD/pausa A; utilitários C; redução de movimento e foco compartilhados.
- Motor, saves, preços, RNG e regras preservados byte a byte.

# V1.16 — 02/11/2026

- Fragmentos Antigênicos permanentes, drop independente de 10%, ledger exato e feedback discreto.
- Emissores novos custam o preço anterior dividido por dez em Fragmentos. Pagamentos antigos em Nutrientes mantidos na migração, sem cobrança ou conversão retroativa.
- Cinco evoluções por Emissor; sete opções, sem repetição; seleção e confirmação separadas; Suprema distinta. Custos da tabela mantidos, soma aritmética corrigida para 7.000.
- Bônus aplicados ao Emissor equipado, depois dos fatores existentes. Área geométrica das habilidades 1/2 +10%; Febre mantém alcance global e recebe +10 empurrão.
- Endless separado, liberado por vitória na fase 3. Spawns e atributos Fibonacci; velocidade inicial ×2; sem limite de população e sem redução de 987/s.
- Agenda virtual, renderização de multidões linear, remoção de cópia por frame sem mudar o tratamento de invocações da campanha, codec de save exato e sem dependências.
- 49 testes Node, QA visual em três resoluções, estresse de 120 s no simulador e quatro cargas no Chromium, com FPS/memória/saves registrados.

Pastas V1.0–V1.15 preservadas. Esta entrega cria somente a V1.16.
