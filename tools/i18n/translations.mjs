// Contenido de Shopify por idioma (claves = locale de Shopify). El inglés no
// está aquí: lo gestionan Translate & Adapt y tools/seo/apply-seo.mjs.
// Los nombres de color concuerdan con «corda/corde» (femenino) y son también
// los valores del filtro «Color», así que cada uno debe ser único por idioma.

const COLORS = {
  Negra: {
    it: "nera",
    "pt-PT": "preta",
    fr: "noire",
    nl: "zwart",
    de: "schwarz",
  },
  Naranja: {
    it: "arancione",
    "pt-PT": "laranja",
    fr: "orange",
    nl: "oranje",
    de: "orange",
  },
  Rosa: { it: "rosa", "pt-PT": "rosa", fr: "rose", nl: "roze", de: "rosa" },
  Verde: {
    it: "verde",
    "pt-PT": "verde",
    fr: "verte",
    nl: "groen",
    de: "grün",
  },
  "Verde Manzana": {
    it: "verde mela",
    "pt-PT": "verde-maçã",
    fr: "vert pomme",
    nl: "appelgroen",
    de: "apfelgrün",
  },
  "Verde Bosque": {
    it: "verde bosco",
    "pt-PT": "verde-floresta",
    fr: "vert forêt",
    nl: "bosgroen",
    de: "waldgrün",
  },
  "Azul Cobalto": {
    it: "blu cobalto",
    "pt-PT": "azul-cobalto",
    fr: "bleu cobalt",
    nl: "kobaltblauw",
    de: "kobaltblau",
  },
  Magenta: {
    it: "magenta",
    "pt-PT": "magenta",
    fr: "magenta",
    nl: "magenta",
    de: "magenta",
  },
  Violeta: {
    it: "viola",
    "pt-PT": "violeta",
    fr: "violette",
    nl: "paars",
    de: "violett",
  },
  "Naranja y Negra": {
    it: "arancione e nera",
    "pt-PT": "laranja e preta",
    fr: "orange et noire",
    nl: "oranje-zwart",
    de: "orange-schwarz",
  },
  "Magenta y Negra": {
    it: "magenta e nera",
    "pt-PT": "magenta e preta",
    fr: "magenta et noire",
    nl: "magenta-zwart",
    de: "magenta-schwarz",
  },
  "Lima y Negra": {
    it: "lime e nera",
    "pt-PT": "lima e preta",
    fr: "lime et noire",
    nl: "limoengroen-zwart",
    de: "limette-schwarz",
  },
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const LOCALES = ["it", "pt-PT", "fr", "nl", "de"];

const html = (title, intro, items, outro) =>
  `<p><strong>${title}</strong> — ${intro}</p><ul>${items
    .map((item) => `<li>${item}</li>`)
    .join("")}</ul><p>${outro}</p>`;

const CONTENT = {
  it: {
    pvc: {
      title: (c) => `Corda per saltare PVC ${c}`,
      type: "Corda in PVC",
      seo: (t) =>
        `${t}: leggera e veloce per velocità, double under e freestyle. Fatta a mano in Spagna e regolabile in un minuto.`,
      body: (t) =>
        html(
          t,
          "velocità e controllo senza grovigli. Il cavo in PVC pieno gira fluido e resiste impatto dopo impatto, per allenarti veloce e senza scuse.",
          [
            "<strong>Cavo in PVC da ~5 mm</strong>: leggero e rapido nell'aria, perfetto per double under, HIIT, CrossFit, boxe e cardio.",
            "<strong>Impugnature nere opache</strong> con il logo Paat Jumps inciso: presa salda e buon equilibrio.",
            "<strong>Lunghezza regolabile</strong> in un minuto con un paio di forbici, su misura per te (adatta da ~1,50 m a ~2,00 m di altezza).",
            "<strong>Rotazione diretta</strong>, senza cuscinetti che si bloccano, con tappi che fissano bene il cavo.",
            "Include la <strong>sacca da trasporto Paat Jumps</strong>.",
          ],
          "Salta di più, pensa di meno.",
        ),
    },
    beaded: {
      title: (c) => `Corda per saltare beaded ${c}`,
      type: "Corda beaded",
      seo: (t) =>
        `${t}: perline in PVC su cavo spesso da 4 mm che danno il ritmo per imparare e fare trick. Fatta a mano in Spagna.`,
      body: (t) =>
        html(
          t,
          "il modo più facile per imparare a saltare. Le perline fanno «tic-tic-tic» ogni volta che la corda tocca terra: un metronomo naturale che insegna al tuo corpo quando saltare, così impari in pochi giorni.",
          [
            "<strong>Cavo spesso da 4 mm</strong> (contro i 2,5 mm di altre marche): più <strong>controllo</strong>, più <strong>durata</strong> e maggiore <strong>stabilità</strong> a ogni giro.",
            "<strong>Perline in PVC</strong> con il peso giusto e un feedback sonoro che dà il ritmo, senza grovigli.",
            "Ideale per <strong>iniziare</strong>, per il <strong>freestyle</strong> e per i trick; da principiante ad avanzato.",
            "<strong>Impugnature nere opache</strong> con il logo Paat Jumps inciso, resistenti agli urti.",
            "<strong>Lunghezza regolabile</strong> con le forbici in un minuto. Include la <strong>sacca Paat Jumps</strong>.",
          ],
          "Non tutte le corde sono uguali: lo spessore fa la differenza.",
        ),
    },
    collections: {
      "combas-segmentadas": {
        title: "Corde per saltare beaded",
        body_html:
          "<p>Corde progettate per il massimo controllo, con lo spessore e la qualità di cavo perfetti per trick e release. Fatte a mano in Spagna.</p>",
        meta_title: "Beaded rope: corde per saltare con perline",
        meta_description:
          "Beaded rope fatte a mano: perline in PVC su cavo da 4 mm per ritmo, controllo e trick. La corda per saltare più facile per imparare, fino al freestyle.",
      },
      "combas-pvc": {
        title: "Corde per saltare in PVC",
        body_html:
          "<p>Corde progettate per allenare la velocità e la tecnica di salto.</p>",
        meta_title: "Corde per saltare in PVC: velocità e freestyle",
        meta_description:
          "Corde per saltare in PVC leggere e veloci, fatte a mano in Spagna: ideali per velocità, double under e freestyle. Regolabili e resistenti. Spedizione rapida.",
      },
    },
    filters: {
      Disponibilidad: "Disponibilità",
      Precio: "Prezzo",
      Color: "Colore",
    },
    contact: "Contatti",
    qualityAlt:
      "Paat Jumps · cavo spesso da 4 mm contro i 2,5 mm di altre marche: più controllo, durata e stabilità",
  },
  "pt-PT": {
    pvc: {
      title: (c) => `Corda de saltar PVC ${c}`,
      type: "Corda de PVC",
      seo: (t) =>
        `${t}: leve e rápida para velocidade, duplos e freestyle. Feita à mão em Espanha e ajustável num minuto.`,
      body: (t) =>
        html(
          t,
          "velocidade e controlo sem enredos. O cabo de PVC maciço gira com fluidez e aguenta impacto após impacto, para treinares depressa e sem desculpas.",
          [
            "<strong>Cabo de PVC de ~5 mm</strong>: leve e veloz no ar, perfeito para duplos, HIIT, CrossFit, boxe e cardio.",
            "<strong>Pegas pretas mate</strong> com o logótipo Paat Jumps gravado: aderência firme e bom equilíbrio.",
            "<strong>Comprimento ajustável</strong> num minuto com uma tesoura, à tua medida (para alturas de ~1,50 m a ~2,00 m).",
            "<strong>Rotação direta</strong>, sem rolamentos que encravem, com tampas que seguram bem o cabo.",
            "Inclui <strong>saco de transporte Paat Jumps</strong>.",
          ],
          "Salta mais, pensa menos.",
        ),
    },
    beaded: {
      title: (c) => `Corda de saltar segmentada ${c}`,
      type: "Corda segmentada",
      seo: (t) =>
        `${t}: contas de PVC em corda grossa de 4 mm que marcam o ritmo para aprender e fazer truques. Feita à mão em Espanha.`,
      body: (t) =>
        html(
          t,
          "a forma mais fácil de aprender a saltar. As contas fazem «tic-tic-tic» cada vez que a corda toca no chão: um metrónomo natural que ensina ao teu corpo quando saltar, e assim aprendes em dias.",
          [
            "<strong>Corda grossa de 4 mm</strong> (face aos 2,5 mm de outras marcas): mais <strong>controlo</strong>, mais <strong>durabilidade</strong> e maior <strong>estabilidade</strong> em cada volta.",
            "<strong>Contas de PVC</strong> com o peso certo e feedback sonoro que marca o ritmo, sem enredos.",
            "Ideal para <strong>começar</strong>, para <strong>freestyle</strong> e para truques; de principiante a avançado.",
            "<strong>Pegas pretas mate</strong> com o logótipo Paat Jumps gravado, resistentes a impactos.",
            "<strong>Comprimento ajustável</strong> com uma tesoura num minuto. Inclui <strong>saco Paat Jumps</strong>.",
          ],
          "Nem todas as cordas são iguais: a espessura faz a diferença.",
        ),
    },
    collections: {
      "combas-segmentadas": {
        title: "Cordas de saltar segmentadas",
        body_html:
          "<p>Cordas concebidas para o máximo controlo, com a espessura e a qualidade de corda perfeitas para truques e lançamentos. Feitas à mão em Espanha.</p>",
        meta_title: "Cordas de saltar segmentadas (beaded ropes)",
        meta_description:
          "Cordas de saltar segmentadas (beaded ropes) feitas à mão: contas de PVC em corda de 4 mm para ritmo, controlo e truques. De principiante a freestyle.",
      },
      "combas-pvc": {
        title: "Cordas de saltar PVC",
        body_html:
          "<p>Cordas concebidas para treinar a velocidade e a técnica de salto.</p>",
        meta_title: "Cordas de saltar PVC: velocidade e freestyle",
        meta_description:
          "Cordas de saltar de PVC leves e rápidas, feitas à mão em Espanha: ideais para velocidade, duplos e freestyle. Ajustáveis e duradouras. Envio rápido.",
      },
    },
    filters: {
      Disponibilidad: "Disponibilidade",
      Precio: "Preço",
      Color: "Cor",
    },
    contact: "Contacto",
    qualityAlt:
      "Paat Jumps · corda grossa de 4 mm face aos 2,5 mm de outras marcas: mais controlo, durabilidade e estabilidade",
  },
  fr: {
    pvc: {
      title: (c) => `Corde à sauter PVC ${c}`,
      type: "Corde en PVC",
      seo: (t) =>
        `${t} : légère et rapide pour la vitesse, les double unders et le freestyle. Faite main en Espagne, réglable en une minute.`,
      body: (t) =>
        html(
          t,
          "vitesse et contrôle, sans nœuds. Le câble en PVC plein tourne avec fluidité et encaisse impact après impact, pour vous entraîner vite et sans excuses.",
          [
            "<strong>Câble en PVC de ~5 mm</strong> : léger et rapide dans l'air, parfait pour les double unders, le HIIT, le CrossFit, la boxe et le cardio.",
            "<strong>Poignées noir mat</strong> avec le logo Paat Jumps gravé : prise ferme et bon équilibre.",
            "<strong>Longueur réglable</strong> en une minute avec des ciseaux, à votre mesure (pour des tailles de ~1,50 m à ~2,00 m).",
            "<strong>Rotation directe</strong>, sans roulements qui se bloquent, avec des embouts qui maintiennent bien le câble.",
            "<strong>Sac de transport Paat Jumps</strong> inclus.",
          ],
          "Sautez plus, réfléchissez moins.",
        ),
    },
    beaded: {
      title: (c) => `Corde à sauter perlée ${c}`,
      type: "Corde perlée",
      seo: (t) =>
        `${t} : des perles en PVC sur une corde épaisse de 4 mm qui donnent le rythme pour apprendre. Faite main en Espagne.`,
      body: (t) =>
        html(
          t,
          "la façon la plus simple d'apprendre à sauter. Les perles font « tic-tic-tic » chaque fois que la corde touche le sol : un métronome naturel qui apprend à votre corps quand sauter. Vous progressez en quelques jours.",
          [
            "<strong>Corde épaisse de 4 mm</strong> (contre 2,5 mm chez d'autres marques) : plus de <strong>contrôle</strong>, plus de <strong>durabilité</strong> et une meilleure <strong>stabilité</strong> à chaque tour.",
            "<strong>Perles en PVC</strong> au poids juste, avec un retour sonore qui marque le rythme, sans nœuds.",
            "Idéale pour <strong>débuter</strong>, pour le <strong>freestyle</strong> et pour les figures ; du débutant au confirmé.",
            "<strong>Poignées noir mat</strong> avec le logo Paat Jumps gravé, résistantes aux chocs.",
            "<strong>Longueur réglable</strong> avec des ciseaux en une minute. <strong>Sac Paat Jumps</strong> inclus.",
          ],
          "Toutes les cordes ne se valent pas : l'épaisseur fait la différence.",
        ),
    },
    collections: {
      "combas-segmentadas": {
        title: "Cordes à sauter perlées",
        body_html:
          "<p>Des cordes conçues pour un contrôle maximal, avec l'épaisseur et la qualité de corde parfaites pour les figures et les lâchers. Faites main en Espagne.</p>",
        meta_title: "Cordes à sauter perlées (beaded ropes)",
        meta_description:
          "Cordes à sauter perlées faites main : des perles en PVC sur une corde de 4 mm pour le rythme, le contrôle et les figures. Du débutant au freestyle.",
      },
      "combas-pvc": {
        title: "Cordes à sauter PVC",
        body_html:
          "<p>Des cordes conçues pour travailler la vitesse et la technique de saut.</p>",
        meta_title: "Cordes à sauter PVC : vitesse et freestyle",
        meta_description:
          "Cordes à sauter en PVC légères et rapides, faites main en Espagne : idéales pour la vitesse, les double unders et le freestyle. Réglables et durables.",
      },
    },
    filters: {
      Disponibilidad: "Disponibilité",
      Precio: "Prix",
      Color: "Couleur",
    },
    contact: "Contact",
    qualityAlt:
      "Paat Jumps · corde épaisse de 4 mm contre 2,5 mm chez d'autres marques : plus de contrôle, de durabilité et de stabilité",
  },
  nl: {
    pvc: {
      title: (c) => `PVC springtouw ${c}`,
      type: "PVC springtouw",
      seo: (t) =>
        `${t}: licht en snel voor speed, double unders en freestyle. Met de hand gemaakt in Spanje en in één minuut op maat.`,
      body: (t) =>
        html(
          t,
          "snelheid en controle zonder knopen. Het massieve PVC-koord draait soepel en kan klap na klap hebben, zodat je snel en zonder excuses traint.",
          [
            "<strong>PVC-koord van ~5 mm</strong>: licht en snel door de lucht, perfect voor double unders, HIIT, CrossFit, boksen en cardio.",
            "<strong>Matzwarte handvatten</strong> met gegraveerd Paat Jumps-logo: stevige grip en een goede balans.",
            "<strong>Verstelbare lengte</strong> in één minuut met een schaar, op jouw maat (geschikt voor ~1,50 m tot ~2,00 m lichaamslengte).",
            "<strong>Directe rotatie</strong>, zonder lagers die vastlopen, met doppen die het koord goed vasthouden.",
            "Inclusief <strong>Paat Jumps-draagtas</strong>.",
          ],
          "Meer springen, minder denken.",
        ),
    },
    beaded: {
      title: (c) => `Beaded springtouw ${c}`,
      type: "Beaded springtouw",
      seo: (t) =>
        `${t}: PVC-kralen op een dik koord van 4 mm die het ritme aangeven om te leren en tricks te doen. Handgemaakt in Spanje.`,
      body: (t) =>
        html(
          t,
          "de makkelijkste manier om te leren springen. De kralen maken „tik-tik-tik” elke keer dat het touw de grond raakt: een natuurlijke metronoom die je lichaam leert wanneer je moet springen. Zo leer je het in een paar dagen.",
          [
            "<strong>Dik koord van 4 mm</strong> (tegenover 2,5 mm bij andere merken): meer <strong>controle</strong>, een langere <strong>levensduur</strong> en meer <strong>stabiliteit</strong> bij elke omwenteling.",
            "<strong>PVC-kralen</strong> met precies het juiste gewicht en geluid dat het ritme aangeeft, zonder knopen.",
            "Ideaal om te <strong>beginnen</strong>, voor <strong>freestyle</strong> en voor tricks; van beginner tot gevorderd.",
            "<strong>Matzwarte handvatten</strong> met gegraveerd Paat Jumps-logo, bestand tegen stoten.",
            "<strong>Verstelbare lengte</strong> met een schaar in één minuut. Inclusief <strong>Paat Jumps-tas</strong>.",
          ],
          "Niet elk springtouw is hetzelfde: de dikte maakt het verschil.",
        ),
    },
    collections: {
      "combas-segmentadas": {
        title: "Beaded springtouwen",
        body_html:
          "<p>Springtouwen ontworpen voor maximale controle, met de perfecte dikte en koordkwaliteit voor tricks en releases. Met de hand gemaakt in Spanje.</p>",
        meta_title: "Beaded ropes: springtouwen met kralen",
        meta_description:
          "Handgemaakte beaded ropes: PVC-kralen op een koord van 4 mm voor ritme, controle en tricks. Het makkelijkste springtouw om mee te leren, tot aan freestyle.",
      },
      "combas-pvc": {
        title: "PVC springtouwen",
        body_html:
          "<p>Springtouwen ontworpen om je snelheid en springtechniek te trainen.</p>",
        meta_title: "PVC springtouwen voor speed en freestyle",
        meta_description:
          "Lichte, snelle PVC springtouwen, met de hand gemaakt in Spanje: ideaal voor snelheid, double unders en freestyle. Verstelbaar en duurzaam. Snelle verzending.",
      },
    },
    filters: {
      Disponibilidad: "Beschikbaarheid",
      Precio: "Prijs",
      Color: "Kleur",
    },
    contact: "Contact",
    qualityAlt:
      "Paat Jumps · dik koord van 4 mm tegenover 2,5 mm bij andere merken: meer controle, levensduur en stabiliteit",
  },
  de: {
    pvc: {
      title: (c) => `PVC-Springseil ${c}`,
      type: "PVC-Springseil",
      seo: (t) =>
        `${t}: leicht und schnell für Speed, Double Unders und Freestyle. Handgefertigt in Spanien, in einer Minute angepasst.`,
      body: (t) =>
        html(
          t,
          "Tempo und Kontrolle ohne Verheddern. Das massive PVC-Seil dreht flüssig und hält Aufprall um Aufprall stand, damit du schnell und ohne Ausreden trainierst.",
          [
            "<strong>PVC-Seil mit ~5 mm</strong>: leicht und schnell in der Luft, perfekt für Double Unders, HIIT, CrossFit, Boxen und Cardio.",
            "<strong>Mattschwarze Griffe</strong> mit eingraviertem Paat-Jumps-Logo: fester Halt und gute Balance.",
            "<strong>Verstellbare Länge</strong> in einer Minute mit einer Schere, passend für dich (für ~1,50 m bis ~2,00 m Körpergröße).",
            "<strong>Direkte Drehung</strong>, ohne Lager, die klemmen, mit Kappen, die das Seil sicher halten.",
            "Inklusive <strong>Paat-Jumps-Tragebeutel</strong>.",
          ],
          "Mehr springen, weniger denken.",
        ),
    },
    beaded: {
      title: (c) => `Beaded Springseil ${c}`,
      type: "Beaded Springseil",
      seo: (t) =>
        `${t}: PVC-Perlen auf dickem 4-mm-Seil geben den Rhythmus zum Lernen und für Tricks vor. Handgefertigt in Spanien.`,
      body: (t) =>
        html(
          t,
          "der einfachste Weg, Seilspringen zu lernen. Die Perlen machen jedes Mal „tick-tick-tick“, wenn das Seil den Boden berührt: ein natürliches Metronom, das deinem Körper beibringt, wann er springen muss. So lernst du es in wenigen Tagen.",
          [
            "<strong>Dickes 4-mm-Seil</strong> (statt 2,5 mm bei anderen Marken): mehr <strong>Kontrolle</strong>, längere <strong>Haltbarkeit</strong> und mehr <strong>Stabilität</strong> bei jeder Umdrehung.",
            "<strong>PVC-Perlen</strong> mit genau dem richtigen Gewicht und einem Klang, der den Rhythmus vorgibt, ohne Verheddern.",
            "Ideal für den <strong>Einstieg</strong>, für <strong>Freestyle</strong> und für Tricks; vom Anfänger bis zum Fortgeschrittenen.",
            "<strong>Mattschwarze Griffe</strong> mit eingraviertem Paat-Jumps-Logo, stoßfest.",
            "<strong>Verstellbare Länge</strong> mit einer Schere in einer Minute. Inklusive <strong>Paat-Jumps-Beutel</strong>.",
          ],
          "Springseil ist nicht gleich Springseil: Die Dicke macht den Unterschied.",
        ),
    },
    collections: {
      "combas-segmentadas": {
        title: "Beaded Springseile",
        body_html:
          "<p>Springseile für maximale Kontrolle, mit der perfekten Dicke und Seilqualität für Tricks und Releases. Handgefertigt in Spanien.</p>",
        meta_title: "Beaded Ropes: Springseile mit Perlen",
        meta_description:
          "Handgefertigte Beaded Ropes: PVC-Perlen auf 4-mm-Seil für Rhythmus, Kontrolle und Tricks. Das Springseil, mit dem du am leichtesten lernst, bis zum Freestyle.",
      },
      "combas-pvc": {
        title: "PVC-Springseile",
        body_html:
          "<p>Springseile, mit denen du Tempo und Sprungtechnik trainierst.</p>",
        meta_title: "PVC-Springseile für Speed und Freestyle",
        meta_description:
          "Leichte, schnelle PVC-Springseile, handgefertigt in Spanien: ideal für Speed, Double Unders und Freestyle. Verstellbar und langlebig. Schneller Versand.",
      },
    },
    filters: {
      Disponibilidad: "Verfügbarkeit",
      Precio: "Preis",
      Color: "Farbe",
    },
    contact: "Kontakt",
    qualityAlt:
      "Paat Jumps · dickes 4-mm-Seil statt 2,5 mm bei anderen Marken: mehr Kontrolle, Haltbarkeit und Stabilität",
  },
};

// En alemán el color va en mayúscula, también en los bicolores
// («Springseil Orange-Schwarz»).
const inTitle = (locale, color) =>
  locale === "de" ? color.split("-").map(cap).join("-") : color;

export const colorLabel = (locale, colorEs) => {
  const color = COLORS[colorEs]?.[locale];
  return color ? cap(inTitle(locale, color)) : null;
};

export const collectionCopy = (locale, handle) =>
  CONTENT[locale].collections[handle];
export const filterLabel = (locale, labelEs) =>
  CONTENT[locale].filters[labelEs];
export const contactTitle = (locale) => CONTENT[locale].contact;

// title / body_html / product_type / meta_description de un producto, o null si
// su color no está en la tabla. `alt(altEs)` traduce el alt de sus fotos.
export function productCopy(locale, handle, colorEs) {
  const color = COLORS[colorEs]?.[locale];
  const family = handle.startsWith("comba-pvc") ? "pvc" : "beaded";
  if (!color) return null;
  const copy = CONTENT[locale][family];
  const title = copy.title(inTitle(locale, color));
  return {
    fields: {
      title,
      body_html: copy.body(title),
      product_type: copy.type,
      meta_description: copy.seo(title),
    },
    alt(altEs) {
      if (/2,5 mm/.test(altEs)) return CONTENT[locale].qualityAlt;
      const n = altEs.match(/\((\d+)\)$/);
      return n ? `${title} (${n[1]})` : null;
    },
  };
}
