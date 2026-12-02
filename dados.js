/* ============================================================
   DADOS DO PAINEL | OBVA-Capanema
   É o único arquivo que muda quando chegam novas respostas.
   Tudo aqui são CONTAGENS (número de pessoas ou de lojas), não porcentagens:
   o painel calcula as porcentagens e a visão GERAL soma os segmentos sozinho.

   Para cada segmento (1 a 4) e cada público (consumidor / lojista):
     n        número de respondentes
     perfil   frase curta sobre o perfil (opcional)
     k        indicadores dos cartões: { nome: [quantos, base] }
     g        gráficos (veja os nomes abaixo)
     notas    frases "o que isso quer dizer" (opcional; se faltar, o painel escreve a partir dos dados)

   Gráficos do consumidor:  pagto, canais, gasto  -> [['Rótulo', contagem], ...]
                            aval -> [['Dimensão', [muito insatisf., insatisf., neutro, satisf., muito satisf.]], ...]
   Gráficos do lojista:     dores, vcanais, vpagto -> [['Rótulo', contagem], ...]
                            meses -> [['Mês', citado como forte, citado como fraco], ...]
   Gráficos extras do consumidor (todos opcionais, mesmo formato [['Rótulo', contagem], ...]):
                            origem, faixa, renda   -> quem respondeu
                            compra, itens          -> onde compra e o que compra
                            decisao                -> o que pesa na escolha
                            impacto                -> efeito da falta de parcelamento/crédito
                            precos                 -> percepção de preços
                            avalSI -> [['Dimensão', satisfeitos, insatisfeitos], ...] (quando só há essas duas respostas)
   Indicadores (k) do consumidor: fisicas, preco, credito, reforma, subiram
   Indicadores (k) do lojista:    custo, chuva, junho, melhores
   lojista: { n: 0, motivo: '...' } -> segmento sem respostas de lojistas; o painel mostra o motivo.
   lojistaInsuficiente: true  -> (campo logo abaixo de "atualizado") o painel dos lojistas mostra "Não houve dados suficientes" em todas as visões,
                                 sem apagar os dados guardados. Troque para false quando a amostra for suficiente.
   Na visão GERAL, "itens" não é somado (os produtos mudam por segmento) e "gasto" só soma se as faixas forem iguais.
   Se uma pergunta não existiu no questionário do segmento, simplesmente omita.
   ============================================================ */
