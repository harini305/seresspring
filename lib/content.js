// All copy comes from docs/source-audit/03-content-inventory.md (sereshotelsresorts.com, 18 Dec 2026).

export const heroSlides = [
  { src: '/img/hero-aerial.webp', sm: '/img/hero-aerial-1280.webp', alt: 'Aerial view of SereS Springs stepping down the green valley to the Wos River', pos: '50% 50%' },
  { src: '/img/hero-pool.webp', sm: '/img/hero-pool-1280.webp', alt: 'The curving infinity pool beside the resort terraces', pos: '50% 60%' },
  { src: '/img/hero-yoga.webp', sm: '/img/hero-yoga-1280.webp', alt: 'Bale Wos yoga pavilion above the jungle gorge', pos: '50% 55%' },
  { src: '/img/hero-spring.webp', sm: '/img/hero-spring-1280.webp', alt: 'The natural spring pool beside a stone shrine', pos: '50% 60%' },
];

export const views = [
  {
    id: 'river', name: 'Wos River',
    line: 'Private pool villas sit on the river frontage, and a natural spring pool waits on its banks.',
    imgs: [['/img/river-walk.webp', 'Guests in sarongs walking down to the Wos River waterfall'], ['/img/river-balcony.webp', 'A balcony over the jungle gorge'], ['/img/river-tea.webp', 'Afternoon tea among the jungle leaves']],
  },
  {
    id: 'paddy', name: 'Rice paddies',
    line: 'Deluxe balconies, the fitness centre and Bell’aria all look out over working rice paddies.',
    imgs: [['/img/paddy-view.webp', 'A guest looking over the rice paddies from her room'], ['/img/paddy-pool.webp', 'The infinity pool facing the terraced rice fields'], ['/img/paddy-room.webp', 'A deluxe room opening onto the paddies']],
  },
  {
    id: 'agung', name: 'Mount Agung',
    line: 'Exceptional easterly views stretch to Bali’s sacred mountain from Bell’aria and the fitness centre.',
    imgs: [['/img/agung-sunrise.webp', 'Sunrise over the rice fields with Mount Agung on the horizon'], ['/img/agung-roofs.webp', 'Villa roofs and palms at dusk'], ['/img/agung-meditate.webp', 'Sun meditation on the timber deck']],
  },
];

export const rooms = [
  {
    id: 'villa', name: 'Ananda & Sutera Pool Villas', img: '/img/villa-pool.webp', back: '/img/villa-bed.webp',
    line: 'One- and two-storey garden villas, each with a private pool by the Wos River.',
    facts: ['Max 2 adults', 'King 200×200 or 2 twin', 'Non-smoking'],
    feats: ['Private dipping pool', 'Bathtub and day bed', 'Pillow menu', 'SereS luxurious bathrobes'],
  },
  {
    id: 'premium', name: 'Deluxe Premium Room', img: '/img/premium.webp', back: '/img/premium-bath.webp',
    line: 'Bright, residentially chic rooms with terrazzo ofuro tubs on the balcony.',
    facts: ['Max 2 adults', 'King 200×200 or 2 twin', 'Non-smoking'],
    feats: ['Terrazzo ofuro sitting tub', 'En-suite bathtub', 'Day bed', 'Pillow menu'],
  },
  {
    id: 'deluxe', name: 'Deluxe Room', img: '/img/deluxe.webp', back: '/img/deluxe-pool.webp',
    line: 'An airy private balcony over rice paddies, looking toward Mount Agung.',
    facts: ['Max 2 adults', 'King 200×200 or 2 twin', 'Non-smoking'],
    feats: ['Private balcony', 'Rice paddy and Mount Agung views', 'Tea and coffee maker', 'SereS luxurious bathrobes'],
  },
];

