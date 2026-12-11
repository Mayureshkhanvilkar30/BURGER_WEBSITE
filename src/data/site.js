/* ------------------------------------------------------------------
   VOYAGER BURGER: everything you may want to change lives here.
   After editing run: npm run build (or keep npm run dev open to see it live).
------------------------------------------------------------------- */
export default {
  currency: '₹',

  // Orders go to this WhatsApp number. Country code first, digits only, e.g. '919876543210'
  whatsapp: '',
  phone: '',         // shown in the footer when filled, e.g. '+91 98765 43210'
  email: '',         // shown in the footer when filled
  address: '',       // shown in the footer when filled
  newsletterUrl: '', // a form endpoint such as Formspree. Empty = newsletter box is hidden
  social: { instagram: '', facebook: '', x: '' }, // full links. Empty ones are hidden

  // PRICES ARE PLACEHOLDERS
  menu: [
    { id: 'special', name: 'Voyager Special', img: 'menu-special', badge: 'Most popular', price: 249, text: 'Grilled patty, melted cheese, tomato, onion, pickles, lettuce, ketchup and mayo.' },
    { id: 'double', name: 'Double Stack', img: 'menu-double', badge: 'Hot deal', price: 299, text: 'Two patties, fried egg, bacon, cheese, tomato, red onion, curly lettuce.' },
    { id: 'bbq', name: 'Smoky Bacon', img: 'menu-bbq', badge: 'Hot deal', price: 289, text: 'Grilled patty, bacon, golden onions, melted cheese, tomato, curly lettuce.' },
    { id: 'crispy', name: 'Crispy Chicken', img: 'menu-crispy', badge: 'New', price: 279, text: 'Crunchy fried chicken, purple slaw, pickles, toasted sesame bun.' },
  ],
  combo: { id: 'combo', name: 'Combo Pack', price: 399, text: 'Voyager Special with a big plate of fries.' },

  // SAMPLE REVIEWS: replace with real ones from your customers before going live
  reviews: [
    { name: 'Sample review 1', stars: 5, text: 'Burgers are always delicious and fresh!' },
    { name: 'Sample review 2', stars: 5, text: 'Great customer service and amazing flavours!' },
    { name: 'Sample review 3', stars: 4.5, text: 'Best burger joint in town!' },
    { name: 'Sample review 4', stars: 4, text: 'Tasty burgers and crispy fries!' },
  ],

  // The scroll story, top of the burger to the bottom. Keep all 8, in this order.
  // DRAFT COPY: check each step against how your kitchen really does it.
  layers: [
    { tab: 'Bun', title: 'The crown', bg: '#F58426', text: 'Soft inside, glossy on top, and covered in toasted sesame.', steps: ['The dough rests slowly, so the bread stays light.', 'Brushed with butter and covered in sesame.', 'Cut and toasted just before we build your burger.'] },
    { tab: 'Lettuce', title: 'Crunchy lettuce', bg: '#FFE0B8', text: 'Fresh crunch on top, with a spoon of cool, creamy mayo.', steps: ['Washed in ice-cold water.', 'Dried completely, so nothing goes soggy.', 'Torn by hand, then topped with mayo.'] },
    { tab: 'Tomato', title: 'Ripe tomato', bg: '#FFEBD6', text: 'A cool, juicy layer that keeps the burger fresh.', steps: ['Picked ripe and firm.', 'Cut thick, never in advance.', 'A pinch of salt before it goes on.'] },
    { tab: 'Onion', title: 'Crisp onion', bg: '#F26B3A', text: 'Thick rings with a clean, sharp bite.', steps: ['Sliced into full rings.', 'Kept in cold water to soften the sting.', 'Drained well, then layered so every bite gets some.'] },
    { tab: 'Pickles', title: 'Pickles and ketchup', bg: '#FFC77F', text: 'Sour, sweet and salty in the same bite.', steps: ['Cucumbers sliced with a crinkle cut.', 'Left in the brine until tangy.', 'Ketchup goes on last, in drops, not a flood.'] },
    { tab: 'Cheese', title: 'Melted cheese', bg: '#EE7350', text: 'One full slice, soft enough to fall over the edge.', steps: ['Placed on the patty while it is still on the heat.', 'Covered for a few seconds to trap the steam.', 'Off the grill the moment the corners fall.'] },
    { tab: 'Patty', title: 'The patty', bg: '#FFB65C', text: 'The heart of the burger. Dark crust outside, juicy in the middle.', steps: ['Shaped by hand and kept cold until you order.', 'Seasoned just before it touches the grill.', 'Seared hard, flipped once, then rested.'] },
    { tab: 'Base', title: 'The base', bg: '#FFD9AE', text: 'Where every build starts. It has to be sturdy and still soft.', steps: ['Toasted on the cut side until golden.', 'Stacked from here up, while everything is hot.', 'Pressed lightly, then straight to you.'] },
  ],
};
