import type { FlowCopy } from "./types";

const doubts =
  "Hai dubbi sulla corda o sulla spedizione? Rispondi a questa email e ti rispondiamo noi.";

export const it: FlowCopy = {
  common: {
    tagline: "Corde fatte a mano",
    units: "pz",
    total: "Totale",
    shipping: "Spedizione gratuita nell'UE per ordini da 100 €.",
    shippingFree: "Il tuo ordine ha già la spedizione gratuita.",
    returns: "14 giorni per restituirla se non ti convince.",
    codeAuto:
      "Entra dal pulsante e si applica da solo. Puoi anche inserirlo al checkout. Vale con i pack, ma non con altri codici.",
    beaded: "Corde beaded",
    beadedText: "Peso e ritmo. Per imparare e per il freestyle.",
    pvc: "Corde in PVC",
    pvcText: "Leggere e veloci. Per i double under e l'allenamento.",
    reason: "Ricevi questa email perché ti sei iscritto su paatjumps.com.",
    reasonStock:
      "Ricevi questa email perché ci hai chiesto un avviso di disponibilità su paatjumps.com.",
    unsubscribe: "Annulla l'iscrizione",
  },
  emails: {
    welcome_1: {
      subject: "Ci sei: ecco il tuo {pct}%",
      preheader: "Codice {code} per il tuo primo ordine.",
      title: "Ci sei",
      body: [
        "Grazie per l'iscrizione. In Paat Jumps montiamo a mano, in Spagna, le corde che avremmo voluto avere quando abbiamo iniziato.",
        "Come promesso, ecco il tuo {pct}% per il primo ordine:",
      ],
      cta: "Usa il mio {pct}%",
    },
    welcome_1b: {
      subject: "Ti è sfuggito? Il tuo {pct}% è ancora qui",
      preheader: "{code}: {pct}% sul tuo primo ordine.",
      title: "Il tuo {pct}% è ancora qui",
      body: [
        "Te l'abbiamo mandato ieri, ma magari si è perso nella posta. È per il tuo primo ordine su Paat Jumps:",
      ],
      cta: "Usa il mio {pct}%",
    },
    welcome_2: {
      subject: "Le corde più richieste",
      preheader: "Se non sai da dove iniziare, inizia da qui.",
      title: "Le più richieste",
      body: [
        "Se non sai da dove iniziare, queste sono le corde che ci chiedono di più:",
      ],
      after: ["Ricorda: con **{code}** hai il {pct}% sul tuo primo ordine."],
      cta: "Vedi tutte le corde",
    },
    welcome_3: {
      subject: "Perché facciamo corde",
      preheader: "Oltre sei anni di salti e quello che abbiamo imparato.",
      title: "Oltre sei anni di salti",
      body: [
        "Paat Jumps nasce da oltre sei anni di passione per il salto con la corda: imparare, migliorare e aiutare migliaia di persone a scoprire questo sport.",
        "Non tutte le corde sono uguali. Le nostre hanno un cavo spesso, da **4 mm o più**, quando di solito è da 2,5: hanno il peso giusto, girano stabili e durano.",
        "Ognuna è montata a mano in Spagna.",
      ],
      cta: "Scopri le corde",
    },
    welcome_4: {
      subject: "Come scegliere la corda in 3 passi",
      preheader: "Quale tipo fa per te e a che misura tagliarla.",
      title: "Scegli bene al primo colpo",
      body: [
        "**1. Scegli il tipo.** Se stai iniziando o vuoi fare trick, beaded: il peso e il suono delle perline ti danno il ritmo. Se cerchi velocità e double under, PVC.",
        "**2. Misura.** Metti un piede al centro della corda e tira su le impugnature: devono arrivarti all'ascella. Se stai iniziando, lasciala un po' più lunga.",
        "**3. Taglia.** Arrivano tutte lunghe e si regolano in un minuto con le forbici. Taglia poco alla volta: accorciare si può sempre, allungare no.",
      ],
      after: [
        "Indeciso tra due? Rispondi a questa email, raccontaci come ti alleni e ti diciamo quale scegliere.",
      ],
      cta: "Scegli la mia corda",
    },
    welcome_5: {
      subject: "Il tuo {pct}% è ancora attivo",
      preheader: "Beaded o PVC? Tutte e due con il {pct}% in meno.",
      title: "Qual è la tua?",
      body: [
        "Il tuo codice **{code}** ti aspetta ancora. Scegli da dove iniziare:",
      ],
      cta: "Usa il mio {pct}%",
    },
    welcome_6: {
      subject: "Spedizioni e resi, senza sorprese",
      preheader: "Parte in 24 ore e hai 14 giorni per restituirla.",
      title: "Compra con calma",
      body: [
        "**Parte in 24 ore** dalla Spagna e arriva in pochi giorni.",
        "**Spedizione gratuita** nell'UE per ordini da 100 €.",
        "**14 giorni per restituirla**, non usata e nella confezione originale.",
        "**Una persona dall'altra parte.** Se ti serve qualcosa, rispondi a questa email.",
      ],
      after: ["E il tuo {pct}% di benvenuto è ancora attivo con **{code}**."],
      cta: "Vai al negozio",
    },
    welcome_7: {
      subject: "Ultimo avviso: il tuo {pct}% di benvenuto",
      preheader: "È l'ultima email che ti mandiamo sul tuo codice.",
      title: "Ultimo avviso",
      body: [
        "Non ti disturbiamo più: questa è l'ultima email sul tuo codice di benvenuto.",
      ],
      after: [
        "Da adesso ti scriveremo quando ci sarà qualcosa da raccontare: corde nuove, trick e promozioni.",
      ],
      cta: "Usa il mio {pct}%",
    },
    welcome_resend: {
      subject: "Ecco di nuovo il tuo {pct}%",
      preheader: "Il tuo codice {code}, nel caso l'avessi perso.",
      title: "Il tuo {pct}%, di nuovo",
      body: [
        "Ci hai chiesto di nuovo il codice ed eccolo qui. Eri già in lista, quindi non devi fare altro. È per il tuo primo ordine:",
      ],
      after: [doubts],
      cta: "Usa il mio {pct}%",
    },
    checkout_1: {
      subject: "Il tuo ordine ti aspetta",
      preheader: "Lo abbiamo salvato così come l'hai lasciato.",
      title: "Hai lasciato questo",
      body: [
        "Lo abbiamo salvato così come l'hai lasciato. Quando vuoi, lo completi in un minuto.",
      ],
      after: [doubts],
      cta: "Completa il mio ordine",
    },
    checkout_2: {
      subject: "Ottima scelta",
      preheader: "Cosa ti porti a casa e perché durerà.",
      title: "Ottima scelta",
      body: [
        "Cavo da 4 mm o più invece dei soliti 2,5, impugnature con presa salda e montaggio a mano in Spagna. È fatta per saltarci tanto, e arriva con la sua sacca per portarla dove vuoi.",
      ],
      after: [doubts],
      cta: "Completa il mio ordine",
    },
    checkout_3: {
      subject: "Se non ti convince, la restituisci",
      preheader: "14 giorni per pensarci, senza rischi.",
      title: "Compra senza rischi",
      body: [
        "**14 giorni per restituirla**, non usata e nella confezione originale.",
        "**Parte in 24 ore** dalla Spagna e arriva in pochi giorni.",
        "**Lunghezza su misura**: si regola a casa con le forbici.",
      ],
      cta: "Completa il mio ordine",
    },
    checkout_4a: {
      subject: "Un {pct}% per completare il tuo ordine",
      preheader: "{code}: il {pct}% in meno su quello che hai lasciato.",
      title: "Il {pct}% in meno",
      body: [
        "Se è il tuo primo ordine su Paat Jumps, ecco un {pct}% per completarlo:",
      ],
      cta: "Completa il mio ordine",
    },
    checkout_4b: {
      subject: "Ti diamo una mano?",
      preheader: "Se hai un dubbio, ti rispondiamo noi.",
      title: "Ti diamo una mano?",
      body: [
        "Il tuo ordine è rimasto a metà. Se è per un dubbio sul tipo di corda, sulla misura o sulla spedizione, rispondi a questa email e ti rispondiamo noi.",
      ],
      cta: "Completa il mio ordine",
    },
    checkout_5: {
      subject: "Ultimo avviso: il tuo {pct}% per questo ordine",
      preheader: "È l'ultima email che ti mandiamo su questo ordine.",
      title: "Ultimo avviso",
      body: [
        "Non ti disturbiamo più: questa è l'ultima email su questo ordine. Il tuo codice è ancora valido.",
      ],
      cta: "Completa il mio ordine",
    },
    cart_1: {
      subject: "Te lo teniamo da parte?",
      preheader: "Quello che hai lasciato nel carrello è ancora qui.",
      title: "È ancora nel tuo carrello",
      body: ["È dove l'hai lasciato. Quando vuoi, finisci in un minuto."],
      after: [doubts],
      cta: "Completa il mio ordine",
    },
    cart_2: {
      subject: "Provala a casa senza rischi",
      preheader: "Parte in 24 ore e hai 14 giorni per restituirla.",
      title: "Decidi a casa",
      body: [
        "Le foto aiutano, ma una corda si capisce quando ce l'hai in mano. Se non è quello che ti aspettavi:",
        "**14 giorni per restituirla**, non usata e nella confezione originale.",
        "**Parte in 24 ore** dalla Spagna e arriva in pochi giorni.",
      ],
      cta: "Completa il mio ordine",
    },
    cart_3a: {
      subject: "Il tuo carrello, con il {pct}% in meno",
      preheader: "{code}: {pct}% sul tuo primo ordine.",
      title: "Il {pct}% in meno",
      body: [
        "Se è il tuo primo ordine su Paat Jumps, ecco un {pct}% per completarlo:",
      ],
      cta: "Completa il mio ordine",
    },
    cart_3b: {
      subject: "Qualche dubbio sul tuo carrello?",
      preheader: "Se hai un dubbio, ti rispondiamo noi.",
      title: "Ti diamo una mano?",
      body: [
        "Il tuo carrello ti aspetta ancora. Se è per un dubbio sul tipo di corda, sulla misura o sulla spedizione, rispondi a questa email e ti rispondiamo noi.",
      ],
      cta: "Completa il mio ordine",
    },
    browse_1: {
      subject: "{product}",
      preheader: "Se vuoi darle un'altra occhiata.",
      title: "Ottima scelta",
      body: ["Te la lasciamo qui, se vuoi darle un'altra occhiata:"],
      cta: "Rivedila",
    },
    browse_2: {
      subject: "Beaded o PVC?",
      preheader: "Ti aiutiamo a scegliere bene al primo colpo.",
      title: "Scegli bene al primo colpo",
      body: [
        "**Beaded** se stai iniziando o vuoi fare trick: senti dov'è la corda e il suono ti dà il ritmo.",
        "**PVC** se cerchi velocità: double under, intervalli e sessioni lunghe.",
        "La misura non è un problema: si regolano tutte a casa con le forbici. E se hai ancora dubbi, rispondi a questa email e ti aiutiamo.",
      ],
      cta: "Rivedila",
    },
    site_1: {
      subject: "Cercavi qualcosa?",
      preheader: "Da dove iniziare su Paat Jumps.",
      title: "Cercavi qualcosa?",
      body: [
        "Se non sai da dove iniziare, abbiamo due tipi di corda. Cambia il modo in cui salti con ognuna:",
      ],
      after: [
        "Cerchi qualcosa di preciso? Rispondi a questa email e ti aiutiamo a scegliere.",
      ],
      cta: "Vedi tutte le corde",
    },
    post_1a: {
      subject: "Grazie per il tuo primo ordine",
      preheader: "Stiamo già preparando il tuo ordine.",
      title: "Grazie per la fiducia",
      body: [
        "Stiamo già preparando il tuo ordine. Quando parte, riceverai un'email con il tracking.",
        "Se hai dubbi sull'ordine o sulla corda, rispondi a questa email. Risponde una persona, non un bot.",
        "Ci vediamo saltando.",
      ],
      cta: "Vai al negozio",
    },
    post_1b: {
      subject: "Grazie per essere tornato da noi",
      preheader: "Un altro ordine è la cosa più bella che ci possa capitare.",
      title: "Grazie, di nuovo",
      body: [
        "Un altro tuo ordine è la cosa più bella che ci possa capitare. Lo stiamo già preparando e, quando parte, riceverai un'email con il tracking.",
        "Per qualsiasi cosa, sai come fare: rispondi a questa email.",
      ],
      cta: "Vai al negozio",
    },
    post_2: {
      subject: "Regola la tua corda in un minuto",
      preheader: "La misura, la tecnica e come farla durare.",
      title: "Mettila a tua misura",
      body: [
        "**La misura.** Metti un piede al centro della corda: le impugnature devono arrivarti all'ascella. Taglia l'eccesso poco alla volta, con le forbici. Se stai iniziando, lasciala un po' più lunga.",
        "**La rotazione.** Gomiti vicini al corpo e giri con i polsi, non con le braccia. Salti bassi: bastano un paio di centimetri.",
        "**Il pavimento.** Meglio legno, gomma o un tappetino. L'asfalto ruvido consuma qualsiasi corda.",
        "**Come riporla.** Distesa o arrotolata larga, senza nodi e lontano dal sole.",
      ],
      after: [
        "C'è qualcosa che non va con la tua? Rispondi a questa email e troviamo una soluzione.",
      ],
    },
    post_3: {
      subject: "E se provassi l'altra?",
      preheader: "Cosa arriva di solito dopo la prima corda.",
      title: "Quello che arriva dopo",
      body: [
        "Molti finiscono per averle tutte e due: la beaded per il ritmo e i trick, la PVC per la velocità. Se te ne manca una:",
      ],
      cta: "Vedi tutte le corde",
    },
    review_1: {
      subject: "Come va con la tua corda?",
      preheader: "Raccontacelo in un minuto.",
      title: "Come va con la tua corda?",
      body: [
        "Hai il tuo ordine da qualche giorno e ci piacerebbe sapere cosa ne pensi. Ci vuole un minuto: scegli le stelle e raccontaci come ti trovi.",
        "La tua opinione aiuta altre persone a scegliere la loro corda, e noi a migliorare.",
      ],
      after: [
        "Qualcosa non è andato bene? Rispondi a questa email e lo sistemiamo.",
      ],
      cta: "Scrivi la mia opinione",
    },
    review_2: {
      subject: "Ci dai una mano?",
      preheader: "Un minuto che per un piccolo marchio conta molto.",
      title: "Ci dai una mano?",
      body: [
        "Siamo un piccolo marchio e quello che ci aiuta di più è sapere come ti trovi con quello che hai comprato: cosa ti piace, cosa cambieresti e per cosa la usi.",
        "Bastano un paio di frasi. La pubblichiamo sul sito così com'è, bella o brutta.",
      ],
      cta: "Scrivi la mia opinione",
    },
    winback_1: {
      subject: "È da un po' che non saltiamo insieme",
      preheader: "Dai un'occhiata alle corde.",
      title: "È da un po' che non saltiamo insieme",
      body: [
        "Sono passati alcuni mesi dal tuo ultimo ordine. Se la tua corda va cambiata, o hai voglia di un altro colore, ecco le più richieste:",
      ],
      cta: "Vedi tutte le corde",
    },
    winback_2: {
      subject: "Quale ti manca?",
      preheader: "Beaded, PVC o tutte e due.",
      title: "Quale ti manca?",
      body: ["Ognuna serve a qualcosa di diverso. Se te ne manca una:"],
      after: [
        "E se cerchi qualcosa di preciso, rispondi a questa email e ti diciamo quale fa per te.",
      ],
      cta: "Vedi tutte le corde",
    },
    winback_3: {
      subject: "Una domanda veloce",
      preheader: "Rispondi a questa email, la leggiamo noi.",
      title: "Una domanda veloce",
      body: [
        "È da un po' che non compri da noi e ci piacerebbe sapere perché.",
        "Non hai trovato quello che cercavi? Qualcosa non è andato bene con il tuo ordine? O semplicemente la tua corda è ancora come nuova?",
        "Rispondi a questa email con quello che vuoi, anche solo una riga. La leggiamo noi e ci aiuta a fare meglio.",
        "Grazie,\nIl team di Paat Jumps",
      ],
    },
    back_in_stock: {
      subject: "È tornata: {product}",
      preheader: "La corda che ci avevi chiesto è di nuovo disponibile.",
      title: "È di nuovo qui",
      body: [
        "Ci avevi chiesto di avvisarti ed eccoci: la corda che volevi è di nuovo disponibile.",
      ],
      after: [
        "Non possiamo metterla da parte, quindi se la vuoi meglio non aspettare troppo.",
      ],
      cta: "La voglio",
    },
  },
};
