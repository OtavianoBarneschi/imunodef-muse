# IMUnoDEF V1.21 — entrega

Base V1.20, próxima versão numérica V1.21, anteriores preservadas.

Campanha A: regiões reais 1–5/6–10/11–16/17–22, todos os chefes originais e estados reais; geografia A, pedestais ampliados, seleção e pop-up Jogar. Talentos C: seis famílias acessíveis, ícone central ampliado, custo/benefício, pré-requisitos e compras reais, sobre fundo científico B. Vitória C: composição central, estrelas conquistadas, recompensas reais e handlers de continuidade. Endless B: tempo/eliminações/recorde pela regra original, Compartilhar/Ranking/Mapa e envio real preservados em formulário expansível.

Game feel: pressão, seleção, evolução, estrelas sequenciais e entrada de recompensa; movimento reduzido desativa animações. Sons e celebração de chefe reutilizam eventos V1.20. Nenhum valor demonstrativo foi integrado ao runtime.

Validação: 67 testes Node e check estático aprovados; comparação byte a byte de todos os arquivos de runtime antigos exceto index.html sem diferenças. Novo adaptador e CSS isolam a apresentação. Nenhuma migração de save. Testes browser121: cinco viewports, quatro regiões, compra real e reload, vitórias reais aceleradas de fase comum e chefe. extra121: primeira conclusão/repetição reais e ranking offline com erro explícito. Perfis de QA descartáveis, sem saves pessoais.

Capturas em validacao/capturas-v121 são da aplicação integrada. Vitórias vêm de simulação real acelerada, não gameplay humano. Endless usa estado sintético declarado para comparar apresentação com recorde; não houve envio de score fictício. Fluxo de envio permanece o original. Não foi comprovado novo envio com servidor para um recorde humano. Erros/sucesso não são simulados na UI.

Responsividade: cinco resoluções testadas, retrato reorganiza categorias e detalhes em fluxo vertical, sem redução global do canvas. Requer rolagem vertical para detalhes em retrato; não usa a prancha panorâmica do estudo. Não houve teste em telefone físico ou Safari. Desempenho de combate não foi modificado nem novamente medido em FPS; efeitos novos são transitórios CSS, sem loops/observadores permanentes novos. Os fundos totalizam 739924 bytes em WebP.

Limites: a mesma geografia A é usada como interpretação fantástica nas quatro regiões, com nomes/intervalos/chefes corretos. Arte regional específica pode ser refinada depois. Componentes mantêm a linguagem aprovada com raster existente e superfícies CSS, sem nova pintura individual de cada botão. Não se alega certificação artística ou ausência universal de falhas.

Publicação: estado final será registrado em STATUS-V121.json após push e verificação.