export const venues = [
  {
    id: 'bellaria', name: 'Bell’aria Ristorante', img: '/img/dine-bellaria.webp', alt: 'Chefs preparing pizza beside the brick oven at Bell’aria',
    text: 'Regional dishes from Rome, Milan, Venice and Naples, and crisp pizzas from a traditional wood-burning oven, overlooking rice paddies toward Mount Agung.',
    quote: '“At the Bell’Aria, you can joke about anything except about eating!”',
    facts: [['Cuisine', 'Regional Italian'], ['Hours', '07:00 – 23:00']],
  },
  {
    id: 'darsini', name: 'Caffè DarSini & Lounge', img: '/img/dine-darsini.webp', alt: 'The bar counter at Caffè DarSini',
    text: 'Gourmet pastries and premium espresso by day. By night, live bands on a spacious dance floor alternate with the ambient melodies of Balinese rindik.',
    facts: [['Bar', 'Wines, cocktails, craft beers'], ['Hours', '07:00 – 23:00']],
  },
  {
    id: 'mulberry', name: 'Mulberry Place', img: '/img/dine-mulberry.webp', alt: 'The open dining room at Mulberry Place',
    text: 'All-day buffets of Indonesian, Chinese, Western, Singaporean, Thai, Japanese and Italian food, La Mian noodles pulled live, and seafood chosen from the aquarium.',
    facts: [['Style', 'Open kitchen, all-day dining'], ['Hours', '07:00 – 23:00']],
  },
  {
    id: 'poolside', name: 'Poolside Bar & Terrace', img: '/img/dine-poolside.webp', alt: 'Poolside terrace with a thatched bale',
    text: 'Barbecued bites, burgers, fries and ocean-fresh seafood served al fresco by the pool, or a tête-à-tête dinner for two under the moonlit sky.',
    facts: [['Setting', 'Al fresco by the pool'], ['Menu', 'Barbecue, burgers, seafood']],
  },
  {
    id: 'villa', name: 'In-room & in-villa dining', img: '/img/dine-villa.webp', alt: 'Breakfast served in a villa',
    text: 'For the days you would rather not leave your room or villa, our kitchen brings its flavours to your door, at any hour.',
    facts: [['Where', 'Every room and villa'], ['Hours', '24 hours']],
  },
];

export const facilities = [
  {
    id: 'springs', name: 'Natural springs', img: '/img/spring-pool.webp', img2: '/img/spring-ritual.webp', pos: '62% 70%',
    alt: 'The natural springs soaking-pool on the banks of the Wos River', alt2: 'Guests carrying offerings to the purification ritual',
    text: 'A natural springs soaking-pool on the banks of the Wos River, where you can soothe in the water and take part in the ancient Balinese purification ritual.',
    hours: '09.00 – 18.00',
  },
  {
    id: 'spa', name: 'SereS Spa Sanctuary', img: '/img/spa-room.webp', img2: '/img/spa-stones.webp', pos: '50% 50%',
    alt: 'A treatment room at SereS Spa Sanctuary', alt2: 'Hot stone massage with rose petals',
    text: 'For some a deep tissue massage is the perfect respite. SereS Spa Sanctuary offers signature treatments in blissful surroundings, so every guest leaves refreshed and revived.',
    hours: 'Reserve via WhatsApp',
  },
  {
    id: 'yoga', name: 'Bale Wos yoga', img: '/img/yoga-bale.webp', img2: '/img/yoga-river.webp', pos: '50% 50%',
    alt: 'A yoga session in the Bale Wos pavilion', alt2: 'Yoga pose on the pavilion deck',
    text: 'Our yoga pavilion is ensconced by nature above the bubbling Wos River, lulled by its melodies and gently cooled by a river breeze.',
    hours: '07.00 – 18.00',
  },
  {
    id: 'fitness', name: 'Fitness centre', img: '/img/gym.webp', img2: '/img/gym-view.webp', pos: '50% 50%',
    alt: 'The fitness centre with views of the paddies', alt2: 'Stretching on a deck above the gorge',
    text: 'A fully-equipped fitness centre where you work out to inspiring views across active rice paddies, with Mount Agung out yonder.',
    hours: '07.00 – 21.00',
  },
  {
    id: 'kids', name: 'Kids club', img: '/img/kids.webp', img2: '/img/kids-pool.webp', pos: '50% 50%',
    alt: 'The painted Kids Club play room', alt2: 'Children playing in the pool',
    text: 'A secure play area for children and a TV lounge with cartoon channels and children’s movies. Caregivers can be arranged on request, at extra charge.',
    hours: '07.00 – 21.00',
  },
];

export const serenity = {
  name: 'Escape to Serenity', price: 'IDR 5,500,000++', term: '3 days 2 nights',
  items: ['Stay at a Deluxe Room with rice field view', 'Daily breakfast for 2 persons', 'Mindfulness meditation with singing bowl for 2 (30 minutes)', 'Balinese traditional massage for 2 (60 minutes)', 'Wi-Fi in all hotel areas and swimming pool access'],
  note: 'Subject to 21% government tax and service charge.',
};

