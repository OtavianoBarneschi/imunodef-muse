# IMUnoDEF V1.51 · Mortes dos chefes

## Auditoria

A V1.50 tratava a Biofilme-Mãe com um efeito de fragmentação próprio. Os demais chefes compartilhavam queda, dissolução, anel, impacto genérico e o mesmo som de morte. O jogador já recebia a confirmação do abate, mas o fim de cada luta contava pouco sobre o corpo do chefe. O HTML aprovado já diferenciava os quatro movimentos e sons, mas a arena era demonstrativa e as máscaras, texturas e partículas eram compostas a cada quadro.

Na primeira captura dentro do jogo, o número de dano fatal competia com a abertura do núcleo da Colônia Alfa e o colapso da Célula-Fábrica. Na segunda passada ele saiu apenas do abate fatal personalizado. O impacto ganhou contraste local e o indicador de Nutrientes continuou aparecendo. O tremor também passou a zerar ao pausar.

## Benchmark aplicado

| Referência | Princípio adaptado |
| --- | --- |
| **Cuphead** | A silhueta vende a reação de cada personagem. Separei a pose de impacto, a deformação e a passagem para o movimento secundário. A cadência do desenho fica independente da atualização do combate. [Jake Clark na GDC](https://www.youtube.com/watch?v=RmGb-jU3uVQ) · [Estudo da Unity](https://unity.com/made-with-unity/cuphead) |
| **Dead Cells** | Uma interrupção muito curta, seguida por movimento, partículas e som de impacto, diferencia um acerto importante. No IMUnoDEF, os primeiros 38 ms seguram visualmente a pose do chefe. O resto da arena mantém o relógio e recebe comandos. [Sébastien Bénard sobre o feedback de combate](https://store.steampowered.com/news/posts/?appids=588650&enddate=1500044489) · [Apresentação da Motion Twin na GDC](https://www.youtube.com/watch?v=OfSpBoA6TWw) |
| **Hades** | Feedback legível em camadas, com efeitos e sinais ajustados por ataque ou encontro. A hierarquia adotada aqui é impacto, ação do corpo e partículas residuais, com os projéteis e a mira desenhados acima. [Notas oficiais da Supergiant](https://www.supergiantgames.com/blog/hades-updates/) |
| **Hollow Knight** | A Radiance encerra a luta com uma mudança de luz que faz parte da identidade do chefe. Usei esse princípio para concentrar a claridade da Colônia Alfa no núcleo antes da onda final. [Registro do final Dream No More](https://www.youtube.com/watch?v=tV2oDRJGYfs&t=4253s) |

## Implementação

- **1-a · Ruptura em cadeia.** A película comprime no impacto e abre fendas irregulares. Os fios de membrana acompanham os fragmentos. A transformação da campanha continua produzindo exatamente 15 bacilos reais aos 480 ms.
- **2-b · Esporos à deriva.** As bolsas dorsais ganham alturas e tempos de ruptura distintos. A massa do corpo cede enquanto os esporos ainda sobem. O som passa da separação das bolsas para a queda mais grave.
- **3-b · Pressão reversa.** As vesículas antecipam a sucção com uma expansão breve. Conteúdo e brilho correm pelos canais, a carcaça afunda e o pulso residual sai do ponto de colapso.
- **4-d · Núcleo exposto.** Os três lóbulos abrem com sobreposição de movimento. O núcleo permanece legível, contrai e libera um anel breve, contido na área do chefe.

Cada morte usa 24 quadros transparentes com deformação, partículas e dissipação já compostas. O Canvas 2D lê um quadro por chefe ativo no mesmo loop do jogo. Há squash local no impacto e um deslocamento de câmera amortecido de até 3,4 unidades lógicas, menor no modo móvel. Com movimento reduzido, a câmera fica estável, o contraste cai e a transição ao resultado é mais curta.

Os quatro efeitos sonoros foram recortados no ponto do impacto e passam pelo controle de efeitos e pelo limitador já usados no jogo. A trilha baixa cerca de 3 dB durante a morte. O som comum de acerto fatal e o jingle de Nutrientes cedem espaço ao áudio específico. A confirmação visual da recompensa continua.

A comparação entre [Canvas 2D](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas), [GSAP](https://gsap.com/docs/v3/GSAP/gsap.ticker/) e [PixiJS](https://pixijs.com/8.x/guides/components/application) favoreceu a composição no Canvas existente. GSAP teria uso para timelines de propriedades, mas os movimentos já têm curvas próprias na autoria. PixiJS teria maior retorno numa migração mais ampla do renderer, que não é necessária para ler um atlas por chefe. O runtime mantém zero dependências novas. O maior atlas ocupa cerca de 563 KiB transferidos e 6 MiB decodificados. A fase prepara o atlas durante a batalha, antes da morte ocorrer.

A skill `game-feel` foi instalada no perfil global após revisão dos dois arquivos de texto na revisão `c6ca6c4`. O pacote tem um guia e uma referência de curvas e efeitos, sem dependências executáveis. [Origem revisada](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/c6ca6c41c839b68319ffc08430b99ab768debc32/skills/disciplines/game-feel)

## Compatibilidade e verificação

A versão preserva as regras e a agenda de ondas, os formatos de save, o registro dos troféus e a economia. A apresentação permanece fora do save. Ao retomar uma batalha durante a fragmentação da Biofilme-Mãe, restaura-se a pose visual pelo tempo que já existia no checkpoint, sem repetir a faixa sonora.

A suíte de regressão cobre as regras e o salvamento. Os testes de navegador verificam o Canvas real, a reação aos comandos durante o impacto, a pausa com retomada, o disparo automático, a identidade no Endless e a cena de 551 invasores em Infecção Severa. O comparativo é uma captura do renderer da V1.50 e da V1.51 com o mesmo cenário controlado. O áudio da V1.51 usa os arquivos do jogo, sincronizados ao quadro do impacto, com a trilha de fundo silenciada para facilitar a escuta.

As medidas de desenho do efeito se referem ao tempo de submissão ao Canvas no navegador de QA. O intervalo de quadros inclui todo o renderer e o ambiente de teste, por isso não é usado como certificação de FPS. A validação móvel foi feita em viewport de toque emulado. O WebKit de teste no Windows não expôs Web Audio, então a reprodução e a sincronização sonora foram verificadas no Chromium.

Resultado local. Os 135 testes de regressão e a verificação estática dos 310 arquivos passaram. O teste de interface passou em cinco tamanhos. Na cena de 551 invasores, o desenho do efeito teve p95 de 0,1 ms no Chromium e 1 ms no WebKit. O p95 do intervalo de quadro da cena inteira foi de aproximadamente 50 ms e 130 ms, respectivamente, na execução registrada. O mixer do Chromium iniciou os quatro arquivos de áudio corretos.
