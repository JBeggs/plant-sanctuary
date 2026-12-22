/** Live catalog category slugs from the Django backend. */
export const CATALOG_CATEGORIES = {
  indoorPlants: 'indoor-plants',
  succulentsCacti: 'succulents-cacti',
  plantPotCombos: 'plant-pot-combos',
} as const

/** Approved drop-in storefront copy. */
export const STOREFRONT = {
  tagline: 'Plants & pots, delivered across South Africa',
  heroHeadline: 'Easy-care plants for every South African home',
  heroSubheadline:
    'Indoor plants, succulents, cacti and plant & pot combos, packed courier-safe and sent nationwide. Delivery is included in the price, so the price you see is the price you pay.',
  ctaShopPlants: 'Shop Plants',
  ctaShopCombos: 'Shop Plant & Pot Combos',
  combosProductsHref: `/products?category=${CATALOG_CATEGORIES.plantPotCombos}`,
  footerDescription: 'Plants & pots, delivered across South Africa.',
  aboutParagraph:
    'Plant Sanctuary sells easy-care indoor plants, succulents, cacti and plant & pot combos, delivered by courier anywhere in South Africa. Every price includes delivery. You can also arrange collection in Broederstroom, near Hartbeespoort and Brits. Need help choosing a plant or checking an order? Email django.python.pro@gmail.com or WhatsApp 072 523 5515.',
  categories: {
    indoor: {
      title: 'Indoor Plants',
      intro:
        'Easy-care indoor plants and plant packs, including Low Light and Plant Parent Packs, for homes and offices.',
    },
    succulents: {
      title: 'Succulents & Cacti',
      intro:
        "Waterwise succulents and cacti, including indigenous Spekboom, Golden Barrel Cactus and Bishop's Cap Cactus.",
    },
    combos: {
      title: 'Plant & Pot Combos',
      intro: 'Plants paired with a decorative pot, ready to display or give as a gift.',
    },
  },
  trustStrip: [
    {
      title: 'Courier-safe packaging',
      body: 'Plants are packed securely so they arrive in good condition.',
    },
    {
      title: 'Delivery included',
      body: 'Nationwide courier delivery is already included in every price.',
    },
    {
      title: 'Secure Yoco checkout',
      body: 'Pay safely by card through Yoco.',
    },
    {
      title: 'WhatsApp support',
      body: 'Questions about a plant or order? WhatsApp 072 523 5515.',
    },
  ],
  deliveryFaqs: [
    {
      question: 'Do you deliver nationwide?',
      answer: 'Yes. We send orders by courier anywhere in South Africa.',
    },
    {
      question: 'Is delivery included in the price?',
      answer:
        'Yes. Courier delivery is included in the price shown on each product, so there is no extra delivery charge at checkout.',
    },
    {
      question: 'How are plants packed?',
      answer: 'Plants are packed securely for courier transport.',
    },
    {
      question: 'Can I collect my order?',
      answer:
        'Yes. Collection can be arranged from 6 Paddle Power Rd, Broederstroom, Brits, North West. WhatsApp 072 523 5515 to arrange a time.',
    },
    {
      question: 'How do I pay?',
      answer: 'Checkout is handled securely by Yoco.',
    },
    {
      question: 'How do I get help with an order?',
      answer: 'Email django.python.pro@gmail.com or WhatsApp 072 523 5515.',
    },
  ],
} as const