# Plano de resposta a incidentes de segurança - SQL Planet

> Documento interno. Revise com um advogado. Prazos e regras: LGPD (art. 48) e Resolução CD/ANPD nº 15/2024.

## 1. Onde existem dados pessoais (ou possivelmente pessoais)

| Local | O que tem | Observação |
|---|---|---|
| Banco do Umami (Docker em /opt/umami, na VPS) | Estatísticas de uso de quem permitiu | Não guarda IP nem nome |
| Logs do Nginx da VPS (/var/log/nginx/) | IP, data e hora, página, navegador de todos os acessos | Conferir a rotação dos logs |
| Painel da Hostinger e acesso SSH à VPS | Acesso a tudo acima | Proteger com senha forte e autenticação em dois fatores |
| Navegador do jogador | Nome, progresso, comandos | Não está sob controle do responsável; não é afetado por incidente no servidor |
| Repositório no GitHub | Só código e imagens | Sem dados de jogadores |

## 2. Prevenção (fazer antes do lançamento)

- Trocar a senha padrão do Umami (o usuário inicial é `admin` / `umami`) e usar uma senha forte.
- Ativar a autenticação em dois fatores na Hostinger e no GitHub.
- Acesso SSH só por chave; manter o sistema e as imagens Docker atualizados.
- Definir o tempo de guarda dos logs do Nginx e das estatísticas, e apagar o que passar desse prazo.

## 3. O que fazer se acontecer um incidente

1. **Conter:** tirar do ar o serviço afetado, trocar senhas e chaves, bloquear o acesso indevido.
2. **Avaliar:** quais dados, de quantas pessoas, desde quando, e se o incidente pode causar risco ou dano relevante.
3. **Registrar:** anotar data, o que aconteceu, dados afetados, decisões e medidas tomadas. Guardar o registro
   por pelo menos 5 anos, mesmo que o incidente não precise ser comunicado.
4. **Comunicar, se houver risco ou dano relevante:**
   - à ANPD, pelo formulário de comunicação de incidente no site da ANPD (gov.br/anpd), em até 3 dias úteis
     a partir do momento em que se soube que o incidente afetou dados pessoais;
   - às pessoas afetadas, no mesmo prazo, em linguagem simples. Como o jogo não tem e-mail dos jogadores, a
     comunicação será feita por aviso no próprio site;
   - a comunicação à ANPD pode ser complementada em até 20 dias úteis.
   - [PREENCHER com o advogado: confirmar se o responsável se enquadra como agente de tratamento de pequeno
     porte (Resolução CD/ANPD nº 2/2022), o que pode mudar prazos.]
5. **Corrigir e revisar:** resolver a causa, restaurar o serviço e atualizar este plano.

## 4. Contatos

- Responsável: [PREENCHER]
- E-mail de privacidade: [PREENCHER]
- Suporte da Hostinger: pelo painel da conta
