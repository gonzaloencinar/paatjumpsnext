import type { FlowCopy } from "./types";

const doubts =
  "Vragen over het touw of de verzending? Beantwoord deze e-mail en we helpen je zelf.";

export const nl: FlowCopy = {
  common: {
    tagline: "Handgemaakte springtouwen",
    units: "st.",
    total: "Totaal",
    shipping: "Gratis verzending binnen de EU vanaf € 100.",
    shippingFree: "Je bestelling wordt al gratis verzonden.",
    returns: "14 dagen om het terug te sturen als het niet bevalt.",
    codeAuto:
      "Ga via de knop en hij wordt vanzelf toegepast. Je kunt hem ook invullen bij het afrekenen. Geldig met de packs, maar niet met andere codes.",
    beaded: "Beaded touwen",
    beadedText: "Gewicht en ritme. Om te leren en voor freestyle.",
    pvc: "PVC touwen",
    pvcText: "Licht en snel. Voor double unders en training.",
    reason:
      "Je krijgt deze e-mail omdat je je hebt aangemeld op paatjumps.com.",
    reasonStock:
      "Je krijgt deze e-mail omdat je op paatjumps.com om een voorraadmelding hebt gevraagd.",
    unsubscribe: "Afmelden",
  },
  emails: {
    welcome_1: {
      subject: "Je bent binnen: hier is je {pct}% korting",
      preheader: "Code {code} voor je eerste bestelling.",
      title: "Je bent binnen",
      body: [
        "Bedankt voor je aanmelding. Bij Paat Jumps zetten we in Spanje met de hand de touwen in elkaar die we zelf graag hadden gehad toen we begonnen.",
        "Zoals beloofd: {pct}% korting op je eerste bestelling:",
      ],
      cta: "Mijn {pct}% gebruiken",
    },
    welcome_1b: {
      subject: "Gemist? Je {pct}% korting staat nog klaar",
      preheader: "{code}: {pct}% op je eerste bestelling.",
      title: "Je {pct}% staat nog klaar",
      body: [
        "We stuurden hem gisteren, maar misschien is hij verdwenen in je inbox. Hij is voor je eerste bestelling bij Paat Jumps:",
      ],
      cta: "Mijn {pct}% gebruiken",
    },
    welcome_2: {
      subject: "De populairste touwen",
      preheader: "Geen idee waar je moet beginnen? Begin hier.",
      title: "De populairste touwen",
      body: [
        "Weet je niet waar je moet beginnen? Dit zijn de touwen die het vaakst worden besteld:",
      ],
      after: [
        "En vergeet niet: met **{code}** krijg je {pct}% korting op je eerste bestelling.",
      ],
      cta: "Alle touwen bekijken",
    },
    welcome_3: {
      subject: "Waarom we springtouwen maken",
      preheader: "Meer dan zes jaar springen, en wat we daarvan leerden.",
      title: "Meer dan zes jaar springen",
      body: [
        "Paat Jumps is ontstaan uit meer dan zes jaar passie voor touwtjespringen: leren, beter worden en duizenden mensen helpen deze sport te ontdekken.",
        "Niet elk springtouw is hetzelfde. De onze hebben een dik koord van **4 mm of meer**, terwijl 2,5 normaal is: ze hebben precies genoeg gewicht, draaien stabiel en gaan lang mee.",
        "Elk touw wordt met de hand gemonteerd in Spanje.",
      ],
      cta: "Bekijk de touwen",
    },
    welcome_4: {
      subject: "Kies je springtouw in 3 stappen",
      preheader: "Welk type bij je past en hoe lang het moet zijn.",
      title: "In één keer goed kiezen",
      body: [
        "**1. Kies het type.** Begin je net of wil je tricks doen, neem dan beaded: het gewicht en het geluid van de kralen geven het ritme aan. Wil je snelheid en double unders, neem dan PVC.",
        "**2. Meet.** Ga met één voet op het midden van het touw staan en trek de handvatten omhoog. Ze moeten tot je oksel komen. Begin je net, laat het dan iets langer.",
        "**3. Knip.** Elk touw komt lang aan en is in een minuut op maat met een schaar. Knip steeds een klein stukje: korter kan altijd, langer niet meer.",
      ],
      after: [
        "Twijfel je tussen twee touwen? Beantwoord deze e-mail, vertel hoe je traint en we zeggen je welke.",
      ],
      cta: "Mijn touw kiezen",
    },
    welcome_5: {
      subject: "Je {pct}% korting is nog geldig",
      preheader: "Beaded of PVC? Allebei met {pct}% korting.",
      title: "Welke past bij jou?",
      body: ["Je code **{code}** ligt nog klaar. Kies waar je wilt beginnen:"],
      cta: "Mijn {pct}% gebruiken",
    },
    welcome_6: {
      subject: "Verzenden en retourneren, zonder verrassingen",
      preheader: "Binnen 24 uur verzonden en 14 dagen om te retourneren.",
      title: "Bestel met een gerust hart",
      body: [
        "**Binnen 24 uur verzonden** vanuit Spanje en binnen een paar dagen bij jou.",
        "**Gratis verzending** binnen de EU vanaf € 100.",
        "**14 dagen om het terug te sturen**, ongebruikt en in de originele verpakking.",
        "**Een echt mens aan de andere kant.** Heb je iets nodig? Beantwoord deze e-mail.",
      ],
      after: ["En je {pct}% welkomstkorting is nog geldig met **{code}**."],
      cta: "Naar de winkel",
    },
    welcome_7: {
      subject: "Laatste herinnering: je {pct}% welkomstkorting",
      preheader: "Dit is de laatste e-mail over je code.",
      title: "Laatste herinnering",
      body: [
        "We zullen er niet over doorgaan: dit is de laatste e-mail over je welkomstcode.",
      ],
      after: [
        "Vanaf nu schrijven we je als er iets te vertellen is: nieuwe touwen, tricks en acties.",
      ],
      cta: "Mijn {pct}% gebruiken",
    },
    welcome_resend: {
      subject: "Hier is je {pct}% korting nog een keer",
      preheader: "Je code {code}, voor als je hem kwijt was.",
      title: "Je {pct}%, nog een keer",
      body: [
        "Je vroeg opnieuw om de code, dus hier is hij. Je stond al op de lijst, dus je hoeft verder niets te doen. Hij is voor je eerste bestelling:",
      ],
      after: [doubts],
      cta: "Mijn {pct}% gebruiken",
    },
    checkout_1: {
      subject: "Je bestelling staat klaar",
      preheader: "We hebben alles bewaard zoals je het achterliet.",
      title: "Je bent dit vergeten",
      body: [
        "We hebben alles bewaard zoals je het achterliet. Wanneer je wilt, rond je het in een minuut af.",
      ],
      after: [doubts],
      cta: "Bestelling afronden",
    },
    checkout_2: {
      subject: "Goede keuze",
      preheader: "Wat je krijgt en waarom het lang meegaat.",
      title: "Goede keuze",
      body: [
        "Een koord van 4 mm of meer in plaats van de gebruikelijke 2,5, handvatten met stevige grip en met de hand gemonteerd in Spanje. Gemaakt om veel mee te springen, en je krijgt er een tasje bij om het overal mee naartoe te nemen.",
      ],
      after: [doubts],
      cta: "Bestelling afronden",
    },
    checkout_3: {
      subject: "Niet overtuigd? Stuur het terug",
      preheader: "14 dagen bedenktijd, zonder risico.",
      title: "Bestel zonder risico",
      body: [
        "**14 dagen om het terug te sturen**, ongebruikt en in de originele verpakking.",
        "**Binnen 24 uur verzonden** vanuit Spanje en binnen een paar dagen bij jou.",
        "**Op jouw lengte**: je past het thuis aan met een schaar.",
      ],
      cta: "Bestelling afronden",
    },
    checkout_4a: {
      subject: "{pct}% korting om je bestelling af te ronden",
      preheader: "{code}: {pct}% korting op wat je achterliet.",
      title: "{pct}% korting",
      body: [
        "Is dit je eerste bestelling bij Paat Jumps? Dan krijg je er {pct}% korting op:",
      ],
      cta: "Bestelling afronden",
    },
    checkout_4b: {
      subject: "Kunnen we helpen?",
      preheader: "Twijfel je ergens over? Vraag het ons.",
      title: "Kunnen we helpen?",
      body: [
        "Je bestelling is nog niet afgerond. Heb je een vraag over het type touw, de lengte of de verzending? Beantwoord deze e-mail en we helpen je zelf.",
      ],
      cta: "Bestelling afronden",
    },
    checkout_5: {
      subject: "Laatste herinnering: {pct}% op deze bestelling",
      preheader: "Dit is de laatste e-mail over deze bestelling.",
      title: "Laatste herinnering",
      body: [
        "We vallen je niet meer lastig: dit is de laatste e-mail over deze bestelling. Je code is er nog steeds voor geldig.",
      ],
      cta: "Bestelling afronden",
    },
    cart_1: {
      subject: "Zullen we het voor je bewaren?",
      preheader: "Wat je in je winkelwagen liet, ligt er nog.",
      title: "Nog in je winkelwagen",
      body: [
        "Alles ligt waar je het achterliet. Wanneer je wilt, rond je het in een minuut af.",
      ],
      after: [doubts],
      cta: "Bestelling afronden",
    },
    cart_2: {
      subject: "Bekijk het thuis, zonder risico",
      preheader: "Binnen 24 uur verzonden en 14 dagen om te retourneren.",
      title: "Beslis thuis",
      body: [
        "Foto's helpen, maar een springtouw begrijp je pas als je het in je hand hebt. Is het niet wat je verwachtte:",
        "**14 dagen om het terug te sturen**, ongebruikt en in de originele verpakking.",
        "**Binnen 24 uur verzonden** vanuit Spanje en binnen een paar dagen bij jou.",
      ],
      cta: "Bestelling afronden",
    },
    cart_3a: {
      subject: "Je winkelwagen, met {pct}% korting",
      preheader: "{code}: {pct}% op je eerste bestelling.",
      title: "{pct}% korting",
      body: [
        "Is dit je eerste bestelling bij Paat Jumps? Dan krijg je er {pct}% korting op:",
      ],
      cta: "Bestelling afronden",
    },
    cart_3b: {
      subject: "Vragen over je winkelwagen?",
      preheader: "Twijfel je ergens over? Vraag het ons.",
      title: "Kunnen we helpen?",
      body: [
        "Je winkelwagen staat nog klaar. Heb je een vraag over het type touw, de lengte of de verzending? Beantwoord deze e-mail en we helpen je zelf.",
      ],
      cta: "Bestelling afronden",
    },
    browse_1: {
      subject: "{product}",
      preheader: "Voor als je nog eens wilt kijken.",
      title: "Goede keuze",
      body: ["Hier is hij, voor als je nog eens wilt kijken:"],
      cta: "Nog eens bekijken",
    },
    browse_2: {
      subject: "Beaded of PVC?",
      preheader: "We helpen je in één keer goed te kiezen.",
      title: "In één keer goed kiezen",
      body: [
        "**Beaded** als je net begint of tricks wilt doen: je voelt waar het touw is en het geluid geeft het ritme aan.",
        "**PVC** als je snelheid zoekt: double unders, intervallen en lange sessies.",
        "De lengte is geen probleem: elk touw pas je thuis aan met een schaar. En twijfel je nog, beantwoord dan deze e-mail en we helpen je.",
      ],
      cta: "Nog eens bekijken",
    },
    site_1: {
      subject: "Zocht je iets?",
      preheader: "Waar je begint bij Paat Jumps.",
      title: "Zocht je iets?",
      body: [
        "Weet je niet waar je moet beginnen? We hebben twee soorten touwen. Het verschil zit in hoe je ermee springt:",
      ],
      after: [
        "Zoek je iets specifieks? Beantwoord deze e-mail en we helpen je kiezen.",
      ],
      cta: "Alle touwen bekijken",
    },
    post_1a: {
      subject: "Bedankt voor je eerste bestelling",
      preheader: "We zijn bezig met je bestelling.",
      title: "Bedankt voor je vertrouwen",
      body: [
        "We zijn bezig met je bestelling. Zodra die verstuurd is, krijg je een e-mail met de track & trace.",
        "Heb je vragen over je bestelling of het touw? Beantwoord deze e-mail. Je krijgt antwoord van een mens, niet van een bot.",
        "Veel springplezier.",
      ],
      cta: "Naar de winkel",
    },
    post_1b: {
      subject: "Fijn dat je terug bent",
      preheader: "Dat je weer bestelt, is het mooiste wat ons kan gebeuren.",
      title: "Fijn dat je terug bent",
      body: [
        "Dat je weer bij ons bestelt, is het mooiste wat ons kan gebeuren. We zijn bezig met je bestelling, en zodra die verstuurd is krijg je een e-mail met de track & trace.",
        "Is er iets? Je weet het: beantwoord deze e-mail.",
      ],
      cta: "Naar de winkel",
    },
    post_2: {
      subject: "Je touw op maat in één minuut",
      preheader: "De lengte, de techniek en hoe het lang meegaat.",
      title: "Maak het op maat",
      body: [
        "**De lengte.** Ga met één voet op het midden van het touw staan: de handvatten moeten tot je oksel komen. Knip het teveel stukje bij beetje af met een schaar. Begin je net, laat het dan iets langer.",
        "**Het draaien.** Ellebogen dicht bij je lichaam en draai vanuit je polsen, niet vanuit je armen. Spring laag: een paar centimeter is genoeg.",
        "**De ondergrond.** Het liefst hout, rubber of een mat. Ruw asfalt slijt elk touw.",
        "**Opbergen.** Recht of ruim opgerold, zonder knopen en uit de zon.",
      ],
      after: [
        "Klopt er iets niet aan jouw touw? Beantwoord deze e-mail en we lossen het op.",
      ],
    },
    post_3: {
      subject: "Zin om de andere te proberen?",
      preheader: "Wat er meestal na het eerste touw komt.",
      title: "Wat er meestal daarna komt",
      body: [
        "Veel mensen hebben ze uiteindelijk allebei: beaded voor ritme en tricks, PVC voor snelheid. Mocht je er nog een missen:",
      ],
      cta: "Alle touwen bekijken",
    },
    review_1: {
      subject: "Hoe bevalt je touw?",
      preheader: "Vertel het ons in een minuut.",
      title: "Hoe bevalt je touw?",
      body: [
        "Je hebt je bestelling nu een paar dagen en we horen graag wat je ervan vindt. Het kost een minuut: kies je sterren en vertel hoe het gaat.",
        "Je beoordeling helpt anderen bij het kiezen van hun touw, en ons om beter te worden.",
      ],
      after: [
        "Ging er iets mis? Beantwoord deze e-mail, dan lossen we het op.",
      ],
      cta: "Mijn mening geven",
    },
    review_2: {
      subject: "Help je ons even?",
      preheader: "Eén minuut die voor een klein merk veel uitmaakt.",
      title: "Help je ons even?",
      body: [
        "We zijn een klein merk en het helpt ons het meest om te weten hoe het gaat met wat je kocht: wat je goed vindt, wat je zou veranderen en waarvoor je het gebruikt.",
        "Een paar zinnen is genoeg. We zetten hem ongewijzigd op de site, goed of slecht.",
      ],
      cta: "Mijn mening geven",
    },
    winback_1: {
      subject: "Lang niet samen gesprongen",
      preheader: "Neem een kijkje bij de touwen.",
      title: "Lang niet samen gesprongen",
      body: [
        "Je laatste bestelling is alweer een paar maanden geleden. Is je touw aan vervanging toe, of heb je zin in een andere kleur? Dit zijn de populairste:",
      ],
      cta: "Alle touwen bekijken",
    },
    winback_2: {
      subject: "Welke mis je nog?",
      preheader: "Beaded, PVC of allebei.",
      title: "Welke mis je nog?",
      body: ["Elk touw is ergens goed in. Mocht je er nog een missen:"],
      after: [
        "Zoek je iets specifieks? Beantwoord deze e-mail en we zeggen je welke bij je past.",
      ],
      cta: "Alle touwen bekijken",
    },
    winback_3: {
      subject: "Een korte vraag",
      preheader: "Beantwoord deze e-mail, we lezen hem zelf.",
      title: "Een korte vraag",
      body: [
        "Je hebt al een tijdje niets bij ons besteld en we horen graag waarom.",
        "Kon je niet vinden wat je zocht? Ging er iets mis met je bestelling? Of is je touw gewoon nog zo goed als nieuw?",
        "Beantwoord deze e-mail met wat je wilt, al is het maar één regel. We lezen hem zelf en het helpt ons om het beter te doen.",
        "Bedankt,\nHet team van Paat Jumps",
      ],
    },
    back_in_stock: {
      subject: "Weer op voorraad: {product}",
      preheader: "Het touw waar je naar vroeg, is er weer.",
      title: "Het is er weer",
      body: [
        "Je vroeg ons een seintje te geven, dus bij deze: het touw dat je wilde, is weer op voorraad.",
      ],
      after: [
        "We kunnen het niet voor je apart houden, dus wacht niet te lang als je het wilt.",
      ],
      cta: "Ik wil het",
    },
  },
};