var DADOS = {
  atualizado: '01/12/2026',
  lojistaInsuficiente: true,
  segmentos: [
    { id: 1, nome: 'Supermercados, feiras e alimentos', curto: 'Alimentos' },
    { id: 2, nome: 'Vestuário, calçados e confecções', curto: 'Vestuário' },
    { id: 3, nome: 'Farmácias, saúde e cosméticos', curto: 'Farmácias' },
    { id: 4, nome: 'Material de construção, armarinho e utensílios', curto: 'Construção' }
  ],
  dados: {
    2: {
      /* Coleta de vestuário, calçados e confecções: 50 consumidores (fonte: capítulo "Resultados e discussão" da equipe; porcentagens convertidas em pessoas, base 50).
         Renda: "abaixo de 1 SM" (6) foi somada a "Até 1 SM" (13), para seguir a mesma escala do segmento 4.
         Impacto: "nunca deixou de comprar" = 50 - 35 (70% adiaram ou desistiram). Preços: "estabilidade ou queda" = 50 - 39 (78% sentiram alta).
         Avaliação: insatisfeitos = 100% - neutros - satisfeitos, calculado sobre o texto (atendimento 42% sat., 38% neut.; variedade 42% / 28%; entrega 44% / 44%).
         Faixas de gasto: a soma é 48, e não 47 como o texto, que diz 94% de compradores; "não comprou" ficou de fora por não ser informado.
         Só aparecem as opções citadas no relatório; as não citadas não foram incluídas. */
      consumidor: {
        n: 50,
        perfil: '50% têm de 18 a 24 anos; 84% moram na área urbana de Capanema',
        k: { fisicas: [46, 50], preco: [46, 50], credito: [35, 50], subiram: [39, 50] },
        g: {
          origem: [['Capanema (área urbana)', 42], ['Outros municípios', 5], ['Capanema (zona rural)', 3]],
          faixa: [['18 a 24 anos', 25], ['25 a 34 anos', 12], ['35 a 44 anos', 6], ['45 a 59 anos', 6], ['60 anos ou mais', 1]],
          renda: [['Até 1 SM', 19], ['1 a 2 SM', 16], ['2 a 4 SM', 9], ['Mais de 4 SM', 4], ['Não informou', 2]],
          compra: [['Lojas físicas de Capanema', 46], ['Comércio eletrônico', 23], ['Belém', 3], ['Castanhal ou outra cidade', 3], ['Direto com revendedoras', 3]],
          itens: [['Vestuário (roupas em geral)', 40], ['Calçados', 33], ['Acessórios', 25], ['Confecções (tecidos, linhas e costura)', 11]],
          decisao: [['Preço', 46], ['Variedade de produtos', 28], ['Qualidade do atendimento', 20], ['Facilidade de parcelamento', 17], ['Confiança na loja', 11]],
          pagto: [['Pix', 44], ['Cartão de crédito', 29], ['Dinheiro', 24], ['Cartão de débito', 16], ['Crediário da loja', 7]],
          impacto: [['Nunca deixou de comprar', 15], ['Adiou ou desistiu várias vezes', 26], ['Adiou ou desistiu ao menos 1 vez', 9]],
          gasto: [['Até R$ 100', 17], ['R$ 101 a R$ 500', 22], ['R$ 501 a R$ 1.000', 7], ['Acima de R$ 1.000', 2]],
          precos: [['Alta moderada', 28], ['Estabilidade ou queda', 11], ['Alta acentuada', 11]],
          canais: [['Instagram e Facebook', 38], ['Indicação (boca a boca)', 24], ['Passando em frente à loja', 22], ['WhatsApp', 20]],
          avalSI: [['Atendimento', 21, 10], ['Variedade de produtos', 21, 15], ['Prazo e custo de entrega', 22, 6]]
        },
        notas: [
          'O preço decide para 92% dos consumidores. Compare o valor total, à vista e parcelado, antes de fechar.',
          'Para 70% a falta de parcelamento ou de limite de crédito já fez adiar ou desistir de uma compra: pergunte pelas condições antes de ir à loja.',
          'O Pix é a forma de pagamento mais usada (88%); vale perguntar se a loja dá desconto à vista.',
          'Instagram e Facebook (76%) e a indicação de conhecidos (48%) são onde as pessoas mais acompanham ofertas.'
        ]
      },
      lojista: {
        n: 0,
        motivo: 'Os lojistas abordados neste segmento não quiseram responder durante a coleta de campo (0 respostas). Por isso, o painel traz apenas a visão dos consumidores.'
      }
    },
    4: {
      /* Coleta de 29/11/2026: 51 consumidores (fonte: planilha de respostas do formulário e "Análise dos resultados", Figuras 1 a 4; os números conferem).
         As contagens são pessoas (base 51); nas perguntas de várias respostas, a soma passa de 51.
         */
      consumidor: {
        n: 51,
        perfil: '51% têm de 18 a 24 anos; 76,5% moram na área urbana de Capanema',
        k: { fisicas: [45, 51], preco: [39, 51], credito: [31, 51], reforma: [31, 51], subiram: [36, 51] },
        g: {
          origem: [['Capanema (área urbana)', 39], ['Outros municípios', 7], ['Capanema (zona rural)', 5]],
          faixa: [['18 a 24 anos', 26], ['25 a 34 anos', 7], ['35 a 44 anos', 7], ['45 a 59 anos', 8], ['60 anos ou mais', 3]],
          renda: [['Até 1 SM', 13], ['1 a 2 SM', 15], ['2 a 4 SM', 13], ['Mais de 4 SM', 3], ['Não informou', 7]],
          compra: [['Lojas físicas de Capanema', 45], ['Comércio eletrônico', 9], ['Belém', 5], ['Direto com pedreiro ou construtor', 5], ['Castanhal ou outra cidade', 2]],
          itens: [['Cimento, areia, tijolo e brita', 19], ['Tintas e acessórios', 18], ['Pisos e revestimentos', 10], ['Ferramentas', 9], ['Material hidráulico', 9], ['Material elétrico', 6], ['Telhas', 6], ['Portas e janelas', 6]],
          decisao: [['Preço', 39], ['Variedade de produtos', 23], ['Facilidade de parcelamento', 14], ['Qualidade do atendimento', 14], ['Confiança na loja', 14], ['Entrega', 13], ['Proximidade', 3]],
          pagto: [['Pix', 34], ['Cartão de crédito', 27], ['Dinheiro', 25], ['Cartão de débito', 13], ['Crediário da loja', 7]],
          impacto: [['Nunca deixou de comprar', 20], ['Adiou ou desistiu várias vezes', 17], ['Adiou ou desistiu ao menos 1 vez', 14]],
          gasto: [['Não comprou', 16], ['Até R$ 100', 4], ['R$ 101 a R$ 500', 20], ['R$ 501 a R$ 1.000', 5], ['Acima de R$ 2.000', 6]],
          precos: [['Alta moderada', 28], ['Estabilidade ou queda', 15], ['Alta acentuada', 8]],
          canais: [['Instagram e Facebook', 33], ['Indicação (boca a boca)', 27], ['WhatsApp', 20], ['Passando em frente à loja', 15], ['Panfletos, cartazes e faixas', 10], ['Site ou loja virtual', 9], ['Rádio local', 6], ['TikTok', 3]],
          avalSI: [['Atendimento', 22, 14], ['Variedade de produtos', 17, 16], ['Prazo e custo de entrega', 17, 16]]
        },
        notas: [
          'O preço decide para 76,5% dos consumidores. Compare o valor total com e sem parcelamento antes de fechar.',
          'Para 60,8% o parcelamento ou o crédito já fez adiar ou desistir de uma compra: pergunte pelas condições antes de ir à loja.',
          'O Pix é a forma de pagamento mais usada (66,7%); vale perguntar se há desconto à vista.',
          'Instagram e Facebook (64,7%) e a indicação de conhecidos (52,9%) são onde as pessoas mais buscam ofertas.'
        ]
      },
      lojista: {
        n: 6,
        perfil: 'construção e acabamento, armarinho e utilidades',
        k: { custo: [5, 6], chuva: [5, 6], junho: [4, 6], melhores: [5, 6] },
        g: {
          dores: [['Custo das mercadorias', 5], ['Concorrência (Belém, grandes redes, internet)', 4], ['Impostos e burocracia', 3], ['Inadimplência', 1]],
          vcanais: [['Redes sociais', 5], ['WhatsApp / WhatsApp Business', 4], ['Indicação / boca a boca', 3], ['Venda presencial / prospecção', 3], ['Loja virtual própria', 3], ['Marketplaces', 2], ['Tráfego pago', 1]],
          vpagto: [['Cartão de débito', 6], ['Pix', 5], ['Dinheiro', 5], ['Crédito à vista', 5], ['Crédito parcelado', 5], ['Crediário próprio', 1], ['Boleto', 1]],
          meses: [['Janeiro', 3, 0], ['Março', 0, 3], ['Junho', 4, 0], ['Agosto', 2, 3], ['Setembro', 2, 0], ['Dezembro', 2, 4]]
        },
        notas: [
          'Junho é forte para 4 de 6 lojas: planeje estoque e crédito antes.',
          'Dezembro e março aparecem como meses fracos: vale pensar em promoções e em compras de menor valor.',
          '61% dos consumidores já adiaram ou desistiram de comprar por falta de parcelamento ou crédito: deixe as condições visíveis nas redes e no balcão.',
          'Os consumidores descobrem ofertas sobretudo no Instagram e no Facebook (65%), canais em que 5 das 6 lojas já divulgam.',
          'Na época das chuvas as vendas caem para 5 de 6 lojas: ofereça itens de reparo e cobertura antes da estação.'
        ]
      }
    }
    /* 1: { consumidor: {...}, lojista: {...} },   <- exemplo: adicione aqui os outros segmentos */
  }
};
