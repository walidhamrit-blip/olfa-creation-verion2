import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Lang = 'fr' | 'en';

type Entry = { fr: string; en: string };

const dict: Record<string, Entry> = {
  'nav.shop': { fr: 'Boutique', en: 'Shop' },
  'nav.atelier': { fr: "L'atelier", en: 'The workshop' },
  'nav.contact': { fr: 'Contact', en: 'Contact' },
  'nav.cart': { fr: 'Panier', en: 'Cart' },
  'nav.since': { fr: 'Maroquinerie artisanale · Suisse', en: 'Handmade leather goods · Switzerland' },

  'hero.eyebrow': { fr: 'Maroquinerie artisanale · Suisse', en: 'Handmade leather goods · Switzerland' },
  'hero.title1': { fr: 'Le cuir,', en: 'Leather,' },
  'hero.title2': { fr: 'sculpté à la main.', en: 'shaped by hand.' },
  'hero.text': {
    fr: "Bracelets, portefeuilles, sacs et ceintures. Chaque pièce est dessinée, coupée et cousue dans notre atelier, sans précipitation.",
    en: 'Bracelets, wallets, bags and belts. Every piece is designed, cut and stitched in our workshop, without rushing.',
  },
  'hero.cta1': { fr: 'Découvrir la boutique', en: 'Discover the shop' },
  'hero.cta2': { fr: "L'atelier", en: 'The workshop' },

  'home.atelierLabel': { fr: "L'atelier", en: 'The workshop' },
  'home.atelierTitle1': { fr: 'Un atelier, deux mains,', en: 'One workshop, two hands,' },
  'home.atelierTitle2': { fr: 'mille gestes.', en: 'a thousand gestures.' },
  'home.atelierP1': {
    fr: "Olfa Creation façonne des articles en cuir à la main, du premier tracé à la dernière couture. Un travail lent, attentionné, où la matière décide autant que la main.",
    en: 'Olfa Creation crafts leather goods by hand, from the first line to the last stitch. Slow, attentive work where the material decides as much as the hand.',
  },
  'home.atelierP2': {
    fr: 'Bracelets, portefeuilles, sacs à main, ceintures et accessoires à motifs : chaque pièce est pensée pour être portée longtemps, et vieillir joliment.',
    en: 'Bracelets, wallets, handbags, belts and patterned accessories: each piece is made to be worn for a long time and to age beautifully.',
  },
  'home.atelierLink': { fr: "Entrer dans l'atelier", en: 'Enter the workshop' },
  'home.made': { fr: 'Fabrication', en: 'Made' },
  'home.madeValue': { fr: 'Pièce unique ou petite série', en: 'Unique piece or small series' },

  'home.savoirLabel': { fr: 'Le savoir-faire', en: 'The craft' },
  'home.savoirTitle1': { fr: 'Quatre gestes,', en: 'Four gestures,' },
  'home.savoirTitle2': { fr: 'aucun raccourci.', en: 'no shortcuts.' },
  'home.savoirText': {
    fr: "La maroquinerie artisanale ne s'improvise pas. Elle se répète, se corrige, se transmet. Voici le chemin d'une pièce, depuis la peau jusqu'à la finition.",
    en: "Leather craft is not improvised. It is repeated, corrected, passed on. Here is the journey of a piece, from the hide to the finish.",
  },
  'home.step1t': { fr: 'La sélection', en: 'Selection' },
  'home.step1d': {
    fr: "Des cuirs pleine fleur, choisis pour leur grain, leur souplesse et leur façon de vieillir. Chaque peau est examinée à la main avant d'entrer à l'atelier.",
    en: 'Full-grain leathers, chosen for their grain, suppleness and the way they age. Every hide is examined by hand before entering the workshop.',
  },
  'home.step2t': { fr: 'La découpe', en: 'Cutting' },
  'home.step2d': {
    fr: "Le patron est posé, tracé, puis coupé au cutter. Rien ne se précipite : une découpe juste, c'est déjà une belle pièce.",
    en: 'The pattern is laid out, traced, then cut with a knife. Nothing is rushed: a precise cut is already a beautiful piece.',
  },
  'home.step3t': { fr: 'La couture', en: 'Stitching' },
  'home.step3d': {
    fr: 'Deux aiguilles, un fil de lin ciré, un point sellier régulier. La couture est lente, volontairement, pour tenir des années.',
    en: 'Two needles, waxed linen thread, a regular saddle stitch. The stitching is slow, deliberately, so it lasts for years.',
  },
  'home.step4t': { fr: 'Les finitions', en: 'Finishing' },
  'home.step4d': {
    fr: "Tranchage, teinture des tranches, polissage à la cire. La dernière lumière est donnée à la main, pièce par pièce.",
    en: 'Edge bevelling, edge dyeing, wax polishing. The final light is given by hand, piece by piece.',
  },

  'home.collectionsLabel': { fr: 'Les collections', en: 'Collections' },
  'home.collectionsTitle1': { fr: 'Des pièces qui se', en: 'Pieces that speak' },
  'home.collectionsTitle2': { fr: 'répondent.', en: 'to each other.' },
  'home.collectionsLink': { fr: 'Tout le catalogue', en: 'The full catalogue' },
  'home.productsLabel': { fr: 'La boutique', en: 'The shop' },
  'home.productsTitle1': { fr: 'Pièces', en: 'Signature' },
  'home.productsTitle2': { fr: 'signature.', en: 'pieces.' },
  'home.productsLink': { fr: 'Voir toutes les pièces', en: 'View all pieces' },
  'home.productsEmpty': {
    fr: "Aucune pièce n'est encore publiée. Le catalogue sera alimenté depuis l'administration.",
    en: 'No piece has been published yet. The catalogue will be filled from the admin.',
  },

  'home.persoLabel': { fr: 'Personnalisation & entretien', en: 'Customisation & care' },
  'home.persoTitle1': { fr: 'Une pièce qui porte', en: 'A piece that bears' },
  'home.persoTitle2': { fr: 'votre signature.', en: 'your signature.' },
  'home.persoText': {
    fr: "Un modèle peut être adapté : dimensions, coloris, finitions, initiales gravées. Les pièces sur commande sont fabriquées dans l'atelier, avec un délai annoncé avant commande.",
    en: 'A model can be adapted: dimensions, colours, finishes, engraved initials. Made-to-order pieces are crafted in the workshop, with a lead time confirmed before ordering.',
  },
  'home.point1': { fr: 'Nourrir le cuir deux fois par an avec un baume adapté.', en: 'Nourish the leather twice a year with a suitable balm.' },
  'home.point2': { fr: 'Choisir ses dimensions : chaque modèle existe en plusieurs tailles.', en: 'Choose your size: each model comes in several sizes.' },
  'home.point3': { fr: "Faire graver ses initiales ou un motif, sur demande.", en: 'Have your initials or a motif engraved, on request.' },
  'home.point4': { fr: "Une réparation ? L'atelier reprend ses pièces.", en: 'A repair? The workshop takes its pieces back.' },
  'home.madeToOrder': { fr: 'Fabrication sur commande', en: 'Made to order' },

  'home.contactLabel': { fr: 'Contact', en: 'Contact' },
  'home.contactTitle1': { fr: 'Parlons de', en: "Let's talk about" },
  'home.contactTitle2': { fr: 'votre projet.', en: 'your project.' },
  'home.contactText': {
    fr: "Une commande, une personnalisation, une question sur l'entretien de votre pièce : écrivez-nous. L'atelier répond personnellement.",
    en: 'An order, a customisation, a question about caring for your piece: write to us. The workshop answers personally.',
  },
  'home.contactCta': { fr: 'Nous contacter', en: 'Contact us' },
  'home.contactAtelier': { fr: "L'atelier", en: 'The workshop' },
  'home.contactPlace': { fr: 'Suisse · Fabrication artisanale', en: 'Switzerland · Handmade' },

  'shop.eyebrow': { fr: 'La boutique', en: 'The shop' },
  'shop.title': { fr: 'Le catalogue', en: 'The catalogue' },
  'shop.desc': {
    fr: "Bracelets, portefeuilles, sacs à main, ceintures et accessoires. Chaque pièce est issue de l'atelier, disponible ou fabriquée sur commande.",
    en: 'Bracelets, wallets, handbags, belts and accessories. Each piece comes from the workshop, available or made to order.',
  },
  'shop.search': { fr: 'Rechercher une pièce, une matière…', en: 'Search a piece, a material…' },
  'shop.all': { fr: 'Toutes', en: 'All' },
  'shop.allCollections': { fr: 'Toutes les collections', en: 'All collections' },
  'shop.sortFeatured': { fr: 'Notre sélection', en: 'Our selection' },
  'shop.sortNew': { fr: 'Nouveautés', en: 'New arrivals' },
  'shop.sortAsc': { fr: 'Prix croissant', en: 'Price low to high' },
  'shop.sortDesc': { fr: 'Prix décroissant', en: 'Price high to low' },
  'shop.count': { fr: 'pièce', en: 'piece' },
  'shop.countPlural': { fr: 'pièces', en: 'pieces' },
  'shop.emptyTitle': { fr: 'Aucune pièce ne correspond à votre recherche.', en: 'No piece matches your search.' },
  'shop.emptyText': { fr: 'Essayez un autre mot-clé, ou explorez l\'ensemble du catalogue.', en: 'Try another keyword, or browse the full catalogue.' },
  'shop.reset': { fr: 'Réinitialiser', en: 'Reset' },
  'shop.clear': { fr: 'Effacer les filtres', en: 'Clear filters' },
  'shop.loading': { fr: 'Chargement du catalogue', en: 'Loading the catalogue' },

  'product.home': { fr: 'Accueil', en: 'Home' },
  'product.shop': { fr: 'Boutique', en: 'Shop' },
  'product.ref': { fr: 'Réf.', en: 'Ref.' },
  'product.madeToOrder': { fr: 'Fabrication sur commande', en: 'Made to order' },
  'product.days': { fr: 'jours', en: 'days' },
  'product.soldOut': { fr: 'Épuisé — nous écrire pour un délai', en: 'Sold out — write to us for a lead time' },
  'product.inStock': { fr: 'En stock', en: 'In stock' },
  'product.available': { fr: 'disponible', en: 'available' },
  'product.availablePlural': { fr: 'disponibles', en: 'available' },
  'product.add': { fr: 'Ajouter au panier', en: 'Add to cart' },
  'product.unavailable': { fr: 'Indisponible', en: 'Unavailable' },
  'product.details': { fr: 'Détails & dimensions', en: 'Details & dimensions' },
  'product.care': { fr: 'Entretien', en: 'Care' },
  'product.making': { fr: 'Fabrication', en: 'Making' },
  'product.makingOrder': {
    fr: "Pièce fabriquée à la commande dans l'atelier. Délai indicatif :",
    en: 'Piece made to order in the workshop. Indicative lead time:',
  },
  'product.makingStock': {
    fr: 'Pièce fabriquée à la main dans notre atelier, en petite série.',
    en: 'Piece handmade in our workshop, in a small series.',
  },
  'product.related': { fr: 'À découvrir aussi', en: 'You may also like' },
  'product.dimensions': { fr: 'Dimensions', en: 'Dimensions' },
  'product.material': { fr: 'Matière', en: 'Material' },
  'product.color': { fr: 'Coloris', en: 'Colour' },
  'product.finish': { fr: 'Finition', en: 'Finish' },
  'product.delivery': { fr: 'Livraison en Suisse · expédition soignée', en: 'Delivery in Switzerland · careful shipping' },

  'cart.eyebrow': { fr: 'Votre sélection', en: 'Your selection' },
  'cart.title': { fr: 'Le panier', en: 'The cart' },
  'cart.desc': {
    fr: "Chaque pièce est préparée avec soin dans l'atelier. Le paiement n'est pas encaissé en ligne à ce stade.",
    en: 'Each piece is carefully prepared in the workshop. Payment is not collected online at this stage.',
  },
  'cart.continue': { fr: 'Continuer la visite', en: 'Continue shopping' },
  'cart.empty': { fr: 'Votre panier est vide.', en: 'Your cart is empty.' },
  'cart.emptyText': {
    fr: 'Les pièces de l\'atelier vous attendent : bracelets, portefeuilles, sacs et ceintures.',
    en: 'The workshop pieces are waiting for you: bracelets, wallets, bags and belts.',
  },
  'cart.subtotal': { fr: 'Sous-total', en: 'Subtotal' },
  'cart.shipping': { fr: 'Livraison', en: 'Shipping' },
  'cart.offered': { fr: 'Offerte', en: 'Free' },
  'cart.total': { fr: 'Total', en: 'Total' },
  'cart.checkout': { fr: 'Passer commande', en: 'Place the order' },
  'cart.remove': { fr: 'Retirer', en: 'Remove' },
  'cart.note': {
    fr: "Aucun paiement en ligne à cette étape : la commande est enregistrée, le règlement est convenu avec l'atelier.",
    en: 'No online payment at this stage: the order is recorded and payment is arranged with the workshop.',
  },
  'cart.clear': { fr: 'Vider le panier', en: 'Empty the cart' },

  'checkout.eyebrow': { fr: 'Commande', en: 'Order' },
  'checkout.title': { fr: 'Vos coordonnées', en: 'Your details' },
  'checkout.desc': {
    fr: "Aucun paiement en ligne : la commande est enregistrée et le règlement est convenu avec l'atelier.",
    en: 'No online payment: the order is recorded and payment is arranged with the workshop.',
  },
  'checkout.delivery': { fr: 'Livraison', en: 'Delivery' },
  'checkout.email': { fr: 'Adresse e-mail', en: 'Email address' },
  'checkout.phone': { fr: 'Téléphone', en: 'Phone' },
  'checkout.firstName': { fr: 'Prénom', en: 'First name' },
  'checkout.lastName': { fr: 'Nom', en: 'Last name' },
  'checkout.address': { fr: 'Adresse', en: 'Address' },
  'checkout.postal': { fr: 'Code postal', en: 'Postal code' },
  'checkout.city': { fr: 'Ville', en: 'City' },
  'checkout.country': { fr: 'Pays', en: 'Country' },
  'checkout.note': { fr: "Note pour l'atelier (facultatif)", en: 'Note for the workshop (optional)' },
  'checkout.summary': { fr: 'Votre commande', en: 'Your order' },
  'checkout.submit': { fr: 'Enregistrer la commande', en: 'Record the order' },
  'checkout.saving': { fr: 'Enregistrement…', en: 'Recording…' },
  'checkout.secure': {
    fr: "Aucun paiement n'est débité. Les stocks sont réservés jusqu'à confirmation de l'atelier.",
    en: 'No payment is charged. Stock is reserved until the workshop confirms.',
  },
  'checkout.back': { fr: '← Modifier le panier', en: '← Edit the cart' },

  'contact.eyebrow': { fr: 'Contact', en: 'Contact' },
  'contact.title': { fr: "Écrivez à l'atelier.", en: 'Write to the workshop.' },
  'contact.desc': {
    fr: 'Une question, une commande, une personnalisation : chaque message est lu et réponse personnelle.',
    en: 'A question, an order, a customisation: every message is read and answered personally.',
  },
  'contact.name': { fr: 'Nom', en: 'Name' },
  'contact.email': { fr: 'Adresse e-mail', en: 'Email address' },
  'contact.subject': { fr: 'Sujet', en: 'Subject' },
  'contact.message': { fr: 'Votre message', en: 'Your message' },
  'contact.consent': {
    fr: "J'accepte que mes coordonnées soient utilisées uniquement pour répondre à ma demande.",
    en: 'I agree that my details are used only to answer my request.',
  },
  'contact.submit': { fr: 'Envoyer le message', en: 'Send the message' },
  'contact.sentTitle': { fr: 'Message bien reçu.', en: 'Message received.' },
  'contact.sentText': {
    fr: "Merci pour votre message. L'atelier vous répondra à l'adresse indiquée, dans les meilleurs délais.",
    en: 'Thank you for your message. The workshop will reply to the address provided as soon as possible.',
  },
  'contact.again': { fr: 'Envoyer un autre message', en: 'Send another message' },
  'contact.atelier': { fr: "L'atelier", en: 'The workshop' },
  'contact.text': {
    fr: "L'atelier est situé en Suisse. Les expéditions sont préparées avec soin, et les pièces sur commande font l'objet d'un délai annoncé avant confirmation.",
    en: 'The workshop is located in Switzerland. Orders are carefully prepared, and made-to-order pieces come with a lead time confirmed beforehand.',
  },

  'footer.shop': { fr: 'Boutique', en: 'Shop' },
  'footer.all': { fr: 'Tout le catalogue', en: 'The full catalogue' },
  'footer.atelier': { fr: 'Atelier', en: 'Workshop' },
  'footer.write': { fr: 'Nous écrire →', en: 'Write to us →' },
  'footer.legal': { fr: 'Mentions légales', en: 'Legal notice' },
  'footer.admin': { fr: 'Administration', en: 'Admin' },

  'atelier.eyebrow': { fr: "L'atelier", en: 'The workshop' },
  'atelier.title': { fr: 'Le geste avant la vitesse.', en: 'The gesture before speed.' },
  'atelier.desc': {
    fr: "Olfa Creation est un atelier de maroquinerie artisanale. Ici, le cuir est travaillé à la main, du patron à la dernière couture.",
    en: 'Olfa Creation is a handmade leather workshop. Here, leather is worked by hand, from the pattern to the last stitch.',
  },

  'cart.summary': { fr: 'Récapitulatif', en: 'Summary' },
  'cart.freeFrom': { fr: "Livraison offerte dès", en: 'Free shipping from' },
  'cart.emptyCta': { fr: 'Découvrir la boutique', en: 'Discover the shop' },

  'atelier.matterLabel': { fr: 'La matière', en: 'The material' },
  'atelier.matterTitle1': { fr: 'Le cuir a une mémoire.', en: 'Leather has a memory.' },
  'atelier.matterTitle2': { fr: 'On la respecte.', en: 'We respect it.' },
  'atelier.matterP1': {
    fr: "Cuir pleine fleur, cuir grainé, daim : chaque peau a son caractère. L'atelier la choisit pour sa tenue, sa souplesse et sa capacité à se patiner avec les années.",
    en: 'Full-grain leather, grained leather, suede: every hide has its character. The workshop chooses it for its hold, suppleness and ability to develop a patina over the years.',
  },
  'atelier.matterP2': {
    fr: 'Les chutes sont conservées pour les petites pièces — porte-cartes, bracelets, motifs — afin de limiter le gaspillage de matière.',
    en: 'Offcuts are kept for small pieces — card holders, bracelets, motifs — to limit material waste.',
  },
  'atelier.matterLink': { fr: 'Voir les pièces disponibles', en: 'See available pieces' },
  'atelier.pathLabel': { fr: "Le chemin d'une pièce", en: "A piece's journey" },
  'atelier.pathTitle1': { fr: 'Quatre étapes,', en: 'Four steps,' },
  'atelier.pathTitle2': { fr: 'aucune sautée.', en: 'none skipped.' },
  'atelier.orderLabel': { fr: 'Sur commande', en: 'Made to order' },
  'atelier.orderTitle1': { fr: 'Votre pièce, faite', en: 'Your piece, made' },
  'atelier.orderTitle2': { fr: 'pour vous.', en: 'for you.' },
  'atelier.orderText': {
    fr: "Un modèle peut être adapté : dimensions, coloris, finitions, initiales gravées. La fabrication démarre après échange et confirmation du délai.",
    en: 'A model can be adapted: dimensions, colours, finishes, engraved initials. Production starts after an exchange and confirmation of the lead time.',
  },
  'atelier.delayLabel': { fr: 'Délai indicatif', en: 'Indicative lead time' },
  'atelier.orderCta': { fr: 'Demander une pièce sur mesure', en: 'Request a bespoke piece' },
  'atelier.valuesLabel': { fr: 'Ce qui nous tient', en: 'What guides us' },
  'atelier.valuesTitle': { fr: 'Trois engagements, tenus.', en: 'Three commitments, kept.' },
  'atelier.value1t': { fr: 'La lenteur', en: 'Slowness' },
  'atelier.value1d': {
    fr: "Un geste répété mille fois vaut mieux qu'un geste pressé. L'atelier garde le temps qu'il faut.",
    en: 'A gesture repeated a thousand times is worth more than a rushed one. The workshop keeps the time it needs.',
  },
  'atelier.value2t': { fr: 'La réparation', en: 'Repair' },
  'atelier.value2d': {
    fr: "Une pièce abimée revient à l'atelier. Réparer, c'est prolonger la vie de ce qui a été fait main.",
    en: 'A damaged piece comes back to the workshop. Repairing extends the life of what was made by hand.',
  },
  'atelier.value3t': { fr: 'La proximité', en: 'Closeness' },
  'atelier.value3d': {
    fr: 'Chaque commande est préparée et expédiée par la même paire de mains. Les échanges restent directs.',
    en: 'Every order is prepared and shipped by the same pair of hands. Exchanges remain direct.',
  },
};

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
};

const LangContext = createContext<LangContextValue>({
  lang: 'fr',
  setLang: () => {},
  t: (key) => key,
});

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return window.localStorage.getItem('olfa-lang') === 'en' ? 'en' : 'fr';
    } catch {
      return 'fr';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('olfa-lang', lang);
    } catch {
      /* stockage indisponible */
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useMemo(
    () => (key: string) => dict[key]?.[lang] ?? dict[key]?.fr ?? key,
    [lang],
  );

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
