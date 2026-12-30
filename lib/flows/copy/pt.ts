import type { FlowCopy } from "./types";

const doubts =
  "Alguma dúvida sobre a corda ou o envio? Responde a este email e nós ajudamos-te.";

export const pt: FlowCopy = {
  common: {
    tagline: "Cordas feitas à mão",
    units: "un.",
    total: "Total",
    shipping: "Envio grátis na UE em encomendas a partir de 100 €.",
    shippingFree: "A tua encomenda já tem envio grátis.",
    returns: "14 dias para a devolveres se não te convencer.",
    codeAuto:
      "Entra pelo botão e aplica-se sozinho. Também podes escrevê-lo no checkout. É válido com os packs, mas não com outros códigos.",
    beaded: "Cordas segmentadas",
    beadedText: "Peso e ritmo. Para aprender e para freestyle.",
    pvc: "Cordas de PVC",
    pvcText: "Leves e rápidas. Para saltos duplos e para treinar.",
    reason: "Recebes este email porque te subscreveste em paatjumps.com.",
    reasonStock:
      "Recebes este email porque nos pediste um aviso de stock em paatjumps.com.",
    unsubscribe: "Cancelar subscrição",
  },
  emails: {
    welcome_1: {
      subject: "Já cá estás: aqui tens os teus {pct}%",
      preheader: "Código {code} para a tua primeira encomenda.",
      title: "Já cá estás",
      body: [
        "Obrigado pela subscrição. Na Paat Jumps montamos à mão, em Espanha, as cordas que gostávamos de ter tido quando começámos.",
        "Como prometido, aqui tens {pct}% para a primeira encomenda:",
      ],
      cta: "Usar os meus {pct}%",
    },
    welcome_1b: {
      subject: "Passou-te ao lado? Os teus {pct}% continuam aqui",
      preheader: "{code}: {pct}% na tua primeira encomenda.",
      title: "Os teus {pct}% continuam aqui",
      body: [
        "Enviámos ontem, mas pode ter ficado perdido na caixa de entrada. É para a tua primeira encomenda na Paat Jumps:",
      ],
      cta: "Usar os meus {pct}%",
    },
    welcome_2: {
      subject: "As cordas mais pedidas",
      preheader: "Se não sabes por onde começar, começa por aqui.",
      title: "As mais pedidas",
      body: [
        "Se não sabes por onde começar, estas são as cordas que mais nos pedem:",
      ],
      after: [
        "Lembra-te: com **{code}** tens {pct}% na tua primeira encomenda.",
      ],
      cta: "Ver todas as cordas",
    },
    welcome_3: {
      subject: "Porque fazemos cordas",
      preheader: "Mais de seis anos a saltar e o que aprendemos.",
      title: "Mais de seis anos a saltar",
      body: [
        "A Paat Jumps nasce de mais de seis anos de paixão por saltar à corda: aprender, melhorar e ajudar milhares de pessoas a descobrir este desporto.",
        "Nem todas as cordas são iguais. As nossas têm um cabo grosso, de **4 mm ou mais**, quando o habitual são 2,5: têm o peso certo, rodam estáveis e aguentam.",
        "Cada uma é montada à mão em Espanha.",
      ],
      cta: "Conhecer as cordas",
    },
    welcome_4: {
      subject: "Como escolher a tua corda em 3 passos",
      preheader: "Que tipo te serve melhor e a que medida cortá-la.",
      title: "Acerta à primeira",
      body: [
        "**1. Escolhe o tipo.** Se estás a começar ou queres fazer truques, segmentada: o peso e o som das contas marcam-te o ritmo. Se procuras velocidade e saltos duplos, PVC.",
        "**2. Mede.** Pisa o centro da corda com um pé e puxa as pegas para cima. Devem chegar-te à axila. Se estás a começar, deixa-a um pouco mais comprida.",
        "**3. Corta.** Chegam todas compridas e ajustam-se com uma tesoura num minuto. Corta aos poucos: tirar dá sempre, acrescentar não.",
      ],
      after: [
        "Na dúvida entre duas? Responde a este email, conta-nos como treinas e dizemos-te qual.",
      ],
      cta: "Escolher a minha corda",
    },
    welcome_5: {
      subject: "Os teus {pct}% continuam ativos",
      preheader: "Segmentada ou PVC? As duas com menos {pct}%.",
      title: "Qual é a tua?",
      body: [
        "O teu código **{code}** continua à espera. Escolhe por onde começar:",
      ],
      cta: "Usar os meus {pct}%",
    },
    welcome_6: {
      subject: "Envios e devoluções, sem surpresas",
      preheader: "Sai em 24 h e tens 14 dias para a devolver.",
      title: "Compra com calma",
      body: [
        "**Sai em 24 h** de Espanha e chega em poucos dias.",
        "**Envio grátis** na UE em encomendas a partir de 100 €.",
        "**14 dias para a devolveres**, sem usar e na embalagem original.",
        "**Uma pessoa do outro lado.** Se precisares de algo, responde a este email.",
      ],
      after: [
        "E os teus {pct}% de boas-vindas continuam ativos com **{code}**.",
      ],
      cta: "Ir à loja",
    },
    welcome_7: {
      subject: "Último aviso: os teus {pct}% de boas-vindas",
      preheader: "É o último email que te enviamos sobre o teu código.",
      title: "Último aviso",
      body: [
        "Não te maçamos mais com isto: é o último email sobre o teu código de boas-vindas.",
      ],
      after: [
        "A partir de agora escrevemos-te quando houver algo para contar: cordas novas, truques e promoções.",
      ],
      cta: "Usar os meus {pct}%",
    },
    welcome_resend: {
      subject: "Aqui tens os teus {pct}% outra vez",
      preheader: "O teu código {code}, caso o tenhas perdido.",
      title: "Os teus {pct}%, outra vez",
      body: [
        "Voltaste a pedir-nos o código e aqui está. Já estavas na lista, por isso não precisas de fazer mais nada. É para a tua primeira encomenda:",
      ],
      after: [doubts],
      cta: "Usar os meus {pct}%",
    },
    checkout_1: {
      subject: "A tua encomenda está à tua espera",
      preheader: "Guardámo-la tal como a deixaste.",
      title: "Deixaste isto",
      body: [
        "Guardámos tudo tal como deixaste. Quando quiseres, terminas num minuto.",
      ],
      after: [doubts],
      cta: "Terminar a encomenda",
    },
    checkout_2: {
      subject: "Boa escolha",
      preheader: "O que levas e porque te vai durar.",
      title: "Boa escolha",
      body: [
        "Cabo de 4 mm ou mais em vez dos 2,5 habituais, pegas com aderência firme e montagem à mão em Espanha. É feita para saltar muito com ela, e vem com um saco para a levares para onde quiseres.",
      ],
      after: [doubts],
      cta: "Terminar a encomenda",
    },
    checkout_3: {
      subject: "Se não te convencer, devolves",
      preheader: "14 dias para pensares, sem risco.",
      title: "Compra sem risco",
      body: [
        "**14 dias para a devolveres**, sem usar e na embalagem original.",
        "**Sai em 24 h** de Espanha e chega em poucos dias.",
        "**Comprimento à tua medida**: ajusta-se em casa com uma tesoura.",
      ],
      cta: "Terminar a encomenda",
    },
    checkout_4a: {
      subject: "{pct}% para terminares a tua encomenda",
      preheader: "{code}: menos {pct}% no que deixaste.",
      title: "Menos {pct}%",
      body: [
        "Se é a tua primeira encomenda na Paat Jumps, tens aqui {pct}% para a terminar:",
      ],
      cta: "Terminar a encomenda",
    },
    checkout_4b: {
      subject: "Podemos ajudar?",
      preheader: "Se tens alguma dúvida, nós respondemos.",
      title: "Podemos ajudar?",
      body: [
        "A tua encomenda ficou a meio. Se é por uma dúvida sobre o tipo de corda, a medida ou o envio, responde a este email e nós ajudamos-te.",
      ],
      cta: "Terminar a encomenda",
    },
    checkout_5: {
      subject: "Último aviso: {pct}% para esta encomenda",
      preheader: "É o último email que te enviamos sobre esta encomenda.",
      title: "Último aviso",
      body: [
        "Não te maçamos mais: é o último email sobre esta encomenda. O teu código continua válido para ela.",
      ],
      cta: "Terminar a encomenda",
    },
    cart_1: {
      subject: "Guardamos para ti?",
      preheader: "O que deixaste no carrinho continua aqui.",
      title: "Continua no teu carrinho",
      body: ["Está onde o deixaste. Quando quiseres, terminas num minuto."],
      after: [doubts],
      cta: "Terminar a encomenda",
    },
    cart_2: {
      subject: "Experimenta em casa sem risco",
      preheader: "Sai em 24 h e tens 14 dias para a devolver.",
      title: "Decide em casa",
      body: [
        "As fotos ajudam, mas uma corda percebe-se quando a tens na mão. Se não for o que esperavas:",
        "**14 dias para a devolveres**, sem usar e na embalagem original.",
        "**Sai em 24 h** de Espanha e chega em poucos dias.",
      ],
      cta: "Terminar a encomenda",
    },
    cart_3a: {
      subject: "O teu carrinho, com menos {pct}%",
      preheader: "{code}: {pct}% na tua primeira encomenda.",
      title: "Menos {pct}%",
      body: [
        "Se é a tua primeira encomenda na Paat Jumps, tens aqui {pct}% para a terminar:",
      ],
      cta: "Terminar a encomenda",
    },
    cart_3b: {
      subject: "Alguma dúvida com o teu carrinho?",
      preheader: "Se tens alguma dúvida, nós respondemos.",
      title: "Podemos ajudar?",
      body: [
        "O teu carrinho continua à espera. Se é por uma dúvida sobre o tipo de corda, a medida ou o envio, responde a este email e nós ajudamos-te.",
      ],
      cta: "Terminar a encomenda",
    },
    browse_1: {
      subject: "{product}",
      preheader: "Caso queiras voltar a dar uma vista de olhos.",
      title: "Boa escolha",
      body: ["Deixamos-ta aqui, caso queiras voltar a dar uma vista de olhos:"],
      cta: "Voltar a vê-la",
    },
    browse_2: {
      subject: "Segmentada ou PVC?",
      preheader: "Ajudamos-te a acertar à primeira.",
      title: "Acerta à primeira",
      body: [
        "**Segmentada** se estás a começar ou queres fazer truques: sentes onde vai a corda e o som marca-te o ritmo.",
        "**PVC** se procuras velocidade: saltos duplos, intervalos e sessões longas.",
        "A medida não é problema: todas se ajustam em casa com uma tesoura. E se continuas na dúvida, responde a este email e ajudamos-te.",
      ],
      cta: "Voltar a vê-la",
    },
    site_1: {
      subject: "Procuravas alguma coisa?",
      preheader: "Por onde começar na Paat Jumps.",
      title: "Procuravas alguma coisa?",
      body: [
        "Se não sabes por onde começar, temos dois tipos de corda. O que muda é a forma como saltas com cada uma:",
      ],
      after: [
        "Procuras algo em concreto? Responde a este email e ajudamos-te a escolher.",
      ],
      cta: "Ver todas as cordas",
    },
    post_1a: {
      subject: "Obrigado pela tua primeira encomenda",
      preheader: "Já estamos a tratar da tua encomenda.",
      title: "Obrigado pela confiança",
      body: [
        "Já estamos a tratar da tua encomenda. Quando sair, recebes um email com o seguimento.",
        "Se tiveres alguma dúvida sobre a encomenda ou a corda, responde a este email. Responde uma pessoa, não um bot.",
        "Vemo-nos a saltar.",
      ],
      cta: "Ver a loja",
    },
    post_1b: {
      subject: "Obrigado por voltares",
      preheader: "Repetires é o melhor que nos pode acontecer.",
      title: "Obrigado por voltares",
      body: [
        "Voltares a comprar-nos é o melhor que nos pode acontecer. Já estamos a tratar da tua encomenda e, quando sair, recebes um email com o seguimento.",
        "Qualquer coisa, já sabes: responde a este email.",
      ],
      cta: "Ver a loja",
    },
    post_2: {
      subject: "Ajusta a tua corda num minuto",
      preheader: "A medida, a técnica e como fazê-la durar.",
      title: "Põe-na à tua medida",
      body: [
        "**A medida.** Pisa o centro da corda com um pé: as pegas devem chegar-te à axila. Corta o que sobra aos poucos, com uma tesoura. Se estás a começar, deixa-a um pouco mais comprida.",
        "**A rotação.** Cotovelos junto ao corpo e roda com os pulsos, não com os braços. Saltos baixos: bastam uns dois centímetros.",
        "**O chão.** Melhor madeira, borracha ou um tapete. O asfalto rugoso desgasta qualquer corda.",
        "**Guardá-la.** Esticada ou em círculos largos, sem nós e longe do sol.",
      ],
      after: [
        "Alguma coisa não está bem com a tua? Responde a este email e resolvemos.",
      ],
    },
    post_3: {
      subject: "E se experimentares a outra?",
      preheader: "O que costuma vir depois da primeira corda.",
      title: "O que costuma vir a seguir",
      body: [
        "Muita gente acaba por ter as duas: a segmentada para o ritmo e os truques, a PVC para a velocidade. Caso te falte alguma:",
      ],
      cta: "Ver todas as cordas",
    },
    review_1: {
      subject: "Que tal a tua corda?",
      preheader: "Conta-nos num minuto.",
      title: "Que tal a tua corda?",
      body: [
        "Já tens a tua encomenda há uns dias e gostávamos de saber o que achas. É um minuto: escolhe as estrelas e conta-nos como está a correr.",
        "A tua opinião ajuda outras pessoas a escolher a corda delas, e a nós a melhorar.",
      ],
      after: ["Alguma coisa correu mal? Responde a este email e resolvemos."],
      cta: "Escrever a minha opinião",
    },
    review_2: {
      subject: "Dás-nos uma ajuda?",
      preheader: "Um minuto que faz muita diferença a uma marca pequena.",
      title: "Dás-nos uma ajuda?",
      body: [
        "Somos uma marca pequena e o que mais nos ajuda é saber como te estás a dar com o que compraste: do que gostas, o que mudavas e para que a usas.",
        "Duas frases chegam. Publicamo-la no site tal como está, seja boa ou má.",
      ],
      cta: "Escrever a minha opinião",
    },
    winback_1: {
      subject: "Há algum tempo que não saltamos juntos",
      preheader: "Dá uma vista de olhos às cordas.",
      title: "Há algum tempo que não saltamos juntos",
      body: [
        "Passaram alguns meses desde a tua última encomenda. Se a tua corda já pede substituta, ou te apetece outra cor, aqui tens as mais pedidas:",
      ],
      cta: "Ver todas as cordas",
    },
    winback_2: {
      subject: "Qual te falta?",
      preheader: "Segmentada, PVC ou as duas.",
      title: "Qual te falta?",
      body: ["Cada uma serve para uma coisa. Caso te falte alguma:"],
      after: [
        "E se procuras algo em concreto, responde a este email e dizemos-te qual te serve.",
      ],
      cta: "Ver todas as cordas",
    },
    winback_3: {
      subject: "Uma pergunta rápida",
      preheader: "Responde a este email, somos nós que lemos.",
      title: "Uma pergunta rápida",
      body: [
        "Há algum tempo que não nos compras e gostávamos de saber porquê.",
        "Não encontraste o que procuravas? Alguma coisa correu mal com a tua encomenda? Ou a tua corda continua como no primeiro dia?",
        "Responde a este email com o que quiseres, nem que seja uma linha. Somos nós que lemos e ajuda-nos a fazer melhor.",
        "Obrigado,\nA equipa da Paat Jumps",
      ],
    },
    back_in_stock: {
      subject: "Voltou: {product}",
      preheader: "A corda que nos pediste está disponível outra vez.",
      title: "Já cá está outra vez",
      body: [
        "Pediste-nos para te avisarmos e aqui estamos: a corda que querias voltou a ter stock.",
      ],
      after: [
        "Não a podemos reservar, por isso, se a queres, é melhor não esperar muito.",
      ],
      cta: "Quero esta",
    },
  },
};
