# Política de segurança | OBVA-Capanema

## Como relatar um problema

Se você encontrou uma falha de segurança ou um dado exposto por engano nesta página ou nos materiais do projeto, escreva para **obva.capanema@gmail.com** com o assunto "Segurança". Não publique o problema antes de falarmos. Respondemos em até 5 dias úteis.

## O que esta página faz para se proteger

- **Página estática:** não há servidor, banco de dados, login nem formulário próprio. Os questionários ficam no Google Formulários.
- **Política de segurança de conteúdo (CSP)** no `index.html`: só roda código e carrega fontes e estilos do próprio site; bloqueia scripts de terceiros e conexões externas. Só aceita painéis incorporados do Looker Studio e do Power BI.
- **Sem recursos de terceiros:** as fontes (Inter e Space Grotesk) ficam no próprio repositório, o que evita enviar o endereço IP dos visitantes ao Google Fonts.
- **Links externos** abrem com `noopener noreferrer`, e o `config.js` só aceita endereços `https://`.
- **Sem cookies, sem anúncios, sem rastreadores.**
- **Referrer** limitado ao mínimo (`strict-origin-when-cross-origin`).

## Resposta a incidentes (resumo)

1. Se houver exposição de dados: desligue o compartilhamento do arquivo e troque as senhas das contas envolvidas.
2. Registre o que aconteceu, quando e quais dados foram afetados.
3. Avise o orientador e, conforme a gravidade, o encarregado de dados/ouvidoria da UFRA.
4. Se houver risco relevante aos titulares, comunique-os e a ANPD, conforme o art. 48 da LGPD.
