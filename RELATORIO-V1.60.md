# IMUnoDEF V1.60 · Evolução visual dos emissores

Prévia local baseada na V1.59. Abra [a galeria independente](revisao/index.html) ou execute o jogo com `npm start` na pasta desta versão. A galeria reproduz cada uma das 30 combinações de arma e estágio, da base à Suprema, em 24 quadros sincronizados por comparação.

## Arte e integração

As cinco artes originais continuam na base. A compra de I, II, III, IV e Suprema seleciona uma das 25 formas em [evolucoes160](jogo/assets/evolucoes160/). A mesma escolha chega ao retrato, às miniaturas do arsenal, ao emissor na arena e à ilustração do resultado quando a tela a utiliza. Cada Suprema tem um anel iluminado com a cor da sua família. A animação desacelera visualmente até ficar estática sob movimento reduzido na aura. A apresentação da rolagem continua usando o mecanismo do jogo.

A mira e o recuo usam o ponto de saída medido em cada ilustração. A posição do disparo continua vindo das regras de combate. O renderizador primeiro carrega a imagem correspondente ao nível e pode apresentar a arte original durante a carga. O arquivo de save e a versão das regras de combate são os mesmos da V1.59. Não há migração. A apresentação lê tanto os bônus sorteados quanto as especializações legadas.

## Direção de arte

ImageGen integrado, com o sprite original de cada família como referência. As instruções de composição pediram cinco estágios legíveis a 111 unidades, o mesmo ponto de vista e materiais do original, silhuetas isoladas sobre transparência e uma aura separada para a Suprema.

| Família | Direção fornecida à ferramenta |
| --- | --- |
| Emissor IgG | Conservar o bocal circular e os receptores turquesa. Criar uma primeira forma com gola de nácar e pérola dorsal. Reaproveitar os brotos, a crista, a couraça e a coroa do estudo anterior. |
| Transporte Perfurante | Preservar os lobos rubros e a armação âmbar. Evoluir os anéis do bocal, as estrias, as placas espirais e a coroa de lâminas. Aura rubra e dourada. |
| Secreção Acelerada | Manter a silhueta baixa verde-água e os canais de secreção. Abrir sucessivas aletas e um manto lamelar com uma crista de corrente aquática. Aura de espuma turquesa. |
| Complexo IgM | Conservar cinco braços em Y, pontas violetas, juntas turquesa e fibras de marfim. Acrescentar lóbulos, ramos, arcos externos e uma roseta de ametista. Aura violeta com filigranas. |
| Emissor Termogênico | Conservar a base de marfim, o tecido coral e a abertura superior à direita. Fazer brotar câmaras de calor, dutos e, na Suprema, pétalas em torno de uma garganta incandescente. Aura de brasas. |

## Verificação

- A suíte de regressão passou nos 135 testes. O verificador estático confirmou os 363 arquivos do jogo.
- O teste de armas da base passou em Chromium nas resoluções 1366 × 768, 568 × 320 e 844 × 390. Cobriu bocais, mira dos auxiliares do IgM e resposta da Sentinela.
- O teste [browser160-emissores.cjs](validacao/browser160-emissores.cjs) fez as 25 compras por cliques no arsenal em perfil descartável. Verificou o retrato, a miniatura, a aura, os níveis após recarga, o resgate e a resolução de um nível legado.
- As capturas exercitaram os 30 estados em combate com mira variável, recuo e disparo. O teste contou a aura exclusivamente nas cinco Supremas.
- A galeria abriu offline em Chromium a 1366 e 390 px de largura, com todas as 30 sequências, navegação, pausa e controle de quadro.
- A comparação SHA-256 do jogo confirmou seis arquivos existentes alterados e 32 novos. As regras de combate, preços, projéteis, dados de save e trilhas mantêm os hashes da V1.59. O manifesto completo está em [release.json](release.json).

As comparações usam um encontro controlado para repetir os mesmos instantes. Testes móveis foram realizados em emulação. A versão é local para revisão de arte.
