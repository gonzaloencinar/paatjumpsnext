import type { FlowCopy } from "./types";

const doubts =
  "Fragen zum Seil oder zum Versand? Antworte einfach auf diese E-Mail, wir melden uns persönlich.";

export const de: FlowCopy = {
  common: {
    tagline: "Handgefertigte Springseile",
    units: "Stk.",
    total: "Gesamt",
    shipping: "Kostenloser Versand in der EU ab 100 €.",
    shippingFree: "Deine Bestellung wird bereits kostenlos versendet.",
    returns: "14 Tage Rückgaberecht, falls es dir nicht zusagt.",
    codeAuto:
      "Über den Button wird er automatisch angewendet. Du kannst ihn auch an der Kasse eingeben. Er gilt für Packs, aber nicht zusammen mit anderen Codes.",
    beaded: "Beaded Springseile",
    beadedText: "Gewicht und Rhythmus. Zum Lernen und für Freestyle.",
    pvc: "PVC-Springseile",
    pvcText: "Leicht und schnell. Für Double Unders und Training.",
    reason:
      "Du bekommst diese E-Mail, weil du dich auf paatjumps.com angemeldet hast.",
    reasonStock:
      "Du bekommst diese E-Mail, weil du auf paatjumps.com um eine Benachrichtigung gebeten hast.",
    unsubscribe: "Abmelden",
  },
  emails: {
    welcome_1: {
      subject: "Du bist dabei: hier sind deine {pct} %",
      preheader: "Code {code} für deine erste Bestellung.",
      title: "Du bist dabei",
      body: [
        "Danke für deine Anmeldung. Bei Paat Jumps montieren wir in Spanien von Hand die Seile, die wir uns am Anfang selbst gewünscht hätten.",
        "Wie versprochen: {pct} % auf deine erste Bestellung:",
      ],
      cta: "Meine {pct} % einlösen",
    },
    welcome_1b: {
      subject: "Übersehen? Deine {pct} % warten noch",
      preheader: "{code}: {pct} % auf deine erste Bestellung.",
      title: "Deine {pct} % warten noch",
      body: [
        "Wir haben dir den Code gestern geschickt, vielleicht ist er im Postfach untergegangen. Er gilt für deine erste Bestellung bei Paat Jumps:",
      ],
      cta: "Meine {pct} % einlösen",
    },
    welcome_2: {
      subject: "Unsere beliebtesten Seile",
      preheader: "Du weißt nicht, wo du anfangen sollst? Fang hier an.",
      title: "Die beliebtesten",
      body: [
        "Wenn du nicht weißt, wo du anfangen sollst: Das sind die Seile, die am häufigsten bestellt werden:",
      ],
      after: [
        "Denk dran: Mit **{code}** bekommst du {pct} % auf deine erste Bestellung.",
      ],
      cta: "Alle Seile ansehen",
    },
    welcome_3: {
      subject: "Warum wir Springseile bauen",
      preheader: "Über sechs Jahre Seilspringen und was wir gelernt haben.",
      title: "Über sechs Jahre Seilspringen",
      body: [
        "Paat Jumps ist aus über sechs Jahren Leidenschaft fürs Seilspringen entstanden: lernen, besser werden und Tausenden von Menschen helfen, diesen Sport zu entdecken.",
        "Nicht alle Springseile sind gleich. Unsere haben ein dickes Seil mit **4 mm oder mehr**, üblich sind 2,5: Sie haben genau das richtige Gewicht, drehen stabil und halten lange.",
        "Jedes einzelne wird in Spanien von Hand montiert.",
      ],
      cta: "Seile entdecken",
    },
    welcome_4: {
      subject: "Dein Springseil in 3 Schritten",
      preheader: "Welcher Typ zu dir passt und wie lang es sein sollte.",
      title: "Gleich das richtige finden",
      body: [
        "**1. Wähle den Typ.** Wenn du anfängst oder Tricks machen willst, nimm Beaded: Gewicht und Klang der Perlen geben den Rhythmus vor. Für Tempo und Double Unders nimm PVC.",
        "**2. Miss nach.** Stell dich mit einem Fuß auf die Mitte des Seils und zieh die Griffe hoch. Sie sollten bis zur Achsel reichen. Wenn du anfängst, lass es etwas länger.",
        "**3. Schneide es zu.** Alle Seile kommen lang an und sind mit einer Schere in einer Minute angepasst. Schneide nach und nach: Kürzer geht immer, länger nicht mehr.",
      ],
      after: [
        "Du schwankst zwischen zwei Seilen? Antworte auf diese E-Mail, erzähl uns, wie du trainierst, und wir sagen dir, welches passt.",
      ],
      cta: "Mein Seil auswählen",
    },
    welcome_5: {
      subject: "Deine {pct} % sind noch gültig",
      preheader: "Beaded oder PVC? Beide mit {pct} % Rabatt.",
      title: "Welches passt zu dir?",
      body: ["Dein Code **{code}** wartet noch auf dich. Womit fängst du an?"],
      cta: "Meine {pct} % einlösen",
    },
    welcome_6: {
      subject: "Versand und Rückgabe ohne Überraschungen",
      preheader: "Versand innerhalb von 24 h und 14 Tage Rückgaberecht.",
      title: "Bestell in Ruhe",
      body: [
        "**Versand innerhalb von 24 h** aus Spanien, in wenigen Tagen bei dir.",
        "**Kostenloser Versand** in der EU ab 100 €.",
        "**14 Tage Rückgaberecht**, unbenutzt und in der Originalverpackung.",
        "**Ein echter Mensch am anderen Ende.** Wenn du etwas brauchst, antworte auf diese E-Mail.",
      ],
      after: [
        "Und deine {pct} % Willkommensrabatt sind mit **{code}** noch gültig.",
      ],
      cta: "Zum Shop",
    },
    welcome_7: {
      subject: "Letzte Erinnerung: deine {pct} % zum Start",
      preheader: "Das ist die letzte E-Mail zu deinem Code.",
      title: "Letzte Erinnerung",
      body: [
        "Wir nerven dich nicht weiter: Das ist die letzte E-Mail zu deinem Willkommenscode.",
      ],
      after: [
        "Ab jetzt schreiben wir dir, wenn es etwas zu erzählen gibt: neue Seile, Tricks und Aktionen.",
      ],
      cta: "Meine {pct} % einlösen",
    },
    welcome_resend: {
      subject: "Hier sind deine {pct} % noch einmal",
      preheader: "Dein Code {code}, falls du ihn verloren hast.",
      title: "Deine {pct} %, noch einmal",
      body: [
        "Du hast den Code noch einmal angefordert, hier ist er. Du warst schon angemeldet und musst nichts weiter tun. Er gilt für deine erste Bestellung:",
      ],
      after: [doubts],
      cta: "Meine {pct} % einlösen",
    },
    checkout_1: {
      subject: "Deine Bestellung wartet auf dich",
      preheader: "Wir haben alles so gespeichert, wie du es verlassen hast.",
      title: "Das hast du vergessen",
      body: [
        "Wir haben alles so gespeichert, wie du es verlassen hast. Wenn du so weit bist, brauchst du nur eine Minute.",
      ],
      after: [doubts],
      cta: "Bestellung abschließen",
    },
    checkout_2: {
      subject: "Gute Wahl",
      preheader: "Was du bekommst und warum es lange hält.",
      title: "Gute Wahl",
      body: [
        "Ein Seil mit 4 mm oder mehr statt der üblichen 2,5, Griffe mit festem Halt und von Hand in Spanien montiert. Es ist zum vielen Springen gemacht und kommt mit eigener Tasche, damit du es überallhin mitnehmen kannst.",
      ],
      after: [doubts],
      cta: "Bestellung abschließen",
    },
    checkout_3: {
      subject: "Nicht überzeugt? Schick es zurück",
      preheader: "14 Tage Bedenkzeit, ohne Risiko.",
      title: "Bestell ohne Risiko",
      body: [
        "**14 Tage Rückgaberecht**, unbenutzt und in der Originalverpackung.",
        "**Versand innerhalb von 24 h** aus Spanien, in wenigen Tagen bei dir.",
        "**Genau deine Länge**: zu Hause mit der Schere angepasst.",
      ],
      cta: "Bestellung abschließen",
    },
    checkout_4a: {
      subject: "{pct} % für deine Bestellung",
      preheader: "{code}: {pct} % auf das, was noch im Warenkorb liegt.",
      title: "{pct} % Rabatt",
      body: [
        "Wenn das deine erste Bestellung bei Paat Jumps ist, bekommst du {pct} % darauf:",
      ],
      cta: "Bestellung abschließen",
    },
    checkout_4b: {
      subject: "Können wir helfen?",
      preheader: "Wenn du unsicher bist, frag uns.",
      title: "Können wir helfen?",
      body: [
        "Deine Bestellung ist noch offen. Wenn du eine Frage zum Seiltyp, zur Länge oder zum Versand hast, antworte auf diese E-Mail und wir melden uns persönlich.",
      ],
      cta: "Bestellung abschließen",
    },
    checkout_5: {
      subject: "Letzte Erinnerung: {pct} % auf diese Bestellung",
      preheader: "Das ist die letzte E-Mail zu dieser Bestellung.",
      title: "Letzte Erinnerung",
      body: [
        "Wir nerven dich nicht weiter: Das ist die letzte E-Mail zu dieser Bestellung. Dein Code gilt dafür noch immer.",
      ],
      cta: "Bestellung abschließen",
    },
    cart_1: {
      subject: "Sollen wir es dir aufheben?",
      preheader: "Was du im Warenkorb gelassen hast, ist noch da.",
      title: "Noch in deinem Warenkorb",
      body: [
        "Alles ist da, wo du es gelassen hast. Wenn du so weit bist, brauchst du nur eine Minute.",
      ],
      after: [doubts],
      cta: "Bestellung abschließen",
    },
    cart_2: {
      subject: "Schau es dir zu Hause an, ohne Risiko",
      preheader: "Versand innerhalb von 24 h und 14 Tage Rückgaberecht.",
      title: "Entscheide zu Hause",
      body: [
        "Fotos helfen, aber ein Springseil versteht man erst, wenn man es in der Hand hat. Falls es nicht das ist, was du erwartet hast:",
        "**14 Tage Rückgaberecht**, unbenutzt und in der Originalverpackung.",
        "**Versand innerhalb von 24 h** aus Spanien, in wenigen Tagen bei dir.",
      ],
      cta: "Bestellung abschließen",
    },
    cart_3a: {
      subject: "Dein Warenkorb mit {pct} % Rabatt",
      preheader: "{code}: {pct} % auf deine erste Bestellung.",
      title: "{pct} % Rabatt",
      body: [
        "Wenn das deine erste Bestellung bei Paat Jumps ist, bekommst du {pct} % darauf:",
      ],
      cta: "Bestellung abschließen",
    },
    cart_3b: {
      subject: "Fragen zu deinem Warenkorb?",
      preheader: "Wenn du unsicher bist, frag uns.",
      title: "Können wir helfen?",
      body: [
        "Dein Warenkorb wartet noch. Wenn du eine Frage zum Seiltyp, zur Länge oder zum Versand hast, antworte auf diese E-Mail und wir melden uns persönlich.",
      ],
      cta: "Bestellung abschließen",
    },
    browse_1: {
      subject: "{product}",
      preheader: "Falls du noch einmal schauen möchtest.",
      title: "Gute Wahl",
      body: ["Hier ist es, falls du noch einmal schauen möchtest:"],
      cta: "Noch einmal ansehen",
    },
    browse_2: {
      subject: "Beaded oder PVC?",
      preheader: "Wir helfen dir, gleich das richtige zu finden.",
      title: "Gleich das richtige finden",
      body: [
        "**Beaded**, wenn du anfängst oder Tricks machen willst: Du spürst, wo das Seil ist, und der Klang gibt den Rhythmus vor.",
        "**PVC**, wenn du Tempo willst: Double Unders, Intervalle und lange Einheiten.",
        "Die Länge ist kein Problem: Alle Seile passt du zu Hause mit einer Schere an. Und wenn du noch unsicher bist, antworte auf diese E-Mail und wir helfen dir.",
      ],
      cta: "Noch einmal ansehen",
    },
    site_1: {
      subject: "Hast du etwas gesucht?",
      preheader: "So findest du dich bei Paat Jumps zurecht.",
      title: "Hast du etwas gesucht?",
      body: [
        "Wenn du nicht weißt, wo du anfangen sollst: Wir haben zwei Arten von Seilen. Der Unterschied liegt darin, wie du damit springst:",
      ],
      after: [
        "Suchst du etwas Bestimmtes? Antworte auf diese E-Mail und wir helfen dir bei der Auswahl.",
      ],
      cta: "Alle Seile ansehen",
    },
    post_1a: {
      subject: "Danke für deine erste Bestellung",
      preheader: "Wir kümmern uns um deine Bestellung.",
      title: "Danke für dein Vertrauen",
      body: [
        "Wir kümmern uns um deine Bestellung. Sobald sie unterwegs ist, bekommst du eine E-Mail mit der Sendungsverfolgung.",
        "Bei Fragen zur Bestellung oder zum Seil antworte einfach auf diese E-Mail. Es antwortet ein Mensch, kein Bot.",
        "Viel Spaß beim Springen.",
      ],
      cta: "Zum Shop",
    },
    post_1b: {
      subject: "Schön, dass du wieder da bist",
      preheader:
        "Dass du wieder bestellst, ist das Beste, was uns passieren kann.",
      title: "Schön, dass du wieder da bist",
      body: [
        "Dass du wieder bei uns bestellst, ist das Beste, was uns passieren kann. Wir kümmern uns um deine Bestellung, und sobald sie unterwegs ist, bekommst du eine E-Mail mit der Sendungsverfolgung.",
        "Wenn etwas ist, weißt du ja: Antworte auf diese E-Mail.",
      ],
      cta: "Zum Shop",
    },
    post_2: {
      subject: "Dein Seil in einer Minute angepasst",
      preheader: "Länge, Technik und wie es lange hält.",
      title: "Pass es an dich an",
      body: [
        "**Die Länge.** Stell dich mit einem Fuß auf die Mitte des Seils: Die Griffe sollten bis zur Achsel reichen. Schneide das überschüssige Seil nach und nach mit einer Schere ab. Wenn du anfängst, lass es etwas länger.",
        "**Die Drehung.** Ellbogen nah am Körper und aus den Handgelenken drehen, nicht aus den Armen. Spring flach: Ein paar Zentimeter reichen.",
        "**Der Boden.** Am besten Holz, Gummi oder eine Matte. Rauer Asphalt nutzt jedes Seil ab.",
        "**Die Aufbewahrung.** Gerade oder locker aufgerollt, ohne Knoten und nicht in der Sonne.",
      ],
      after: [
        "Stimmt etwas mit deinem Seil nicht? Antworte auf diese E-Mail und wir finden eine Lösung.",
      ],
    },
    post_3: {
      subject: "Lust auf das andere?",
      preheader: "Was meistens nach dem ersten Seil kommt.",
      title: "Was meistens danach kommt",
      body: [
        "Viele haben am Ende beide: Beaded für Rhythmus und Tricks, PVC fürs Tempo. Falls dir noch eins fehlt:",
      ],
      cta: "Alle Seile ansehen",
    },
    review_1: {
      subject: "Wie ist dein Springseil?",
      preheader: "Erzähl es uns in einer Minute.",
      title: "Wie ist dein Springseil?",
      body: [
        "Du hast deine Bestellung jetzt seit ein paar Tagen und wir würden gern wissen, wie du sie findest. Es dauert eine Minute: Wähle deine Sterne und erzähl uns, wie es läuft.",
        "Deine Bewertung hilft anderen bei der Wahl ihres Seils und uns, besser zu werden.",
      ],
      after: [
        "Ist etwas schiefgelaufen? Antworte auf diese E-Mail, dann bringen wir es in Ordnung.",
      ],
      cta: "Meine Meinung schreiben",
    },
    review_2: {
      subject: "Hilfst du uns kurz?",
      preheader: "Eine Minute, die einer kleinen Marke viel bringt.",
      title: "Hilfst du uns kurz?",
      body: [
        "Wir sind eine kleine Marke, und am meisten hilft uns zu wissen, wie du mit deinem Seil zurechtkommst: was dir gefällt, was du ändern würdest und wofür du es nutzt.",
        "Ein paar Sätze reichen. Wir veröffentlichen sie unverändert auf der Website, ob gut oder schlecht.",
      ],
      cta: "Meine Meinung schreiben",
    },
    winback_1: {
      subject: "Wir sind lange nicht zusammen gesprungen",
      preheader: "Schau dir die Seile an.",
      title: "Lange nicht zusammen gesprungen",
      body: [
        "Deine letzte Bestellung ist ein paar Monate her. Falls dein Seil Ersatz braucht oder du Lust auf eine andere Farbe hast, sind das die beliebtesten:",
      ],
      cta: "Alle Seile ansehen",
    },
    winback_2: {
      subject: "Welches fehlt dir noch?",
      preheader: "Beaded, PVC oder beide.",
      title: "Welches fehlt dir noch?",
      body: ["Jedes hat seine Stärke. Falls dir noch eins fehlt:"],
      after: [
        "Und wenn du etwas Bestimmtes suchst, antworte auf diese E-Mail und wir sagen dir, welches passt.",
      ],
      cta: "Alle Seile ansehen",
    },
    winback_3: {
      subject: "Eine kurze Frage",
      preheader: "Antworte auf diese E-Mail, wir lesen sie selbst.",
      title: "Eine kurze Frage",
      body: [
        "Du hast schon länger nichts bei uns bestellt und wir würden gern wissen, warum.",
        "Hast du nicht gefunden, was du gesucht hast? Lief etwas mit deiner Bestellung schief? Oder ist dein Seil einfach noch wie am ersten Tag?",
        "Antworte auf diese E-Mail mit was auch immer, auch wenn es nur eine Zeile ist. Wir lesen sie selbst und es hilft uns, besser zu werden.",
        "Danke,\nDas Team von Paat Jumps",
      ],
    },
    back_in_stock: {
      subject: "Wieder da: {product}",
      preheader: "Das Seil, nach dem du gefragt hast, ist wieder verfügbar.",
      title: "Wieder da",
      body: [
        "Du wolltest Bescheid wissen, und hier sind wir: Das Seil, das du wolltest, ist wieder auf Lager.",
      ],
      after: [
        "Wir können es nicht reservieren. Wenn du es willst, warte besser nicht zu lange.",
      ],
      cta: "Ich will es",
    },
  },
};
