# IMUnoDEF V1.22

Base V1.21; maior versão confirmada numericamente.

1. Compra múltipla: D.quote calcula dez níveis com E.sum. Só aparece 10x quando count=10 e affordable; volta a 1x se faltar saldo. 1x segue selecionável sem saldo. HUD reconcilia mudanças de saldo sem reconstruir tela a cada frame.
2. Todos os talentos sem requires; D.unlocked reconhece qualquer talento válido. UI sem cadeados/linhas de dependência. Custos, efeitos e níveis seguem originais. O antigo bloqueio também condicionava os 5% críticos inatos; um adaptador preserva esse comportamento de combate para perfis sem investimento, evitando bônus gratuito pela remoção do bloqueio de compra.
3. Arsenal: margens laterais, largura máxima, espaçamento e superfície de contraste. Mesmo microscópio B dos talentos.
4. Estrelas Vermelhas: mesmo asset, enquadramento e tratamento B, sem alteração das regras próprias das estrelas vermelhas.

Arquivos principais: jogo/src/interface122.js, jogo/v122.css e index.html. Scripts de lógica anteriores não foram editados; não há mudança de schema ou migração de save. Regras novas aplicadas em adaptador carregado no runtime.

Validação: 67 testes legados aprovados e check estático. browser122 valida o runtime novo: 1x sem saldo, 10x oculto/visível, custo progressivo distinto de custo×10, compra real de dez níveis, retorno automático 1x, compra de Perfuração sem Anticorpos Extras e persistência após reload. Capturas reais de talentos, Arsenal e Estrelas Vermelhas em quatro resoluções; perfis sintéticos isolados, sem saves pessoais. Sem teste em aparelho físico.

Publicação: ver auditoria/STATUS-V122.json.
