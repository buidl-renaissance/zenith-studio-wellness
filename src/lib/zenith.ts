const SITE = 'https://zenithstudiowellness.com';
const IMG_BASE = 'https://img1.wsimg.com/isteam/ip/62d9a5d0-2e4d-499b-a1ab-01cc9f02499a';

export const wsimg = (file: string, width = 1200) => `${IMG_BASE}/${file}/:/rs=w:${width},m`;

export const BUSINESS = {
  name: 'Zenith Wellness Studio',
  domain: 'ZenithStudioWellness.com',
  tagline: "Michigan's 1st Fully Immersive Sound Baths & Rest Therapy Spa",
  heroLine: 'Unlock your highest potential, achieve your mind, body, and spirit goals.',
  phoneDisplay: '313-422-3925',
  phoneHref: 'tel:+13134223925',
  email: 'zenithwellness333@gmail.com',
  venue: 'Russell Industrial Center',
  street: '1600 Clay St',
  suite: 'Building 1, Suite 144',
  cityLine: 'Detroit, MI 48211',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Zenith+Wellness+Studio+1600+Clay+St+Detroit+MI+48211',
  host: 'Day Oshee Maatin',
};

export const LINKS = {
  site: SITE,
  bookAll: `${SITE}/events-%26-private-bookings`,
  service: (slug: string) => `${SITE}/events-%26-private-bookings/ola/services/${slug}`,
  giftCard: 'https://giftup.app/place-order/beb55cec-3f50-4238-be6f-08de2e64974c?platform=Go%20Daddy',
  groupBookings: `${SITE}/group-bookings`,
  houseCleansing: `${SITE}/house-cleansing`,
  testimonials: `${SITE}/live-testimonials`,
  shop: `${SITE}/shop`,
  myBookings: `${SITE}/m/bookings`,
};

export const SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/zenithwellnessstudio' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@zenithwellnessstu' },
  { label: 'Facebook', href: 'https://www.facebook.com/501504006387827' },
  { label: 'Yelp', href: 'https://www.yelp.com/biz/zqWQGCxJ3Fjwnmm_Bh2o9g' },
];

export const HOURS: { day: string; hours: string }[] = [
  { day: 'Mon', hours: '10:00 am – 11:45 pm' },
  { day: 'Tue', hours: '10:00 am – 11:45 pm' },
  { day: 'Wed', hours: '10:00 am – 11:45 pm' },
  { day: 'Thu', hours: '10:00 am – 9:00 pm' },
  { day: 'Fri', hours: '10:00 am – 11:00 pm' },
  { day: 'Sat', hours: '12:00 pm – 2:00 am' },
  { day: 'Sun', hours: '12:00 pm – 11:30 pm' },
];

export const IMAGES = {
  logo: '/zenith-logo.jpg',
  hero: wsimg('IMG_4117.jpeg', 1600),
  heroAlt: wsimg('photo-15104_singular_display_fullPicture.jpeg', 1600),
  host: wsimg('138A5177.jpeg', 1200),
  hostAlt: wsimg('138A5170.jpeg', 1200),
  bowls: wsimg('IMG_8021.jpeg', 1000),
  groups: wsimg('IMG_4532.jpeg', 1200),
  cleansing: wsimg('IMG_5603.jpeg', 900),
  giftCard: wsimg('IMG_2559.jpeg', 900),
  gallery: [
    { src: wsimg('IMG_4128.jpeg', 900), alt: 'Guests resting under a projected floral bloom' },
    { src: wsimg('photo-15175_singular_display_fullPicture.jpeg', 900), alt: 'Kaleidoscope visuals over the sound bath room' },
    { src: wsimg('IMG_4107.jpeg', 900), alt: 'Rainbow light washing over the studio' },
    { src: wsimg('photo-15197_singular_display_fullPicture.jpeg', 900), alt: 'Green laser canopy during a sound journey' },
    { src: wsimg('IMG_4125.jpeg', 900), alt: 'Forest projection immersion' },
    { src: wsimg('138A5202.jpeg', 900), alt: 'Crystal singing bowls set for a session' },
  ],
};

