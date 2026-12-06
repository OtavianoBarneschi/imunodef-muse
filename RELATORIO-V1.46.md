# IMUnoDEF V1.46

**A primeira brecha** (9,6 s) foi promovida da prévia aprovada `6a02280`. O filme entra ao confirmar a primeira batalha em um navegador novo. O jogador pode pular imediatamente e rever em **Como jogar → Rever introdução**. A galeria com as quatro opções continua no preview.

A preferência da introdução usa a chave `imunodef-intro-seen`, fora do save da campanha. Perfis existentes entram direto na batalha e podem acessar o replay pela ajuda. A versão retoma a configuração de produção da V1.44 para ranking, Functions e banco. O lançamento dispensa migrações.

A validação compara 15 quadros em três tamanhos de tela com a prévia aprovada e confere legendas, cortes, duração e disparo dos efeitos. Os testes de navegador cobrem a transição para a primeira batalha, pulo por teclado e por toque, retorno ao jogo com checkpoint, replay em retrato e abertura com movimento reduzido. A validação móvel usa toque emulado. Resultados, commit e status da publicação constam no pacote de auditoria.
