import type { Locale } from "./config";

// Política de devoluciones (/politica-de-devoluciones). El plazo también se
// menciona en los emails (lib/flows/copy) y en la política de reembolso de
// Shopify, que es la que enlaza el checkout: si cambia uno, revisar los tres.
export const RETURN_DAYS = 15;
export const RETURNS_EMAIL = "contacto@paatjumps.com";
export const RETURNS_UPDATED_AT = "2026-12-30";

type ReturnsPolicy = {
  title: string;
  description: string;
  intro: string;
  sections: { title: string; body: string[] }[];
};

const d = RETURN_DAYS;
const mail = RETURNS_EMAIL;

export const returnsPolicy: Record<Locale, ReturnsPolicy> = {
  es: {
    title: "Política de devoluciones",
    description: `Tienes ${d} días desde que recibes tu comba para devolverla. Así se pide la devolución y así te devolvemos el dinero.`,
    intro: `Tienes ${d} días naturales desde que recibes tu pedido para devolverlo, sin dar explicaciones.`,
    sections: [
      {
        title: "Condiciones",
        body: [
          "La comba tiene que estar sin usar, como la recibiste, con sus etiquetas y en su embalaje original. Necesitarás también el recibo o comprobante de compra.",
        ],
      },
      {
        title: "Cómo pedir la devolución",
        body: [
          `Escríbenos a ${mail} dentro del plazo con tu número de pedido.`,
          "Si todo está en orden, te mandamos la etiqueta de envío y las instrucciones para entregar el paquete. No nos envíes nada antes de escribirnos: no podemos aceptar paquetes sin una devolución solicitada.",
        ],
      },
      {
        title: "Reembolso",
        body: [
          "Cuando recibamos y revisemos el paquete, te avisaremos. Si se aprueba, te devolveremos el dinero en la misma forma de pago en un máximo de 10 días hábiles. Tu banco puede tardar algo más en reflejarlo.",
        ],
      },
      {
        title: "Cambios",
        body: [
          "Si quieres otro color o modelo, devuelve la comba y haz un pedido nuevo. Es la forma más rápida.",
        ],
      },
      {
        title: "Pedido dañado o equivocado",
        body: [
          `Revisa el pedido al recibirlo. Si llega dañado, con un defecto o no es lo que pediste, escríbenos cuanto antes a ${mail} y lo solucionamos.`,
        ],
      },
      {
        title: "Tus derechos",
        body: [
          "Esta política no limita los derechos que te da la ley como consumidor, incluidos el desistimiento de 14 días en la Unión Europea y la garantía legal.",
        ],
      },
    ],
  },
  en: {
    title: "Returns policy",
    description: `You have ${d} days from delivery to return your jump rope. Here is how to request a return and how we refund you.`,
    intro: `You have ${d} calendar days from the day you receive your order to return it, no explanation needed.`,
    sections: [
      {
        title: "Conditions",
        body: [
          "The rope must be unused, in the condition you received it, with its tags and in its original packaging. You will also need the receipt or proof of purchase.",
        ],
      },
      {
        title: "How to request a return",
        body: [
          `Email us at ${mail} within that period with your order number.`,
          "If everything is in order, we will send you a shipping label and instructions for handing over the parcel. Please don't send anything before writing to us: we can't accept parcels without a requested return.",
        ],
      },
      {
        title: "Refunds",
        body: [
          "We will let you know once we have received and checked the parcel. If the refund is approved, we will return the money to your original payment method within 10 business days. Your bank may take a little longer to show it.",
        ],
      },
      {
        title: "Exchanges",
        body: [
          "If you want another colour or model, return the rope and place a new order. It is the fastest way.",
        ],
      },
      {
        title: "Damaged or wrong order",
        body: [
          `Check your order when it arrives. If it is damaged, faulty or not what you ordered, email us as soon as possible at ${mail} and we will sort it out.`,
        ],
      },
      {
        title: "Your rights",
        body: [
          "This policy does not limit your legal rights as a consumer, including the 14-day right of withdrawal in the European Union and the legal guarantee.",
        ],
      },
    ],
  },
  it: {
    title: "Politica di reso",
    description: `Hai ${d} giorni dalla consegna per restituire la tua corda. Ecco come richiedere il reso e come ti rimborsiamo.`,
    intro: `Hai ${d} giorni di calendario da quando ricevi l'ordine per restituirlo, senza dare spiegazioni.`,
    sections: [
      {
        title: "Condizioni",
        body: [
          "La corda deve essere non usata, come l'hai ricevuta, con le etichette e nella confezione originale. Ti servirà anche la ricevuta o la prova d'acquisto.",
        ],
      },
      {
        title: "Come richiedere il reso",
        body: [
          `Scrivici a ${mail} entro questo termine con il numero d'ordine.`,
          "Se è tutto in regola, ti mandiamo l'etichetta di spedizione e le istruzioni per consegnare il pacco. Non inviarci nulla prima di averci scritto: non possiamo accettare pacchi senza un reso richiesto.",
        ],
      },
      {
        title: "Rimborso",
        body: [
          "Ti avviseremo quando avremo ricevuto e controllato il pacco. Se il rimborso è approvato, ti restituiremo i soldi con lo stesso metodo di pagamento entro 10 giorni lavorativi. La tua banca potrebbe impiegare un po' di più ad accreditarlo.",
        ],
      },
      {
        title: "Cambi",
        body: [
          "Se vuoi un altro colore o modello, restituisci la corda e fai un nuovo ordine. È il modo più rapido.",
        ],
      },
      {
        title: "Ordine danneggiato o sbagliato",
        body: [
          `Controlla l'ordine quando arriva. Se è danneggiato, difettoso o non è quello che hai ordinato, scrivici il prima possibile a ${mail} e lo risolviamo.`,
        ],
      },
      {
        title: "I tuoi diritti",
        body: [
          "Questa politica non limita i diritti che la legge ti riconosce come consumatore, compresi il recesso di 14 giorni nell'Unione Europea e la garanzia legale.",
        ],
      },
    ],
  },
  pt: {
    title: "Política de devoluções",
    description: `Tens ${d} dias a partir da entrega para devolver a tua corda. Vê como pedir a devolução e como te reembolsamos.`,
    intro: `Tens ${d} dias de calendário a partir do momento em que recebes a encomenda para a devolver, sem dar explicações.`,
    sections: [
      {
        title: "Condições",
        body: [
          "A corda tem de estar por usar, tal como a recebeste, com as etiquetas e na embalagem original. Também vais precisar do recibo ou comprovativo de compra.",
        ],
      },
      {
        title: "Como pedir a devolução",
        body: [
          `Escreve-nos para ${mail} dentro do prazo com o número da encomenda.`,
          "Se estiver tudo em ordem, enviamos-te a etiqueta de envio e as instruções para entregar o pacote. Não nos envies nada antes de nos escreveres: não podemos aceitar pacotes sem uma devolução pedida.",
        ],
      },
      {
        title: "Reembolso",
        body: [
          "Avisamos-te quando recebermos e verificarmos o pacote. Se for aprovado, devolvemos-te o dinheiro no mesmo método de pagamento num máximo de 10 dias úteis. O teu banco pode demorar um pouco mais a mostrá-lo.",
        ],
      },
      {
        title: "Trocas",
        body: [
          "Se quiseres outra cor ou modelo, devolve a corda e faz uma nova encomenda. É a forma mais rápida.",
        ],
      },
      {
        title: "Encomenda danificada ou errada",
        body: [
          `Verifica a encomenda quando a receberes. Se chegar danificada, com defeito ou não for o que pediste, escreve-nos o quanto antes para ${mail} e resolvemos.`,
        ],
      },
      {
        title: "Os teus direitos",
        body: [
          "Esta política não limita os direitos que a lei te dá como consumidor, incluindo a livre resolução em 14 dias na União Europeia e a garantia legal.",
        ],
      },
    ],
  },
  fr: {
    title: "Politique de retour",
    description: `Vous avez ${d} jours après la livraison pour renvoyer votre corde. Voici comment demander un retour et être remboursé.`,
    intro: `Vous avez ${d} jours calendaires à compter de la réception de votre commande pour la renvoyer, sans avoir à vous justifier.`,
    sections: [
      {
        title: "Conditions",
        body: [
          "La corde doit être non utilisée, telle que vous l'avez reçue, avec ses étiquettes et dans son emballage d'origine. Il vous faudra aussi le reçu ou une preuve d'achat.",
        ],
      },
      {
        title: "Comment demander un retour",
        body: [
          `Écrivez-nous à ${mail} dans ce délai avec votre numéro de commande.`,
          "Si tout est en ordre, nous vous envoyons l'étiquette d'expédition et les instructions pour déposer le colis. N'envoyez rien avant de nous avoir écrit : nous ne pouvons pas accepter de colis sans demande de retour.",
        ],
      },
      {
        title: "Remboursement",
        body: [
          "Nous vous prévenons dès que nous avons reçu et vérifié le colis. Si le remboursement est accepté, nous vous remboursons sur le même moyen de paiement sous 10 jours ouvrés maximum. Votre banque peut mettre un peu plus de temps à l'afficher.",
        ],
      },
      {
        title: "Échanges",
        body: [
          "Si vous voulez une autre couleur ou un autre modèle, renvoyez la corde et passez une nouvelle commande. C'est le plus rapide.",
        ],
      },
      {
        title: "Commande abîmée ou erronée",
        body: [
          `Vérifiez votre commande à la réception. Si elle est abîmée, défectueuse ou ne correspond pas à votre achat, écrivez-nous au plus vite à ${mail} et nous trouverons une solution.`,
        ],
      },
      {
        title: "Vos droits",
        body: [
          "Cette politique ne limite pas les droits que la loi vous accorde en tant que consommateur, y compris le droit de rétractation de 14 jours dans l'Union européenne et la garantie légale.",
        ],
      },
    ],
  },
  nl: {
    title: "Retourbeleid",
    description: `Je hebt ${d} dagen na ontvangst om je springtouw terug te sturen. Zo vraag je een retour aan en zo krijg je je geld terug.`,
    intro: `Je hebt ${d} kalenderdagen vanaf de ontvangst van je bestelling om die terug te sturen, zonder opgave van reden.`,
    sections: [
      {
        title: "Voorwaarden",
        body: [
          "Het springtouw moet ongebruikt zijn, zoals je het hebt ontvangen, met de labels en in de originele verpakking. Je hebt ook de bon of een aankoopbewijs nodig.",
        ],
      },
      {
        title: "Zo vraag je een retour aan",
        body: [
          `Mail ons binnen de termijn op ${mail} met je bestelnummer.`,
          "Als alles in orde is, sturen we je het verzendlabel en de instructies om het pakket af te geven. Stuur niets op voordat je ons hebt gemaild: we kunnen geen pakketten aannemen zonder aangevraagde retour.",
        ],
      },
      {
        title: "Terugbetaling",
        body: [
          "We laten het je weten zodra we het pakket hebben ontvangen en gecontroleerd. Bij goedkeuring krijg je je geld binnen maximaal 10 werkdagen terug via dezelfde betaalmethode. Bij je bank kan het iets langer duren voordat je het ziet.",
        ],
      },
      {
        title: "Ruilen",
        body: [
          "Wil je een andere kleur of een ander model? Stuur het springtouw terug en plaats een nieuwe bestelling. Dat gaat het snelst.",
        ],
      },
      {
        title: "Beschadigde of verkeerde bestelling",
        body: [
          `Controleer je bestelling bij ontvangst. Is die beschadigd, defect of niet wat je hebt besteld? Mail ons zo snel mogelijk op ${mail}, dan lossen we het op.`,
        ],
      },
      {
        title: "Je rechten",
        body: [
          "Dit beleid beperkt je wettelijke rechten als consument niet, waaronder het herroepingsrecht van 14 dagen in de Europese Unie en de wettelijke garantie.",
        ],
      },
    ],
  },
  de: {
    title: "Rückgaberichtlinie",
    description: `Du hast ab Erhalt ${d} Tage Zeit, dein Springseil zurückzugeben. So meldest du die Rückgabe an und so bekommst du dein Geld zurück.`,
    intro: `Du hast ab Erhalt deiner Bestellung ${d} Kalendertage Zeit, sie ohne Angabe von Gründen zurückzugeben.`,
    sections: [
      {
        title: "Bedingungen",
        body: [
          "Das Seil muss unbenutzt sein, so wie du es erhalten hast, mit Etiketten und in der Originalverpackung. Du brauchst außerdem die Rechnung oder einen Kaufnachweis.",
        ],
      },
      {
        title: "So meldest du eine Rückgabe an",
        body: [
          `Schreib uns innerhalb der Frist an ${mail} und nenne deine Bestellnummer.`,
          "Wenn alles passt, schicken wir dir das Versandetikett und die Anleitung zur Abgabe des Pakets. Bitte schick nichts los, bevor du uns geschrieben hast: Pakete ohne angemeldete Rückgabe können wir nicht annehmen.",
        ],
      },
      {
        title: "Erstattung",
        body: [
          "Wir geben dir Bescheid, sobald wir das Paket erhalten und geprüft haben. Wird die Erstattung genehmigt, bekommst du dein Geld innerhalb von höchstens 10 Werktagen über dieselbe Zahlungsart zurück. Bei deiner Bank kann es etwas länger dauern, bis es sichtbar ist.",
        ],
      },
      {
        title: "Umtausch",
        body: [
          "Wenn du eine andere Farbe oder ein anderes Modell möchtest, gib das Seil zurück und bestell neu. So geht es am schnellsten.",
        ],
      },
      {
        title: "Beschädigte oder falsche Bestellung",
        body: [
          `Prüfe deine Bestellung, wenn sie ankommt. Ist sie beschädigt, fehlerhaft oder nicht das, was du bestellt hast, schreib uns so bald wie möglich an ${mail}, und wir finden eine Lösung.`,
        ],
      },
      {
        title: "Deine Rechte",
        body: [
          "Diese Richtlinie schränkt deine gesetzlichen Rechte als Verbraucher nicht ein, einschließlich des 14-tägigen Widerrufsrechts in der Europäischen Union und der gesetzlichen Gewährleistung.",
        ],
      },
    ],
  },
};
