---
trigger: always_on
---

# Fluxo de Entrega (Branch e Pull Request)

Ao finalizar qualquer alteração de código ou documentação neste projeto (`Fichar`):

1. **Validação**: Execute os testes e verificações aplicáveis antes de commitar.
2. **Branch dedicada**: Crie uma nova branch a partir da `main` atualizada (ex.: `feat/<descricao>` ou `fix/<descricao>`). Nunca commite diretamente na `main`.
3. **Commit limpo**: Adicione apenas os arquivos pertinentes à tarefa (preservando eventuais alterações locais não relacionadas, se houver) com mensagem de commit objetiva e profissional (em inglês ou português neutro).
4. **Push e Pull Request**: Faça o `git push -u origin <branch>` e abra o Pull Request contra `main` usando `gh pr create`, informando o link do PR ao usuário.
5. **Merge**: Só faça o merge do PR após confirmação do usuário, a menos que ele já tenha pedido explicitamente para mergear.
