# V1.19

Nenhum preço, recurso, prêmio, custo de talento/evolução ou taxa foi alterado. Migração circular não movimenta saldos.

[Relatório V1.19](RELATORIO-ENTREGA-V1.19.md)

# V1.18

As regras e evidências atuais desta versão estão em [RELATORIO-ENTREGA-V1.18.md](RELATORIO-ENTREGA-V1.18.md). Conteúdo anterior abaixo mantido como histórico.

# Economia V1.16

Fragmentos só compram Emissores e suas evoluções. Sem conversão automática ou gasto substituto de Nutrientes. `fragments.available + fragments.spent = fragments.earned`, calculados com BigInt e serializados como strings decimais canônicas.

`equipmentPaid` continua registrando os Nutrientes efetivamente pagos no passado. Novas compras registram zero ali e o custo em `fragmentPaid`. Equipamento legado adquirido tem `fragmentPaid = 0`; permanece adquirido. Valores antigos não são apagados nem reembolsados. Conservação dos Nutrientes continua incluindo os pagamentos históricos.

Preços atuais: IgG 0, Transporte Perfurante 50, Secreção Acelerada 75, Complexo IgM 100 e Termogênico 125 Fragmentos. Todos derivam de preços reais 0/500/750/1000/1250, sem necessidade de arredondamento.

Evoluções custam 50, 150, 450, 1350 e 5000. Ledger de gastos = compras em Fragmentos + soma dos níveis de cada Emissor. Total de cinco níveis: 7000; o total 6950 informado nos prompts não coincide com a tabela e foi corrigido sem alterar seus preços.

Compras usam cópia do perfil, validação de saldo/conservação e escrita antes de confirmar a mutação em memória. Mesma evolução exige nível esperado e não aceita escolha repetida. UI também protege contra duplo clique. Batalhas bloqueiam compras/resgates.

Cada morte real passa uma única vez pelo guard `e.dead`; sorteia `Battle.random() < 0.10`. Atualização de RNG, mortos, Nutrientes, Fragmentos e histórico é persistida no mesmo objeto de save, sem gravações separadas de recompensa. Recarregar o checkpoint retoma o mesmo RNG e estado de morte. Fechamento normal salva em pagehide; perda abrupta de processo pode retroceder até o último autosave, inclusive inimigos e recursos, sem somar o estado revertido ao checkpoint.

Migração: validar formato anterior → acrescentar saldos zerados, pagamentos novos zerados e escolhas vazias → validar conservação nova → backup dos bytes originais → gravar. Sem espaço, rejeita a migração e mantém original exportável. Nenhum save pessoal foi usado nos testes.