export const weddings = [
  {
    id: 'balinese', name: 'Balinese Romantic Wedding', price: 'IDR 20,000,000++',
    imgs: [['/img/wed-bale.webp', 'A couple married in the open bale'], ['/img/wed-aisle.webp', 'The aisle strewn with petals in the bale'], ['/img/wed-couple.webp', 'A couple beside the jungle garden']],
    items: ['Venue and decorations', 'Hand bouquet and boutonniere', 'Flower shower ceremony', 'Traditional Balinese gambelan (rindik)', 'English speaking celebrant', 'Non-legal wedding celebrant (Pemangku)'],
  },
  {
    id: 'blessing', name: 'Romantic Wedding Blessing', price: 'IDR 30,000,000++',
    imgs: [['/img/wed-chapel.webp', 'The white Agung Pavilion wedding chapel'], ['/img/wed-chapel2.webp', 'A couple under the chapel arch'], ['/img/wed-chapel3.webp', 'Vows inside the chapel']],
    items: ['Wedding at Agung Pavilion Wedding Chapel', 'Romantic wedding arch decoration', '2 nights at a one-bedroom villa', 'Flower shower ceremony', 'Romantic dinner and a bottle of sparkling wine', '90-minute Balinese massage for bride and groom', 'English speaking celebrant', 'Non-legal celebrant with commemorative certificate', 'Portable speaker and pre-wedding meeting'],
  },
  {
    id: 'reception', name: 'Blissful Wedding Reception', price: 'IDR 45,000,000++',
    imgs: [['/img/ballroom.webp', 'Tampak Siring Ballroom set for a reception'], ['/img/ballroom2.webp', 'The ballroom from the stage'], ['/img/prefunction.webp', 'The ballroom pre-function hall']],
    items: ['Venue at Tampak Siring Ballroom', '2 nights at a Sutera one-bedroom pool villa', 'Decoration for up to 30 persons', 'Two-tier wedding cake and buffet dinner for 30', 'Sparkling wine for the wedding toast', 'Non-legal celebrant with commemorative certificate', 'Hand bouquet and boutonniere', 'Speaker with wireless microphone', '90-minute Balinese massage for bride and groom'],
  },
];
export const weddingNote = 'Prices are subject to 21% government tax and service charge.';

export const venuesMeet = [
  { name: 'Tampaksiring Ballroom', fact: '10 to 350 guests, or 500 using both ballrooms' },
  { name: 'Saraswati Junior Ballroom', fact: 'For smaller banquets and receptions' },
  { name: 'Singakerta Boardroom', fact: 'Board meetings and seminars' },
];
export const meetImgs = [['/img/ballroom.webp', 'Tampaksiring Ballroom'], ['/img/meeting.webp', 'A meeting room set classroom style'], ['/img/boardroom.webp', 'The Singakerta Boardroom']];

export const offers = [
  {
    id: 'direct', name: 'Book direct', img: '/img/offer-direct.webp', head: 'Website special benefits', period: 'Terms and conditions apply',
    items: ['20% off food and non-alcoholic drinks', '20% off traditional massage', '25% off laundry', 'Late check-out until 3 PM'],
  },
  {
    id: 'xmas', name: 'Riverside Christmas', img: '/img/offer-xmas.webp', until: '2026-12-25',
    head: 'Deluxe IDR 5,815,000 net · Pool villa IDR 9,160,000 net, 2 nights', period: 'Stay 24 – 25 December 2026',
    items: ['Christmas Eve dinner for two', 'Christmas choir at breakfast', 'Natural spring pools access'],
  },
  {
    id: 'nye', name: 'New Year 2027 gala', img: '/img/offer-nye.webp', until: '2027-01-01',
    head: 'Deluxe IDR 6,377,000 net · Pool villa IDR 9,160,000 net, 2 nights', period: 'Stay 31 Dec 2026 – 1 Jan 2027',
    items: ['New Year’s Eve dinner with live performances', 'Countdown celebration by the Wos River', 'Spring pools and fitness centre'],
  },
  {
    id: 'haven', name: 'Romantic Tranquil Haven', img: '/img/offer-haven.webp',
    head: 'From IDR 9,500,000++ · 4 days 3 nights', period: 'Honeymoon package',
    items: ['Deluxe Room with rice field view', 'Afternoon tea and a romantic dinner', '60-minute Balinese massage for two'],
  },
  {
    id: 'romance', name: 'Eternal Romance Paradise', img: '/img/offer-romance.webp',
    head: 'From IDR 7,000,000++ · 3 days 2 nights', period: 'Honeymoon package',
    items: ['Deluxe Room with rice field view', 'Romantic dinner, flowers and cake', '60-minute Balinese massage for two'],
  },
  {
    id: 'cook', name: 'Malajah Masak', img: '/img/offer-cook.webp',
    head: 'IDR 650,000++ with local wine · IDR 558,000++ with a cocktail', period: 'Per person, Balinese cooking class',
    items: ['Hands-on authentic Balinese recipes', 'A glass of local wine or signature cocktail', 'Subject to 21% tax and service'],
  },
];

export const contact = {
  address: 'Jalan Jukut Paku, Singakerta, Ubud, Gianyar, Bali 80571',
  phone: '+62 361 3012222', tel: '+623613012222',
  email: 'reservations.ubud@sereshotelsresorts.com',
  wa: '6281339720771', waLabel: '+62 813 3972 0771',
  ig: 'https://www.instagram.com/seresresortbali/', fb: 'https://www.facebook.com/SereSSprings/',
};
