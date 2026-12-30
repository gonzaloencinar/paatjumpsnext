import type { FlowCopy } from "./types";

const doubts =
  "Any questions about the rope or shipping? Reply to this email and we'll get back to you.";

export const en: FlowCopy = {
  common: {
    tagline: "Handmade jump ropes",
    units: "pcs",
    total: "Total",
    shipping:
      "Free shipping in the EU on orders over €100 (over €35 in mainland Spain and the Balearics).",
    shippingFree: "Your order already ships free.",
    returns: "14 days to return it if it's not for you.",
    codeAuto:
      "Use the button and it applies by itself. You can also type it in at checkout. It works with packs, but not with other codes.",
    beaded: "Beaded ropes",
    beadedText: "Weight and rhythm. For learning and freestyle.",
    pvc: "PVC ropes",
    pvcText: "Light and fast. For double unders and training.",
    reason: "You're getting this email because you signed up at paatjumps.com.",
    reasonStock:
      "You're getting this email because you asked us for a stock alert at paatjumps.com.",
    unsubscribe: "Unsubscribe",
  },
  emails: {
    welcome_1: {
      subject: "You're in: here's your {pct}% off",
      preheader: "Code {code} for your first order.",
      title: "You're in",
      body: [
        "Thanks for signing up. At Paat Jumps we assemble by hand, in Spain, the ropes we wish we'd had when we started.",
        "As promised, here's {pct}% off your first order:",
      ],
      cta: "Use my {pct}% off",
    },
    welcome_1b: {
      subject: "Missed it? Your {pct}% off is still here",
      preheader: "{code}: {pct}% off your first order.",
      title: "Your {pct}% off is still here",
      body: [
        "We sent it yesterday, in case it got lost in your inbox. It's for your first order at Paat Jumps:",
      ],
      cta: "Use my {pct}% off",
    },
    welcome_2: {
      subject: "Our most popular ropes",
      preheader: "Not sure where to start? Start here.",
      title: "The most popular ones",
      body: [
        "If you're not sure where to start, these are the ropes people order most:",
      ],
      after: ["Remember: **{code}** gives you {pct}% off your first order."],
      cta: "See all ropes",
    },
    welcome_3: {
      subject: "Why we make jump ropes",
      preheader: "Over six years of jumping, and what we learned.",
      title: "Over six years of jumping",
      body: [
        "Paat Jumps grew out of more than six years of passion for jumping rope: learning, improving and helping thousands of people discover this sport.",
        "Not all ropes are the same. Ours use a thick cord, **4 mm or more**, when 2.5 is the norm: they have just the right weight, turn steadily and last.",
        "Each one is assembled by hand in Spain.",
      ],
      cta: "Meet the ropes",
    },
    welcome_4: {
      subject: "How to choose your rope in 3 steps",
      preheader: "Which type suits you and how long to cut it.",
      title: "Get it right first time",
      body: [
        "**1. Pick the type.** If you're starting out or want to do tricks, go beaded: the weight and sound of the beads set the rhythm. For speed and double unders, go PVC.",
        "**2. Measure.** Stand on the middle of the rope with one foot and pull the handles up. They should reach your armpits. If you're a beginner, leave it a little longer.",
        "**3. Cut.** Every rope arrives long and takes a minute to adjust with scissors. Cut a little at a time: you can always take more off, but you can't add it back.",
      ],
      after: [
        "Torn between two? Reply to this email, tell us how you train and we'll tell you which one.",
      ],
      cta: "Choose my rope",
    },
    welcome_5: {
      subject: "Your {pct}% off is still active",
      preheader: "Beaded or PVC? Both are {pct}% off for you.",
      title: "Which one is yours?",
      body: ["Your code **{code}** is still waiting. Pick where to start:"],
      cta: "Use my {pct}% off",
    },
    welcome_6: {
      subject: "Shipping and returns, no surprises",
      preheader: "Ships within 24 h and you have 14 days to return it.",
      title: "Take your time",
      body: [
        "**Ships within 24 h.** Delivery takes 24/48 h in mainland Spain and the Balearics, and a few days across the rest of Europe.",
        "**Free shipping** in the EU on orders over €100, and over €35 in mainland Spain and the Balearics.",
        "**14 days to return it**, unused and in its original packaging.",
        "**A real person on the other side.** If you need anything, just reply to this email.",
      ],
      after: [
        "And your {pct}% welcome discount is still active with **{code}**.",
      ],
      cta: "Go to the shop",
    },
    welcome_7: {
      subject: "Last call: your {pct}% welcome discount",
      preheader: "This is the last email we'll send about your code.",
      title: "Last call",
      body: [
        "We'll stop going on about it: this is the last email about your welcome code.",
      ],
      after: [
        "From now on we'll write when there's something worth telling you: new ropes, tricks and offers.",
      ],
      cta: "Use my {pct}% off",
    },
    welcome_resend: {
      subject: "Here's your {pct}% off again",
      preheader: "Your code {code}, in case you lost it.",
      title: "Your {pct}% off, again",
      body: [
        "You asked for the code again, so here it is. You were already on the list, so there's nothing else to do. It's for your first order:",
      ],
      after: [doubts],
      cta: "Use my {pct}% off",
    },
    checkout_1: {
      subject: "Your order is waiting for you",
      preheader: "We've saved it just as you left it.",
      title: "You left this behind",
      body: [
        "We've saved it just as you left it. Whenever you're ready, it takes a minute to finish.",
      ],
      after: [doubts],
      cta: "Finish my order",
    },
    checkout_2: {
      subject: "Good choice",
      preheader: "What you're getting and why it will last.",
      title: "Good choice",
      body: [
        "A cord of 4 mm or more instead of the usual 2.5, handles with a firm grip and assembled by hand in Spain. It's made to be jumped with a lot, and it comes with its own bag so you can take it anywhere.",
      ],
      after: [doubts],
      cta: "Finish my order",
    },
    checkout_3: {
      subject: "Not convinced? Send it back",
      preheader: "14 days to think it over, no risk.",
      title: "Buy with no risk",
      body: [
        "**14 days to return it**, unused and in its original packaging.",
        "**Ships within 24 h.** It takes 24/48 h in mainland Spain and the Balearics, and a few days across the rest of Europe.",
        "**The length you need**: adjust it at home with scissors.",
      ],
      cta: "Finish my order",
    },
    checkout_4a: {
      subject: "{pct}% off to finish your order",
      preheader: "{code}: {pct}% off what you left behind.",
      title: "{pct}% off",
      body: [
        "If this is your first order at Paat Jumps, here's {pct}% off it:",
      ],
      cta: "Finish my order",
    },
    checkout_4b: {
      subject: "Can we help?",
      preheader: "If something's holding you back, ask us.",
      title: "Can we help?",
      body: [
        "Your order is still unfinished. If it's because of a question about the type of rope, the length or shipping, reply to this email and we'll answer you ourselves.",
      ],
      cta: "Finish my order",
    },
    checkout_5: {
      subject: "Last call: {pct}% off this order",
      preheader: "This is the last email we'll send about this order.",
      title: "Last call",
      body: [
        "We won't bother you again: this is the last email about this order. Your code is still valid for it.",
      ],
      cta: "Finish my order",
    },
    cart_1: {
      subject: "Shall we save it for you?",
      preheader: "What you left in your cart is still here.",
      title: "Still in your cart",
      body: [
        "It's right where you left it. Whenever you're ready, it takes a minute to finish.",
      ],
      after: [doubts],
      cta: "Finish my order",
    },
    cart_2: {
      subject: "Try it at home, no risk",
      preheader: "Ships within 24 h and you have 14 days to return it.",
      title: "Decide at home",
      body: [
        "Photos help, but you only really get a rope once it's in your hand. If it's not what you expected:",
        "**14 days to return it**, unused and in its original packaging.",
        "**Ships within 24 h.** It takes 24/48 h in mainland Spain and the Balearics, and a few days across the rest of Europe.",
      ],
      cta: "Finish my order",
    },
    cart_3a: {
      subject: "Your cart, {pct}% off",
      preheader: "{code}: {pct}% off your first order.",
      title: "{pct}% off",
      body: [
        "If this is your first order at Paat Jumps, here's {pct}% off it:",
      ],
      cta: "Finish my order",
    },
    cart_3b: {
      subject: "Any questions about your cart?",
      preheader: "If something's holding you back, ask us.",
      title: "Can we help?",
      body: [
        "Your cart is still waiting. If it's because of a question about the type of rope, the length or shipping, reply to this email and we'll answer you ourselves.",
      ],
      cta: "Finish my order",
    },
    browse_1: {
      subject: "{product}",
      preheader: "In case you'd like another look.",
      title: "Good choice",
      body: ["Here it is, in case you'd like another look:"],
      cta: "See it again",
    },
    browse_2: {
      subject: "Beaded or PVC?",
      preheader: "We'll help you get it right first time.",
      title: "Get it right first time",
      body: [
        "**Beaded** if you're starting out or want to do tricks: you can feel where the rope is, and the sound sets the rhythm.",
        "**PVC** if you want speed: double unders, intervals and long sessions.",
        "Length isn't a problem: every rope adjusts at home with scissors. And if you're still not sure, reply to this email and we'll help.",
      ],
      cta: "See it again",
    },
    site_1: {
      subject: "Looking for something?",
      preheader: "Where to start at Paat Jumps.",
      title: "Looking for something?",
      body: [
        "If you're not sure where to start, we make two types of rope. What changes is how you jump with each one:",
      ],
      after: [
        "Looking for something specific? Reply to this email and we'll help you choose.",
      ],
      cta: "See all ropes",
    },
    post_1a: {
      subject: "Thanks for your first order",
      preheader: "Your order is on its way through.",
      title: "Thanks for trusting us",
      body: [
        "We're getting your order ready. When it ships you'll get an email with the tracking.",
        "If you have any questions about the order or the rope, reply to this email. A person answers, not a bot.",
        "See you jumping.",
      ],
      cta: "Visit the shop",
    },
    post_1b: {
      subject: "Thanks for coming back",
      preheader: "You ordering again is the best thing that can happen to us.",
      title: "Thanks for coming back",
      body: [
        "You ordering again is the best thing that can happen to us. We're getting your order ready, and when it ships you'll get an email with the tracking.",
        "If you need anything, you know what to do: reply to this email.",
      ],
      cta: "Visit the shop",
    },
    post_2: {
      subject: "Set up your rope in a minute",
      preheader: "Length, technique and how to make it last.",
      title: "Make it fit you",
      body: [
        "**Length.** Stand on the middle of the rope with one foot: the handles should reach your armpits. Cut off the excess a little at a time with scissors. If you're a beginner, leave it slightly longer.",
        "**Turning.** Keep your elbows close to your body and turn with your wrists, not your arms. Keep jumps low: a couple of centimetres is enough.",
        "**Surface.** Wood, rubber or a mat is best. Rough asphalt wears out any rope.",
        "**Storage.** Hang it straight or coil it loosely, without knots and out of the sun.",
      ],
      after: [
        "Something not right with yours? Reply to this email and we'll sort it out.",
      ],
    },
    post_3: {
      subject: "What about trying the other one?",
      preheader: "What usually comes after the first rope.",
      title: "What usually comes next",
      body: [
        "Many people end up with both: beaded for rhythm and tricks, PVC for speed. In case you're missing one:",
      ],
      cta: "See all ropes",
    },
    review_1: {
      subject: "How's your rope?",
      preheader: "Tell us in a minute.",
      title: "How's your rope?",
      body: [
        "You've had your order for a few days and we'd like to know what you think. It takes a minute: pick your stars and tell us how it's going.",
        "Your review helps other people choose their rope, and helps us improve.",
      ],
      after: ["Something went wrong? Reply to this email and we'll fix it."],
      cta: "Write my review",
    },
    review_2: {
      subject: "Can you give us a hand?",
      preheader: "One minute that means a lot to a small brand.",
      title: "Can you give us a hand?",
      body: [
        "We're a small brand, and what helps us most is knowing how you're getting on with what you bought: what you like, what you'd change and what you use it for.",
        "A couple of sentences is enough. We publish it on the site as it is, good or bad.",
      ],
      cta: "Write my review",
    },
    winback_1: {
      subject: "It's been a while since we jumped together",
      preheader: "Take a look at the ropes.",
      title: "It's been a while",
      body: [
        "It's been a few months since your last order. If your rope is due for a replacement, or you fancy another colour, these are the most popular ones:",
      ],
      cta: "See all ropes",
    },
    winback_2: {
      subject: "Which one are you missing?",
      preheader: "Beaded, PVC or both.",
      title: "Which one are you missing?",
      body: ["Each one is good at something. In case you're missing one:"],
      after: [
        "And if you're after something specific, reply to this email and we'll tell you which one fits.",
      ],
      cta: "See all ropes",
    },
    winback_3: {
      subject: "A quick question",
      preheader: "Reply to this email, we read it ourselves.",
      title: "A quick question",
      body: [
        "You haven't ordered from us in a while and we'd like to know why.",
        "Didn't find what you were looking for? Did something go wrong with your order? Or is your rope simply still going strong?",
        "Reply to this email with anything, even just one line. We read it ourselves and it helps us do better.",
        "Thanks,\nThe Paat Jumps team",
      ],
    },
    back_in_stock: {
      subject: "It's back: {product}",
      preheader: "The rope you asked about is available again.",
      title: "It's back",
      body: [
        "You asked us to let you know, so here we are: the rope you wanted is back in stock.",
      ],
      after: [
        "We can't hold it for you, so if you want it, better not wait too long.",
      ],
      cta: "I want it",
    },
  },
};
