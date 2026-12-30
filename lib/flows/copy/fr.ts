import type { FlowCopy } from "./types";

const doubts =
  "Une question sur la corde ou la livraison ? Répondez à cet email, nous vous répondrons nous-mêmes.";

export const fr: FlowCopy = {
  common: {
    tagline: "Cordes faites à la main",
    units: "pcs",
    total: "Total",
    shipping: "Livraison offerte dans l'UE dès 100 € d'achat.",
    shippingFree: "La livraison de votre commande est déjà offerte.",
    returns: "14 jours pour la renvoyer si elle ne vous convient pas.",
    codeAuto:
      "Passez par le bouton et il s'applique tout seul. Vous pouvez aussi le saisir lors du paiement. Valable avec les packs, mais pas avec d'autres codes.",
    beaded: "Cordes perlées",
    beadedText: "Du poids et du rythme. Pour apprendre et pour le freestyle.",
    pvc: "Cordes en PVC",
    pvcText: "Légères et rapides. Pour les doubles et l'entraînement.",
    reason:
      "Vous recevez cet email car vous vous êtes inscrit sur paatjumps.com.",
    reasonStock:
      "Vous recevez cet email car vous nous avez demandé une alerte de stock sur paatjumps.com.",
    unsubscribe: "Me désinscrire",
  },
  emails: {
    welcome_1: {
      subject: "C'est fait : voici vos {pct} %",
      preheader: "Code {code} pour votre première commande.",
      title: "C'est fait",
      body: [
        "Merci pour votre inscription. Chez Paat Jumps, nous assemblons à la main, en Espagne, les cordes que nous aurions aimé avoir à nos débuts.",
        "Comme promis, voici {pct} % pour votre première commande :",
      ],
      cta: "Utiliser mes {pct} %",
    },
    welcome_1b: {
      subject: "Passé inaperçu ? Vos {pct} % sont toujours là",
      preheader: "{code} : {pct} % sur votre première commande.",
      title: "Vos {pct} % sont toujours là",
      body: [
        "Nous vous l'avons envoyé hier, mais il s'est peut-être perdu dans votre boîte mail. Il est valable sur votre première commande chez Paat Jumps :",
      ],
      cta: "Utiliser mes {pct} %",
    },
    welcome_2: {
      subject: "Les cordes les plus demandées",
      preheader: "Vous ne savez pas par où commencer ? Commencez ici.",
      title: "Les plus demandées",
      body: [
        "Si vous ne savez pas par où commencer, voici les cordes que l'on nous demande le plus :",
      ],
      after: [
        "Pour rappel, **{code}** vous donne {pct} % sur votre première commande.",
      ],
      cta: "Voir toutes les cordes",
    },
    welcome_3: {
      subject: "Pourquoi nous faisons des cordes",
      preheader: "Plus de six ans à sauter, et ce que nous avons appris.",
      title: "Plus de six ans à sauter",
      body: [
        "Paat Jumps est née de plus de six ans de passion pour la corde à sauter : apprendre, progresser et aider des milliers de personnes à découvrir ce sport.",
        "Toutes les cordes ne se valent pas. Les nôtres ont un câble épais, de **4 mm ou plus**, contre 2,5 d'habitude : elles ont le bon poids, tournent de façon stable et durent.",
        "Chacune est assemblée à la main en Espagne.",
      ],
      cta: "Découvrir les cordes",
    },
    welcome_4: {
      subject: "Choisir sa corde en 3 étapes",
      preheader: "Quel type vous convient et à quelle longueur la couper.",
      title: "Bien choisir du premier coup",
      body: [
        "**1. Choisissez le type.** Si vous débutez ou voulez faire des figures, la perlée : le poids et le son des perles donnent le rythme. Pour la vitesse et les doubles, le PVC.",
        "**2. Mesurez.** Posez un pied au milieu de la corde et remontez les poignées : elles doivent arriver à l'aisselle. Si vous débutez, laissez-la un peu plus longue.",
        "**3. Coupez.** Elles arrivent toutes longues et s'ajustent aux ciseaux en une minute. Coupez petit à petit : on peut toujours raccourcir, jamais rallonger.",
      ],
      after: [
        "Vous hésitez entre deux cordes ? Répondez à cet email en nous expliquant comment vous vous entraînez et nous vous dirons laquelle prendre.",
      ],
      cta: "Choisir ma corde",
    },
    welcome_5: {
      subject: "Vos {pct} % sont toujours actifs",
      preheader: "Perlée ou PVC ? Les deux à −{pct} %.",
      title: "Laquelle est faite pour vous ?",
      body: [
        "Votre code **{code}** vous attend toujours. Par où voulez-vous commencer ?",
      ],
      cta: "Utiliser mes {pct} %",
    },
    welcome_6: {
      subject: "Livraison et retours, sans surprise",
      preheader: "Expédiée sous 24 h, et 14 jours pour la renvoyer.",
      title: "Prenez votre temps",
      body: [
        "**Expédiée sous 24 h** depuis l'Espagne, elle arrive en quelques jours.",
        "**Livraison offerte** dans l'UE dès 100 € d'achat.",
        "**14 jours pour la renvoyer**, non utilisée et dans son emballage d'origine.",
        "**Une vraie personne à l'autre bout.** Besoin de quelque chose ? Répondez à cet email.",
      ],
      after: [
        "Et vos {pct} % de bienvenue sont toujours actifs avec **{code}**.",
      ],
      cta: "Aller à la boutique",
    },
    welcome_7: {
      subject: "Dernier rappel : vos {pct} % de bienvenue",
      preheader:
        "C'est le dernier email que nous vous envoyons sur votre code.",
      title: "Dernier rappel",
      body: [
        "Nous n'insisterons pas davantage : c'est le dernier email sur votre code de bienvenue.",
      ],
      after: [
        "Désormais, nous vous écrirons quand il y aura quelque chose à raconter : nouvelles cordes, figures et promotions.",
      ],
      cta: "Utiliser mes {pct} %",
    },
    welcome_resend: {
      subject: "Revoici vos {pct} %",
      preheader: "Votre code {code}, au cas où vous l'auriez perdu.",
      title: "Vos {pct} %, à nouveau",
      body: [
        "Vous nous avez redemandé le code, le voici. Vous étiez déjà inscrit, vous n'avez donc rien d'autre à faire. Il est valable sur votre première commande :",
      ],
      after: [doubts],
      cta: "Utiliser mes {pct} %",
    },
    checkout_1: {
      subject: "Votre commande vous attend",
      preheader: "Nous l'avons gardée telle quelle.",
      title: "Vous avez oublié ceci",
      body: [
        "Nous avons gardé votre commande telle quelle. Quand vous voulez, vous la terminez en une minute.",
      ],
      after: [doubts],
      cta: "Terminer ma commande",
    },
    checkout_2: {
      subject: "Bon choix",
      preheader: "Ce que vous achetez et pourquoi elle va durer.",
      title: "Bon choix",
      body: [
        "Un câble de 4 mm ou plus au lieu des 2,5 habituels, des poignées bien en main et un assemblage à la main en Espagne. Elle est faite pour beaucoup sauter, et elle est livrée avec son sac pour l'emporter partout.",
      ],
      after: [doubts],
      cta: "Terminer ma commande",
    },
    checkout_3: {
      subject: "Pas convaincu ? Vous la renvoyez",
      preheader: "14 jours pour réfléchir, sans risque.",
      title: "Achetez sans risque",
      body: [
        "**14 jours pour la renvoyer**, non utilisée et dans son emballage d'origine.",
        "**Expédiée sous 24 h** depuis l'Espagne, elle arrive en quelques jours.",
        "**La longueur qu'il vous faut** : elle s'ajuste chez vous avec des ciseaux.",
      ],
      cta: "Terminer ma commande",
    },
    checkout_4a: {
      subject: "{pct} % pour terminer votre commande",
      preheader: "{code} : −{pct} % sur ce que vous avez laissé.",
      title: "{pct} % de moins",
      body: [
        "Si c'est votre première commande chez Paat Jumps, voici {pct} % pour la terminer :",
      ],
      cta: "Terminer ma commande",
    },
    checkout_4b: {
      subject: "On peut vous aider ?",
      preheader: "Si vous hésitez, posez-nous la question.",
      title: "On peut vous aider ?",
      body: [
        "Votre commande n'est pas terminée. Si vous avez un doute sur le type de corde, la longueur ou la livraison, répondez à cet email et nous vous répondrons nous-mêmes.",
      ],
      cta: "Terminer ma commande",
    },
    checkout_5: {
      subject: "Dernier rappel : {pct} % sur cette commande",
      preheader: "C'est le dernier email que nous vous envoyons à ce sujet.",
      title: "Dernier rappel",
      body: [
        "Nous n'insisterons pas davantage : c'est le dernier email sur cette commande. Votre code est toujours valable.",
      ],
      cta: "Terminer ma commande",
    },
    cart_1: {
      subject: "On vous le garde ?",
      preheader: "Ce que vous avez laissé dans le panier est toujours là.",
      title: "Toujours dans votre panier",
      body: [
        "Tout est là où vous l'avez laissé. Quand vous voulez, vous terminez en une minute.",
      ],
      after: [doubts],
      cta: "Terminer ma commande",
    },
    cart_2: {
      subject: "Décidez chez vous, sans risque",
      preheader: "Expédiée sous 24 h, et 14 jours pour la renvoyer.",
      title: "Décidez chez vous",
      body: [
        "Les photos aident, mais une corde se comprend une fois en main. Si elle n'est pas ce que vous attendiez :",
        "**14 jours pour la renvoyer**, non utilisée et dans son emballage d'origine.",
        "**Expédiée sous 24 h** depuis l'Espagne, elle arrive en quelques jours.",
      ],
      cta: "Terminer ma commande",
    },
    cart_3a: {
      subject: "Votre panier, avec {pct} % de moins",
      preheader: "{code} : {pct} % sur votre première commande.",
      title: "{pct} % de moins",
      body: [
        "Si c'est votre première commande chez Paat Jumps, voici {pct} % pour la terminer :",
      ],
      cta: "Terminer ma commande",
    },
    cart_3b: {
      subject: "Une question sur votre panier ?",
      preheader: "Si vous hésitez, posez-nous la question.",
      title: "On peut vous aider ?",
      body: [
        "Votre panier vous attend toujours. Si vous avez un doute sur le type de corde, la longueur ou la livraison, répondez à cet email et nous vous répondrons nous-mêmes.",
      ],
      cta: "Terminer ma commande",
    },
    browse_1: {
      subject: "{product}",
      preheader: "Si vous voulez y jeter un autre coup d'œil.",
      title: "Bon choix",
      body: ["La voici, si vous voulez y jeter un autre coup d'œil :"],
      cta: "La revoir",
    },
    browse_2: {
      subject: "Perlée ou PVC ?",
      preheader: "On vous aide à bien choisir du premier coup.",
      title: "Bien choisir du premier coup",
      body: [
        "**Perlée** si vous débutez ou voulez faire des figures : vous sentez où passe la corde et le son donne le rythme.",
        "**PVC** si vous cherchez la vitesse : doubles, fractionné et longues séances.",
        "La longueur n'est pas un problème : elles s'ajustent toutes chez vous avec des ciseaux. Et si vous hésitez encore, répondez à cet email, nous vous aiderons.",
      ],
      cta: "La revoir",
    },
    site_1: {
      subject: "Vous cherchiez quelque chose ?",
      preheader: "Par où commencer chez Paat Jumps.",
      title: "Vous cherchiez quelque chose ?",
      body: [
        "Si vous ne savez pas par où commencer, nous avons deux types de corde. Ce qui change, c'est la façon de sauter avec chacune :",
      ],
      after: [
        "Vous cherchez quelque chose de précis ? Répondez à cet email et nous vous aiderons à choisir.",
      ],
      cta: "Voir toutes les cordes",
    },
    post_1a: {
      subject: "Merci pour votre première commande",
      preheader: "Nous préparons votre commande.",
      title: "Merci de votre confiance",
      body: [
        "Nous préparons votre commande. Dès son départ, vous recevrez un email avec le suivi.",
        "Une question sur la commande ou la corde ? Répondez à cet email. C'est une personne qui répond, pas un robot.",
        "À bientôt, corde en main.",
      ],
      cta: "Voir la boutique",
    },
    post_1b: {
      subject: "Merci d'être revenu",
      preheader:
        "Une nouvelle commande, c'est ce qui peut nous arriver de mieux.",
      title: "Merci, encore une fois",
      body: [
        "Vous revoir, c'est ce qui peut nous arriver de mieux. Nous préparons votre commande et, dès son départ, vous recevrez un email avec le suivi.",
        "Au moindre besoin, vous savez quoi faire : répondez à cet email.",
      ],
      cta: "Voir la boutique",
    },
    post_2: {
      subject: "Ajustez votre corde en une minute",
      preheader: "La longueur, le geste et comment la faire durer.",
      title: "Mettez-la à votre taille",
      body: [
        "**La longueur.** Posez un pied au milieu de la corde : les poignées doivent arriver à l'aisselle. Coupez l'excédent petit à petit, avec des ciseaux. Si vous débutez, laissez-la un peu plus longue.",
        "**Le geste.** Coudes près du corps, et tournez avec les poignets, pas avec les bras. Sautez bas : deux centimètres suffisent.",
        "**Le sol.** Préférez le bois, le caoutchouc ou un tapis. Le bitume rugueux use n'importe quelle corde.",
        "**Le rangement.** À plat ou enroulée largement, sans nœuds et à l'abri du soleil.",
      ],
      after: [
        "Un souci avec la vôtre ? Répondez à cet email et nous trouverons une solution.",
      ],
    },
    post_3: {
      subject: "Et si vous essayiez l'autre ?",
      preheader: "Ce qui vient souvent après la première corde.",
      title: "Ce qui vient souvent après",
      body: [
        "Beaucoup finissent par avoir les deux : la perlée pour le rythme et les figures, le PVC pour la vitesse. S'il vous en manque une :",
      ],
      cta: "Voir toutes les cordes",
    },
    review_1: {
      subject: "Alors, cette corde ?",
      preheader: "Dites-nous tout en une minute.",
      title: "Alors, cette corde ?",
      body: [
        "Vous avez votre commande depuis quelques jours et nous aimerions savoir ce que vous en pensez. Une minute suffit : choisissez vos étoiles et dites-nous comment ça se passe.",
        "Votre avis aide d'autres personnes à choisir leur corde, et nous aide à progresser.",
      ],
      after: [
        "Quelque chose s'est mal passé ? Répondez à cet email et nous arrangerons ça.",
      ],
      cta: "Écrire mon avis",
    },
    review_2: {
      subject: "Un petit coup de main ?",
      preheader: "Une minute qui compte beaucoup pour une petite marque.",
      title: "Un petit coup de main ?",
      body: [
        "Nous sommes une petite marque et ce qui nous aide le plus, c'est de savoir comment ça se passe avec votre achat : ce que vous aimez, ce que vous changeriez et à quoi elle vous sert.",
        "Deux ou trois phrases suffisent. Nous le publions tel quel sur le site, qu'il soit bon ou mauvais.",
      ],
      cta: "Écrire mon avis",
    },
    winback_1: {
      subject: "Ça fait longtemps qu'on n'a pas sauté ensemble",
      preheader: "Jetez un œil aux cordes.",
      title: "Ça fait longtemps",
      body: [
        "Quelques mois ont passé depuis votre dernière commande. Si votre corde a besoin d'une remplaçante, ou si une autre couleur vous tente, voici les plus demandées :",
      ],
      cta: "Voir toutes les cordes",
    },
    winback_2: {
      subject: "Laquelle vous manque ?",
      preheader: "Perlée, PVC ou les deux.",
      title: "Laquelle vous manque ?",
      body: ["Chacune a son usage. S'il vous en manque une :"],
      after: [
        "Et si vous cherchez quelque chose de précis, répondez à cet email et nous vous dirons laquelle vous convient.",
      ],
      cta: "Voir toutes les cordes",
    },
    winback_3: {
      subject: "Une petite question",
      preheader: "Répondez à cet email, c'est nous qui le lisons.",
      title: "Une petite question",
      body: [
        "Vous n'avez rien commandé chez nous depuis un moment et nous aimerions savoir pourquoi.",
        "Vous n'avez pas trouvé ce que vous cherchiez ? Votre commande s'est mal passée ? Ou votre corde est simplement toujours comme neuve ?",
        "Répondez à cet email avec ce que vous voulez, même une seule ligne. C'est nous qui le lisons et cela nous aide à faire mieux.",
        "Merci,\nL'équipe Paat Jumps",
      ],
    },
    back_in_stock: {
      subject: "De retour : {product}",
      preheader: "La corde que vous attendiez est à nouveau disponible.",
      title: "La revoilà",
      body: [
        "Vous nous aviez demandé de vous prévenir : la corde que vous vouliez est de nouveau en stock.",
      ],
      after: [
        "Nous ne pouvons pas la réserver. Si vous la voulez, mieux vaut ne pas trop attendre.",
      ],
      cta: "Je la veux",
    },
  },
};