export const NEUROARTS = [
  { icon: '🎧', title: 'Silent headphone immersion', text: 'Wireless headphones pull you deeper into the music, frequencies and guided meditation.' },
  { icon: '🌈', title: 'Color therapy', text: 'Lighting is tuned to each journey to shift mood and soften the nervous system.' },
  { icon: '🌿', title: 'Aromatherapy', text: 'Curated scents ground the senses and signal the body it is safe to rest.' },
  { icon: '🎶', title: 'Sound frequency therapy', text: 'Crystal bowls, gongs and frequencies to release tension and restore balance.' },
  { icon: '🌀', title: 'Immersive visual art', text: 'Wall-to-wall projected worlds — from deep ocean to outer space.' },
  { icon: '💫', title: 'Rest therapy', text: 'Experiences designed for emotional release and deep, restorative relaxation.' },
];

export const GROUP_PACKAGES = [
  {
    tier: 'Bronze',
    title: 'Sound Bath Experience',
    duration: '90 minutes',
    prices: ['$350 · up to 10 guests', '$700 · up to 20 guests'],
    includes: [
      '30-minute vibe & intention-setting session',
      '60-minute immersive sound bath',
      'Choose your playlist mood + sound bath theme',
    ],
    note: 'Ideal for groups seeking a focused, deeply relaxing reset.',
  },
  {
    tier: 'Gold',
    title: 'Sound Bath + Charcuterie',
    duration: '2 hours',
    prices: ['$450 · up to 10 guests', '$900 · up to 20 guests'],
    includes: [
      'Everything in the Sound Bath Experience',
      'Custom-curated charcuterie boards',
      'Extended integration and relaxation time',
    ],
    note: 'Perfect for social wellness gatherings and celebrations.',
    featured: true,
  },
  {
    tier: 'Platinum',
    title: 'Immersive Wellness Experience',
    duration: '3 hours',
    prices: ['$550 · up to 10 guests', '$1,100 · up to 20 guests'],
    includes: [
      'Custom charcuterie boards',
      'Immersive sound bath + tea ceremony',
      'Your choice of themed retreat or movie experience',
      'Fully curated ambiance aligned with your vision',
    ],
    note: 'Our most expansive offering.',
  },
];

export const GROUP_THEMES = [
  'Heart Opening Sanctuary',
  'Prosperity',
  'Underwater',
  'Love Galore Couples',
  'Self-Love Retreat',
  'Zenith Supper Club',
  'Private Movie Night',
  'Qigong Experience',
  'Grief Relief',
  'Astral Projection',
  'Lucid Dreaming',
];

export const TEA_DOJO = {
  title: 'Silent Disco Late Night Tea Dojo',
  subtitle: 'Birthday & celebration party packages',
  when: 'Monday–Thursday · 8–11 PM or 9 PM–12 AM',
  tiers: [
    { price: '$500', name: 'Private Party', detail: '3-hour private Tea Dojo, silent disco headphones, unlimited herbal tea, custom playlist, candlelit atmosphere.' },
    { price: '$750', name: 'Premium Party', detail: 'Everything in the $500 package plus individual charcuterie for each guest.' },
  ],
  capacity: 'Up to 19 guests with headphones · up to 20 without',
};

export const TESTIMONIALS = [
  { id: '4DkY2_Xutno', title: 'Heart Opening Sanctuary', quote: 'A live reaction after her very first Heart Opening Sanctuary.' },
  { id: '5iENntEPoyk', title: 'Love Galore (Couples)', quote: 'A couple who drove in from Ohio for their 1-year wedding anniversary.' },
  { id: 'Qo-G17fZZ_o', title: 'Underwater Sound Bath', quote: 'Misty came for her birthday to try something new — her first immersive sound bath.' },
  { id: 'YG0bk8DWC7c', title: 'Toke & Tea Rest Therapy', quote: 'A birthday crew from Toledo shares their live reactions.' },
  { id: 'zN1hdoaDNmo', title: 'Deja Vu Experience', quote: 'Friday nights: a 90s hip hop pajama party meets cosmic sound bath.' },
  { id: 'nres4Ys3hDU', title: 'Lucid Dreaming Sound Bath', quote: 'A guest shares her journey through our signature dreamspace session.' },
  { id: 'wnzJ0XGCP-Y', title: 'Grief Relief Sound Bath', quote: 'Her first immersive grief relief sound bath — honoring the ancestors.' },
  { id: 'aPW8gP4iej0', title: 'Sacred Connections', quote: 'A private, romantic guided meditation for couples.' },
];

export const FEATURE_VIDEO = {
  id: 'jWL_XvGsAyU',
  title: 'Zenith Wellness Studio brings Detroiters alternative healing',
  source: 'Fox 2 Detroit',
};
