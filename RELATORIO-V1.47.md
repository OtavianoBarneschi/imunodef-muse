# IMUnoDEF V1.47

## Auditoria e implementação

- Na V1.46, a lista da árvore precisava de 299 px em um celular de 568 × 320, com 216 px disponíveis. As seis famílias passaram para uma grade de duas linhas em telas compactas. Os quatro aprimoramentos de Anticorpos, a ficha e o botão de compra ficam visíveis. O Arsenal mantém os cinco emissores e a ação de equipar acessíveis em paisagem.
- As Configurações usavam botões intercambiáveis e misturavam volume, navegação e ações de progresso. O painel agora tem controles de áudio, atalhos com ícones e tratamento visual da árvore. Usa navegação por teclado, fechamento com Escape e retorno do foco ao controle anterior.
- Mapa, seleção de fase, Arsenal, Adaptações, guia, pausa, HUD e resultados usam molduras e estados compartilhados. O botão do modo severo exibe “Infecção Severa”. A vitória mantém estrelas e recompensas em destaque, e a derrota mostra os recursos retidos junto às ações de continuidade.

## Referências

- Ícones ilustrados e hierarquia entre mapa e batalha. [Kingdom Rush](https://store.steampowered.com/app/246420/Kingdom_Rush/)
- Molduras com personalidade e contraste entre escolha e ação. [Hades](https://www.supergiantgames.com/games/hades/)
- Recompensas legíveis e opções de ação agrupadas. [Slay the Spire](https://store.steampowered.com/app/646570/Slay_the_Spire/)

## Progresso

Sem migração de dados ou alteração de mecânicas, curvas de custo, recompensas, chaves e formato de save. Foram removidos os controles manuais e seus handlers. O backup de recuperação continua disponível no aviso de falha de salvamento. A validação inclui um save de teste criado pela V1.46, compras, equipamento, recompensas de campanha e cópia de backup.

## Validação

O teste de interface passou em Chromium e WebKit nos cinco tamanhos, incluindo 568 × 320 em paisagem e 320 × 568 em retrato. Em paisagem e no desktop, também percorreu mapa, popup, HUD, pausa, vitória e derrota. Os 135 testes de regressão passaram, assim como os testes de áudio, introdução, armas e Infecção Severa. A comparação com a V1.46 produziu os mesmos estados de simulação nas fases 1 e 5.

O combate em celular mantém a orientação paisagem. As telas com catálogos maiores podem rolar para exibir a coleção completa. O toque foi emulado em navegador.

O ZIP de auditoria contém as capturas, os resultados de testes, a verificação online e a identificação do commit publicado.
