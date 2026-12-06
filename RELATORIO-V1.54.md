# IMUnoDEF V1.54

Biologic Love acompanha o mapa e as melhorias. Microscopic Discovery toca nas batalhas normais, e Immune Response nas fases de chefe da campanha, inclusive em Infecção Severa. Infecção Severa em fases sem chefe e Endless conservam suas faixas próprias.

O jogo mantém uma posição por faixa enquanto a página está aberta. Derrota, vitória ou troca de faixa guardam a posição, e retornar ao mesmo tipo de batalha retoma a reprodução a partir dali. As faixas chegam progressivamente ao navegador e mantêm o controle de volume separado dos efeitos. Os quadros MP3 dos arquivos fornecidos foram preservados integralmente. A publicação inclui apenas a faixa de áudio, sem a capa e os metadados dos arquivos de origem.

A suíte de 135 testes, a validação estática e a regressão de controles de áudio foram executadas. O teste da versão alterna entre mapa, talentos, derrotas e chefes, verifica a retomada em pontos distintos das duas faixas e mede o sinal no Chromium. O WebKit foi executado em configuração móvel emulada com o reprodutor nativo. O ZIP inclui os resultados detalhados e a confirmação em produção. A rota das três trilhas devolve os intervalos de bytes pedidos pelo navegador. Foram validados intervalo fechado, aberto, sufixo e posição fora do arquivo.

A publicação usa a integração Git da branch `main` de `OtavianoBarneschi/imunodef` com Cloudflare Pages. O SHA e o status do deploy acompanham o ZIP de auditoria. Produção em [IMUnoDEF](https://imunodef.pages.dev/).
