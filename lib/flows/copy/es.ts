import type { FlowCopy } from "./types";

// Español: fuente de verdad. Los demás idiomas siguen este fichero.
const doubts =
  "¿Alguna duda con la comba o el envío? Responde a este email y te contestamos nosotros.";

export const es: FlowCopy = {
  common: {
    tagline: "Combas hechas a mano",
    units: "ud.",
    total: "Total",
    shipping: "Envío en 24/48 h, gratis en Península y Baleares desde 35 €.",
    shippingFree: "A Península y Baleares, este pedido va con envío gratis.",
    returns: "14 días para devolverla si no te convence.",
    codeAuto:
      "Entra desde el botón y se aplica solo. También puedes escribirlo en el checkout. Vale con los packs, pero no con otros códigos.",
    beaded: "Combas segmentadas",
    beadedText: "Peso y ritmo. Para aprender y para freestyle.",
    pvc: "Combas PVC",
    pvcText: "Ligeras y rápidas. Para dobles y para entrenar.",
    reason: "Recibes este email porque te suscribiste en paatjumps.com.",
    reasonStock:
      "Recibes este email porque nos pediste que te avisáramos en paatjumps.com.",
    unsubscribe: "Darme de baja",
  },
  emails: {
    welcome_1: {
      subject: "Ya estás dentro: aquí tienes tu {pct}%",
      preheader: "Código {code} para tu primera compra.",
      title: "Ya estás dentro",
      body: [
        "Gracias por apuntarte. En Paat Jumps montamos a mano, en España, las combas que nos habría gustado tener cuando empezamos.",
        "Como te prometimos, aquí tienes tu {pct}% para la primera compra:",
      ],
      cta: "Usar mi {pct}%",
    },
    welcome_1b: {
      subject: "¿Se te pasó? Tu {pct}% sigue aquí",
      preheader: "{code}: {pct}% en tu primera compra.",
      title: "Tu {pct}% sigue aquí",
      body: [
        "Te lo mandamos ayer, por si se quedó perdido en la bandeja de entrada. Es para tu primera compra en Paat Jumps:",
      ],
      cta: "Usar mi {pct}%",
    },
    welcome_2: {
      subject: "Las combas que más se llevan",
      preheader: "Si no sabes por dónde empezar, empieza por aquí.",
      title: "Las que más se llevan",
      body: [
        "Si no sabes por dónde empezar, estas son las combas que más nos piden:",
      ],
      after: [
        "Recuerda que con **{code}** tienes un {pct}% en tu primera compra.",
      ],
      cta: "Ver todas las combas",
    },
    welcome_3: {
      subject: "Por qué hacemos combas",
      preheader:
        "Más de seis años saltando, y lo que aprendimos por el camino.",
      title: "Más de seis años saltando",
      body: [
        "Paat Jumps nace de más de seis años de pasión por la comba: de aprender, de mejorar y de ayudar a miles de personas a descubrir este deporte.",
        "No todas las combas son iguales. Las nuestras llevan cuerda gruesa, de **4 mm o más**, cuando lo habitual son 2,5: pesan lo justo, giran estables y aguantan.",
        "Cada una se monta a mano en España.",
      ],
      cta: "Conocer las combas",
    },
    welcome_4: {
      subject: "Cómo elegir tu comba en 3 pasos",
      preheader: "Qué tipo te va mejor y a qué medida cortarla.",
      title: "Acierta a la primera",
      body: [
        "**1. Elige el tipo.** Si estás empezando o quieres hacer trucos, segmentada: el peso y el sonido de las cuentas te marcan el ritmo. Si buscas velocidad y dobles, PVC.",
        "**2. Mide.** Pisa el centro de la cuerda con un pie y sube los mangos. Tienen que llegarte a la altura de las axilas. Si estás empezando, déjala un poco más larga.",
        "**3. Corta.** Todas llegan largas y se ajustan con unas tijeras en un minuto. Corta poco a poco: quitar se puede, añadir no.",
      ],
      after: [
        "¿Dudas entre dos? Responde a este email, cuéntanos cómo entrenas y te decimos cuál.",
      ],
      cta: "Elegir mi comba",
    },
    welcome_5: {
      subject: "Tu {pct}% sigue activo",
      preheader: "¿Segmentada o PVC? Con un {pct}% menos, las dos.",
      title: "¿Cuál va contigo?",
      body: ["Tu código **{code}** sigue esperando. Elige por dónde empezar:"],
      cta: "Usar mi {pct}%",
    },
    welcome_6: {
      subject: "Envíos y devoluciones, sin sorpresas",
      preheader: "Sale en 24 h y tienes 14 días para devolverla.",
      title: "Compra con calma",
      body: [
        "**Sale en 24 h.** A Península y Baleares llega en 24/48 h.",
        "**Envío gratis** a Península y Baleares desde 35 €. A Canarias, Ceuta, Melilla y el resto de la UE, desde 100 €.",
        "**14 días para devolverla**, sin usar y en su embalaje original.",
        "**Una persona al otro lado.** Si necesitas algo, responde a este email.",
      ],
      after: ["Y tu {pct}% de bienvenida sigue activo con **{code}**."],
      cta: "Ir a la tienda",
    },
    welcome_7: {
      subject: "Último aviso: tu {pct}% de bienvenida",
      preheader: "Es el último email que te mandamos sobre tu código.",
      title: "Último aviso",
      body: [
        "No te damos más la lata con esto: es el último email sobre tu código de bienvenida.",
      ],
      after: [
        "A partir de ahora te escribiremos cuando haya algo que contar: combas nuevas, trucos y promociones.",
      ],
      cta: "Usar mi {pct}%",
    },
    welcome_resend: {
      subject: "Aquí tienes tu {pct}% otra vez",
      preheader: "Tu código {code}, por si lo habías perdido.",
      title: "Tu {pct}%, otra vez",
      body: [
        "Nos has vuelto a pedir el código y aquí lo tienes. Ya estabas en la lista, así que no hace falta que hagas nada más. Es para tu primera compra:",
      ],
      after: [doubts],
      cta: "Usar mi {pct}%",
    },
    checkout_1: {
      subject: "Tu pedido te está esperando",
      preheader: "Lo guardamos tal y como lo dejaste.",
      title: "Te has dejado esto",
      body: [
        "Lo guardamos tal y como lo dejaste. Cuando quieras, lo terminas en un minuto.",
      ],
      after: [doubts],
      cta: "Terminar mi pedido",
    },
    checkout_2: {
      subject: "Buena elección",
      preheader: "Lo que te llevas y por qué te va a durar.",
      title: "Buena elección",
      body: [
        "Cuerda de 4 mm o más en lugar de los 2,5 habituales, mangos con agarre firme y montaje a mano en España. Está hecha para saltar mucho con ella, y viene con su bolsa para llevarla donde quieras.",
      ],
      after: [doubts],
      cta: "Terminar mi pedido",
    },
    checkout_3: {
      subject: "Si no te convence, la devuelves",
      preheader: "14 días para pensártelo, sin riesgo.",
      title: "Compra sin riesgo",
      body: [
        "**14 días para devolverla**, sin usar y en su embalaje original.",
        "**Sale en 24 h** y a Península y Baleares llega en 24/48 h.",
        "**Longitud a tu medida**: se ajusta en casa con unas tijeras.",
      ],
      cta: "Terminar mi pedido",
    },
    checkout_4a: {
      subject: "Un {pct}% para terminar tu pedido",
      preheader: "{code}: un {pct}% menos en lo que te dejaste.",
      title: "Un {pct}% menos",
      body: [
        "Si es tu primera compra en Paat Jumps, te dejamos un {pct}% para este pedido:",
      ],
      cta: "Terminar mi pedido",
    },
    checkout_4b: {
      subject: "¿Te echamos una mano?",
      preheader: "Si dudas con algo, te respondemos nosotros.",
      title: "¿Te echamos una mano?",
      body: [
        "Tu pedido sigue a medias. Si es por una duda con el tipo de comba, la medida o el envío, responde a este email y te contestamos nosotros.",
      ],
      cta: "Terminar mi pedido",
    },
    checkout_5: {
      subject: "Último aviso: tu {pct}% para este pedido",
      preheader: "Es el último email que te mandamos sobre este pedido.",
      title: "Último aviso",
      body: [
        "No te damos más la lata: es el último email sobre este pedido. Tu código sigue valiendo para él.",
      ],
      cta: "Terminar mi pedido",
    },
    cart_1: {
      subject: "¿Te lo guardamos?",
      preheader: "Lo que dejaste en el carrito sigue aquí.",
      title: "Sigue en tu carrito",
      body: [
        "Lo tienes donde lo dejaste. Cuando quieras, terminas en un minuto.",
      ],
      after: [doubts],
      cta: "Terminar mi pedido",
    },
    cart_2: {
      subject: "Pruébala en casa sin riesgo",
      preheader: "Sale en 24 h y tienes 14 días para devolverla.",
      title: "Decídelo en casa",
      body: [
        "Las fotos ayudan, pero una comba se entiende cuando la tienes en la mano. Si al verla no es lo que esperabas:",
        "**14 días para devolverla**, sin usar y en su embalaje original.",
        "**Sale en 24 h** y a Península y Baleares llega en 24/48 h.",
      ],
      cta: "Terminar mi pedido",
    },
    cart_3a: {
      subject: "Tu carrito, con un {pct}% menos",
      preheader: "{code}: un {pct}% en tu primera compra.",
      title: "Un {pct}% menos",
      body: [
        "Si es tu primera compra en Paat Jumps, te dejamos un {pct}% para este pedido:",
      ],
      cta: "Terminar mi pedido",
    },
    cart_3b: {
      subject: "¿Alguna duda con tu carrito?",
      preheader: "Si dudas con algo, te respondemos nosotros.",
      title: "¿Te echamos una mano?",
      body: [
        "Tu carrito sigue esperando. Si es por una duda con el tipo de comba, la medida o el envío, responde a este email y te contestamos nosotros.",
      ],
      cta: "Terminar mi pedido",
    },
    browse_1: {
      subject: "{product}",
      preheader: "Por si quieres volver a echarle un ojo.",
      title: "Buena elección",
      body: ["Te la dejamos aquí, por si quieres volver a echarle un ojo:"],
      cta: "Volver a verla",
    },
    browse_2: {
      subject: "¿Dudas entre segmentada y PVC?",
      preheader: "Te ayudamos a acertar a la primera.",
      title: "Acierta a la primera",
      body: [
        "**Segmentada** si estás empezando o quieres hacer trucos: notas dónde va la cuerda y el sonido te marca el ritmo.",
        "**PVC** si buscas velocidad: dobles, intervalos y sesiones largas.",
        "La medida no es problema: todas se ajustan en casa con unas tijeras. Y si sigues dudando, responde a este email y te ayudamos.",
      ],
      cta: "Volver a verla",
    },
    site_1: {
      subject: "¿Buscabas algo?",
      preheader: "Por dónde empezar en Paat Jumps.",
      title: "¿Buscabas algo?",
      body: [
        "Si no sabes por dónde empezar, tenemos dos tipos de comba. Lo que cambia es cómo saltas con cada una:",
      ],
      after: [
        "¿Buscas algo concreto? Responde a este email y te ayudamos a elegir.",
      ],
      cta: "Ver todas las combas",
    },
    post_1a: {
      subject: "Gracias por tu primera compra",
      preheader: "Tu pedido ya está en marcha.",
      title: "Gracias por confiar en nosotros",
      body: [
        "Tu pedido ya está en marcha. Cuando salga te llegará un email con el seguimiento.",
        "Si tienes cualquier duda con el pedido o con la comba, responde a este email. Contesta una persona, no un bot.",
        "Nos vemos saltando.",
      ],
      cta: "Ver la tienda",
    },
    post_1b: {
      subject: "Gracias por volver",
      preheader: "Que repitas es lo mejor que nos puede pasar.",
      title: "Gracias por volver",
      body: [
        "Que vuelvas a comprarnos es lo mejor que nos puede pasar. Tu pedido ya está en marcha y cuando salga te llegará un email con el seguimiento.",
        "Cualquier cosa, ya sabes: responde a este email.",
      ],
      cta: "Ver la tienda",
    },
    post_2: {
      subject: "Ajusta tu comba en un minuto",
      preheader: "La medida, el agarre y cómo hacer que dure.",
      title: "Ponla a tu medida",
      body: [
        "**La medida.** Pisa el centro de la cuerda con un pie: los mangos deben llegarte a las axilas. Corta lo que sobre poco a poco, con unas tijeras. Si estás empezando, déjala algo más larga.",
        "**El giro.** Los codos cerca del cuerpo y que giren las muñecas, no los brazos. Saltos bajos: con un par de centímetros basta.",
        "**El suelo.** Mejor madera, goma o una esterilla. El asfalto rugoso desgasta cualquier cuerda.",
        "**Guardarla.** Estirada o en círculos amplios, sin nudos y lejos del sol.",
      ],
      after: [
        "¿Algo no va bien con la tuya? Responde a este email y lo vemos.",
      ],
    },
    post_3: {
      subject: "¿Y si pruebas la otra?",
      preheader: "Lo que suele venir después de la primera comba.",
      title: "Lo que suele venir después",
      body: [
        "Mucha gente acaba teniendo las dos: la segmentada para el ritmo y los trucos, la PVC para la velocidad. Por si te falta alguna:",
      ],
      cta: "Ver todas las combas",
    },
    review_1: {
      subject: "¿Qué tal tu comba?",
      preheader: "Cuéntanoslo en un minuto.",
      title: "¿Qué tal tu comba?",
      body: [
        "Ya llevas unos días con tu pedido y nos gustaría saber qué te parece. Es un minuto: elige las estrellas y cuéntanos cómo te va.",
        "Tu opinión ayuda a otras personas a elegir su comba, y a nosotros a mejorar.",
      ],
      after: ["¿Algo no ha ido bien? Responde a este email y lo arreglamos."],
      cta: "Escribir mi opinión",
    },
    review_2: {
      subject: "¿Nos echas una mano?",
      preheader: "Un minuto que a una marca pequeña le cambia mucho.",
      title: "¿Nos echas una mano?",
      body: [
        "Somos una marca pequeña y lo que más nos ayuda es saber cómo te va con lo que compraste: qué te gusta, qué cambiarías y para qué la usas.",
        "Con un par de frases nos vale. La publicamos en la web tal cual, sea buena o mala.",
      ],
      cta: "Escribir mi opinión",
    },
    winback_1: {
      subject: "Hace tiempo que no saltamos juntos",
      preheader: "Échale un ojo a las combas.",
      title: "Hace tiempo que no saltamos juntos",
      body: [
        "Han pasado unos meses desde tu última compra. Si tu comba ya pide relevo, o te apetece otro color, aquí tienes las que más se llevan:",
      ],
      cta: "Ver todas las combas",
    },
    winback_2: {
      subject: "¿Cuál te falta?",
      preheader: "Segmentada, PVC o las dos.",
      title: "¿Cuál te falta?",
      body: ["Cada una sirve para una cosa. Por si te falta alguna:"],
      after: [
        "Y si buscas algo concreto, responde a este email y te decimos cuál te encaja.",
      ],
      cta: "Ver todas las combas",
    },
    winback_3: {
      subject: "Una pregunta rápida",
      preheader: "Contesta a este email, lo leemos nosotros.",
      title: "Una pregunta rápida",
      body: [
        "Hace tiempo que no nos compras y nos gustaría saber por qué.",
        "¿No encontraste lo que buscabas? ¿Algo no fue bien con tu pedido? ¿O simplemente tu comba sigue como el primer día?",
        "Contesta a este email con lo que sea, aunque sea una línea. Lo leemos nosotros y nos ayuda a hacerlo mejor.",
        "Gracias,\nEl equipo de Paat Jumps",
      ],
    },
    back_in_stock: {
      subject: "Ha vuelto: {product}",
      preheader: "La comba que nos pediste ya está disponible otra vez.",
      title: "Ya está aquí otra vez",
      body: [
        "Nos pediste que te avisáramos y aquí estamos: vuelve a haber stock de la comba que querías.",
      ],
      after: [
        "No podemos reservarla, así que si la quieres, mejor no esperar mucho.",
      ],
      cta: "La quiero",
    },
  },
};
