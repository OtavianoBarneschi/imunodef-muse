# IMUnoDEF V1.45 Preview

## Benchmark

| Jogo | Abertura observada | Decisão para o IMUnoDEF |
| --- | --- | --- |
| **Plants vs. Zombies** | A câmera localiza a ameaça antes da fase. A casa, o gramado e a direção dos zumbis deixam claro o que precisa ser defendido. [Manual da PopCap](https://akamai.cdn.ea.com/eadownloads/u/f/manuals/GAME-PVZ/en_US_readme.html) | Referência principal. A câmera parte da membrana, acompanha a aproximação dos invasores e retorna ao lado da defesa. |
| **Hades** | Uma breve narração dá o tom, e a primeira tentativa de fuga coloca o conflito em ação. [Captura da primeira tentativa](https://www.youtube.com/watch?v=NY86cmDNAQ0), [Supergiant Games](https://www.supergiantgames.com/blog/hades-faq/) | Três frases curtas e passagem direta para a fase ao fim do filme. |
| **Dead Cells** | A reanimação do prisioneiro apresenta personagem e universo por meio de um evento visual. [Captura do início do jogo](https://www.youtube.com/watch?v=94IsvgEFzH0) | Um ataque e um contra-ataque mostram a ameaça e a função do jogador. |

## Direção e fluxo

**A primeira brecha** (9,6 s) é a opção integrada. A câmera atravessa o tecido, o bacilo ganha escala junto da horda e o contra-ataque ilumina a membrana. As artes e os efeitos sonoros já fazem parte do jogo. Os filmes são compostos em Canvas 2D com câmera, parallax, luz, partículas e os sprites aprovados. A galeria inclui **Pulso vital** (10,2 s), **Linha de defesa** (8,8 s) e **Sinal imune** (10,5 s).

O filme entra ao confirmar **Defender** pela primeira vez em um navegador novo. **Pular intro** aparece no primeiro quadro e o atalho Esc fecha o filme. O combate só começa após o filme ou o pulo. **Como jogar → Rever introdução** retorna à tela de ajuda. A preferência de visualização é independente dos saves e backups. Perfis já salvos pulam a exibição automática. A abertura respeita a preferência de movimento reduzido e o volume dos efeitos. O combate no celular segue o fluxo horizontal do jogo.

## Validação

Os testes identificam o primeiro começo de partida, o pulo por toque, a retomada do checkpoint, o replay, a compatibilidade com um perfil existente, a reprodução das quatro versões e a interface em retrato. A comparação de integridade parte da V1.44. O pacote de auditoria contém capturas e o registro do deploy, incluindo as limitações observadas.
