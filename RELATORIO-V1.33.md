# Entrega IMUnoDEF V1.33

Base V1.32 (`1a23791`). Pasta de trabalho `DEFENDER V1.33`, branch `codex/v1.33`. Repositório `OtavianoBarneschi/imunodef`, produção `main`, integração Git com Cloudflare Pages `imunodef`, saída `jogo`. O registro de SHA, deploy e verificação online está em `publicacao.json` no ZIP de auditoria.

## Alterações

| # | Melhoria | Implementação |
| --- | --- | --- |
| 1 | Estrela Vermelha | Arte oficial ao lado do seletor Severa. A descrição identifica a recompensa de primeira vitória. |
| 2 | Aura | Anel vermelho de baixo brilho, pulsação lenta e transição de opacidade. Movimento reduzido mantém o destaque estático. |
| 3 | Antígenos | Um crédito por morte na Severa. O mesmo caminho cobre comuns, chefes, invocações e mortes por dano derivado. A rolagem do Normal e o fluxo do RNG são preservados. |
| 4 | Contadores | `easeOutCubic`, 0,8–1,5 s, valores inteiros com separadores pt-BR e pulso no término. Pular e movimento reduzido mostram os totais imediatamente. O crédito é feito no abate. |
| 5 | Resgates | Três ações com ícones oficiais e confirmação. Cada uma restitui integralmente seu saldo investido. Resgates continuam bloqueados durante batalha e mantêm backups e proteção de clique. |
| 6 | Recuperação | Derrota, vitória e ativação são registradas ao concluir a batalha. Três derrotas ativam ×2 por 180 s reais. Derrotas durante a janela não acumulam. O bônus se aplica no instante da concessão, inclusive ao prêmio único de chefe, que continua concedido uma vez. |
| 7 | Balanceamento | `stages` determina totais e pesos. `editor_data` determina HPs explícitos por dificuldade. Maiores restos com desempate pela ordem dos tipos e distribuição intercalada nos slots existentes. |
| 8 | Biofilme-Mãe | A arte oficial se fragmenta em 0,48 s. O checkpoint guarda a transformação pendente. Os 15 `imp` são registrados como invocados, com 0 Nutrientes, drop Normal e 1 Antígeno garantido na Severa. A vitória aguarda o fim da fragmentação e os sobreviventes. |
| 9 | Febre | Os incrementos de dano sobre o HP máximo de comuns e chefes são +2 e +0,6 pontos percentuais por nível até o quinto. A partir do sexto, +1 e +0,3. Custos, limites e efeitos adicionais permanecem. |

## Compatibilidade e decisões

- A V1.33 mantém o schema 6. O perfil anterior carrega sem conversão destrutiva. Compras e classificações existentes são reaproveitadas. Batalhas já salvas mantêm a agenda e os atributos dos inimigos da versão de origem. A nova fragmentação vale para partidas novas da fase 5. A garantia de Antígenos e a Recuperação também entram em vigor em batalhas retomadas.
- O relógio de Recuperação usa `Date.now()` e persiste o instante de expiração. O bônus de uma partida é guardado no checkpoint junto com as recompensas e tem validação de conservação. O tempo continua passando nos menus e com a página fechada.
- Os HPs e as agendas alterados são de campanha. O Endless mantém seus HPs, sua agenda, o formato compacto e a temporada existente.
- O comparativo registra as divergências do anexo. Os 22 totais novos batem com os maiores restos e com as estimativas. A descrição histórica de quantidade, a velocidade da Bactéria, o dano do Fungo, a frequência da Colônia Alfa e a chance de Antígeno Severa receberam o tratamento registrado no [comparativo](BALANCEAMENTO-V1.33.md).

## Validação

- `npm test`: 129 testes aprovados. `npm run check`: 240 arquivos de runtime verificados.
- O teste Node cobre as 22 agendas, 24 HPs, os quatro chefes, as origens de recompensa, a unicidade de morte, a transformação antes/depois de recarregar, as fronteiras do relógio, os três resgates, os níveis 0, 1, 5, 6 e máximo e a retomada de save V1.32.
- O QA de navegador usa 1366 × 768, 844 × 390 e 568 × 320, com Chromium, WebKit e Firefox. A navegação, os eventos, o motor e a renderização são reais. O perfil é sintético. Abates, duração do combate e passagem do tempo fechado foram instrumentados. O teste fecha e reabre a página no mesmo contexto de armazenamento do navegador. As imagens do Chromium estão no ZIP. O Firefox móvel usa o caminho de fallback de tela cheia para preservar as dimensões emuladas no Windows.
- Aparelhos Android e iPhone físicos não foram usados. O benchmark de hordas WebKit da V1.32 é uma limitação histórica registrada na versão de origem. O QA desta entrega cobre layout e funcionalidade nessas resoluções.
