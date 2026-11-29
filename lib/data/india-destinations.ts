export interface DestinationAttraction {
  name: string;
  category: string;
  description: string;
}

export interface Destination {
  id: string; // URL slug e.g. 'mumbai'
  name: string;
  state: string;
  region: 'North' | 'South' | 'West' | 'East';
  tagline: string;
  description: string;
  stationCode: string;
  stationId: number | null; // Database station_id if present
  stationName: string;
  isDbStation: boolean;
  image: string;
  heroImage: string;
  badge: string;
  bestTimeToVisit: string;
  mapCoords: { x: number; y: number };
  directRoutes: string[]; // Active direct train destinations in the DB
  attractions: DestinationAttraction[];
  cuisine: string[];
}

export interface RailwayRoute {
  id: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  fromStationId: number;
  toStationId: number;
  trainNumber: string;
  trainName: string;
  duration: string;
  fare: number;
  frequency: string;
  highlight: string;
  image: string;
}

// 5 Active database stations + Top Indian travel discovery destinations
export const DESTINATIONS: Destination[] = [
  {
    id: 'new-delhi',
    name: 'New Delhi',
    state: 'National Capital Territory',
    region: 'North',
    tagline: 'The Historic Heart and Epicenter of India',
    description: 'A vibrant metropolis blending Mughal grand monuments, colonial boulevards, and bustling modern bazaars. Gateway to the northern rail network.',
    stationCode: 'NDLS',
    stationId: 1,
    stationName: 'New Delhi Railway Station',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80', // India Gate
    heroImage: 'https://images.unsplash.com/photo-1592635196078-9fe3d54f2377?auto=format&fit=crop&w=1600&q=80', // Red Fort / Delhi
    badge: 'Capital Corridor',
    bestTimeToVisit: 'October to March',
    mapCoords: { x: 281, y: 284 },
    directRoutes: [
      'Mumbai Central (MMCT) — 12951 New Delhi Rajdhani',
      'Jaipur Junction (JP) — 12015 Ajmer Shatabdi',
      'Agra Cantt (AGC) — 12002 Bhopal Shatabdi',
      'Varanasi Junction (VNS) — 22436 Vande Bharat Express'
    ],
    attractions: [
      { name: 'India Gate', category: 'Monument', description: 'War memorial archway on the ceremonial Kartavya Path.' },
      { name: 'Qutub Minar', category: 'UNESCO Heritage', description: 'Towering 73-metre minaret surrounded by medieval architecture.' },
      { name: 'Red Fort', category: 'UNESCO Heritage', description: 'Historic 17th-century Mughal red sandstone imperial palace.' },
      { name: 'Humayun’s Tomb', category: 'Architecture', description: 'Magnificent Persian-inspired garden tomb precursor to Taj Mahal.' }
    ],
    cuisine: ['Butter Chicken', 'Chole Bhature', 'Parathas of Chandni Chowk', 'Kulfi Falooda']
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    region: 'West',
    tagline: 'The City of Dreams and Queen of the Arabian Sea',
    description: 'India’s bustling financial capital and cinema capital, framed by Art Deco seafronts, the Victoria Terminus heritage, and endless urban energy.',
    stationCode: 'MMCT',
    stationId: 2,
    stationName: 'Mumbai Central',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80', // Marine Drive
    heroImage: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=1600&q=80', // Gateway of India / Mumbai
    badge: 'Financial Metropolis',
    bestTimeToVisit: 'November to February',
    mapCoords: { x: 183, y: 565 },
    directRoutes: [
      'New Delhi (NDLS) — 12952 Mumbai Rajdhani',
      'Ahmedabad Junction (ADI) — 12009 Shatabdi Express',
      'Madgaon Junction Goa (MAO) — 12051 Jan Shatabdi'
    ],
    attractions: [
      { name: 'Gateway of India', category: 'Landmark', description: 'Iconic 20th-century arch overlooking the Arabian Sea.' },
      { name: 'Marine Drive', category: 'Promenade', description: 'The famous "Queen’s Necklace" curved coastal boulevard.' },
      { name: 'Chhatrapati Shivaji Maharaj Terminus', category: 'UNESCO Heritage', description: 'Victorian Gothic railway architectural marvel.' },
      { name: 'Elephanta Caves', category: 'Ancient Caves', description: '6th-century rock-cut cave temples dedicated to Shiva.' }
    ],
    cuisine: ['Vada Pav', 'Pav Bhaji', 'Bombay Duck Fry', 'Parsi Akuri']
  },
  {
    id: 'kolkata',
    name: 'Kolkata',
    state: 'West Bengal',
    region: 'East',
    tagline: 'The City of Joy and Cultural Capital',
    description: 'A grand city of literature, art, colonial heritage, and yellow cabs, anchored by the majestic cantilever Howrah Bridge across the Hooghly.',
    stationCode: 'HWH',
    stationId: 3,
    stationName: 'Howrah Junction',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=800&q=80', // Howrah Bridge
    heroImage: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1600&q=80',
    badge: 'Cultural Gateway',
    bestTimeToVisit: 'October to March',
    mapCoords: { x: 530, y: 460 },
    directRoutes: ['Chennai Central (MAS) — 12841 Coromandel Express'],
    attractions: [
      { name: 'Howrah Bridge', category: 'Engineering Marvel', description: 'Massive balanced cantilever bridge carrying millions daily.' },
      { name: 'Victoria Memorial', category: 'Colonial Museum', description: 'Spectacular white Makrana marble palace surrounded by gardens.' },
      { name: 'Dakshineswar Kali Temple', category: 'Spiritual', description: 'Navaratna temple on the eastern bank of the Hooghly River.' },
      { name: 'College Street Boi Para', category: 'Literature', description: 'The world’s largest second-hand book market.' }
    ],
    cuisine: ['Kolkata Biryani', 'Rasgulla', 'Kathi Rolls', 'Mishti Doi']
  },
  {
    id: 'chennai',
    name: 'Chennai',
    state: 'Tamil Nadu',
    region: 'South',
    tagline: 'The Cultural Crown of South India',
    description: 'Renowned for classical Carnatic music, Dravidian temples, Marina Beach, and as the pivotal railway interchange for the southern peninsula.',
    stationCode: 'MAS',
    stationId: 4,
    stationName: 'Chennai Central',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80', // Chennai Temple
    heroImage: 'https://images.unsplash.com/photo-1616843413587-9e3a37f7bbd8?auto=format&fit=crop&w=1600&q=80', // South India Temple
    badge: 'Southern Hub',
    bestTimeToVisit: 'November to February',
    mapCoords: { x: 350, y: 737 },
    directRoutes: [
      'Howrah Junction (HWH) — 12842 Chennai Mail',
      'KSR Bengaluru (SBC) — 12658 Bengaluru Express'
    ],
    attractions: [
      { name: 'Marina Beach', category: 'Coastline', description: 'Second-longest natural urban beach in the world.' },
      { name: 'Kapaleeshwarar Temple', category: 'Dravidian Temple', description: '7th-century Shiva temple adorned with vibrant gopuram.' },
      { name: 'Fort St. George', category: 'Colonial History', description: 'First English fortress in India founded in 1644.' },
      { name: 'San Thome Basilica', category: 'Heritage Church', description: 'Neo-Gothic cathedral built over the tomb of Apostle St. Thomas.' }
    ],
    cuisine: ['Filter Coffee', 'Masala Dosa', 'Chettinad Chicken', 'Idli-Vada Sambar']
  },
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    state: 'Karnataka',
    region: 'South',
    tagline: 'The Silicon Valley and Garden City of India',
    description: 'India’s tech capital, blessed with pleasant year-round weather, lush botanical gardens, craft brew culture, and modern railway infrastructure.',
    stationCode: 'SBC',
    stationId: 5,
    stationName: 'KSR Bengaluru City',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80', // Vidhana Soudha / Bangalore
    heroImage: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1600&q=80',
    badge: 'Innovation Capital',
    bestTimeToVisit: 'September to March',
    mapCoords: { x: 290, y: 740 },
    directRoutes: [
      'Chennai Central (MAS) — 12657 Chennai Mail',
      'Hyderabad Deccan (HYB) — 12785 Kacheguda Express'
    ],
    attractions: [
      { name: 'Vidhana Soudha', category: 'Architecture', description: 'Imposing Neo-Dravidian seat of state legislature.' },
      { name: 'Lalbagh Botanical Garden', category: 'Nature', description: 'Historic 240-acre garden with famous Victorian glasshouse.' },
      { name: 'Bangalore Palace', category: 'Heritage', description: 'Tudor-revival palace inspired by Windsor Castle.' },
      { name: 'Cubbon Park', category: 'Ecology', description: 'Sprawling green sanctuary in the central district.' }
    ],
    cuisine: ['Bisi Bele Bath', 'Mysore Pak', 'Benne Dosa', 'Filter Kaapi']
  },
  // Famous Travel Discovery Hubs
  {
    id: 'jaipur',
    name: 'Jaipur',
    state: 'Rajasthan',
    region: 'North',
    tagline: 'The Pink City of Forts and Royal Splendour',
    description: 'Capital of Rajasthan, famed for honeycomb terracotta palaces, Rajput hilltop fortresses, gemstone craftsmanship, and vibrant desert culture.',
    stationCode: 'JP',
    stationId: 6,
    stationName: 'Jaipur Junction',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
    heroImage: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1600&q=80',
    badge: 'Royal Heritage',
    bestTimeToVisit: 'October to March',
    mapCoords: { x: 249, y: 334 },
    directRoutes: ['New Delhi (NDLS) — 12016 New Delhi Shatabdi Express'],
    attractions: [
      { name: 'Hawa Mahal', category: 'Palace', description: 'Five-story pink sandstone palace with 953 ornate jharokha windows.' },
      { name: 'Amber Fort', category: 'UNESCO Fort', description: 'Majestic hilltop fort with Sheesh Mahal mirror mosaic palace.' },
      { name: 'City Palace', category: 'Royal Residence', description: 'Courtyard complex showcasing Rajput and Mughal royal regalia.' },
      { name: 'Jantar Mantar', category: 'UNESCO Observatory', description: '18th-century stone astronomical instruments and sundial.' }
    ],
    cuisine: ['Dal Baati Churma', 'Ghevar', 'Laal Maas', 'Pyaaz Kachori']
  },
  {
    id: 'agra',
    name: 'Agra',
    state: 'Uttar Pradesh',
    region: 'North',
    tagline: 'Home of the Incomparable Taj Mahal',
    description: 'The Mughal Empire’s medieval capital on the Yamuna, preserving ivory-white marble masterpieces that represent the pinnacle of world architecture.',
    stationCode: 'AGC',
    stationId: 7,
    stationName: 'Agra Cantt',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80',
    heroImage: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1600&q=80',
    badge: 'Wonder of the World',
    bestTimeToVisit: 'October to March',
    mapCoords: { x: 299, y: 326 },
    directRoutes: ['New Delhi (NDLS) — 12002 Bhopal Shatabdi Express'],
    attractions: [
      { name: 'Taj Mahal', category: 'World Wonder', description: '17th-century white marble mausoleum built by Emperor Shah Jahan.' },
      { name: 'Agra Fort', category: 'UNESCO Fortress', description: 'Vast red-sandstone walled imperial fortress overlooking the Yamuna.' },
      { name: 'Fatehpur Sikri', category: 'UNESCO City', description: 'Ghost city and preserved Mughal capital built by Akbar the Great.' }
    ],
    cuisine: ['Petha', 'Bedmi Puri', 'Mughlai Gosht', 'Dalmoth']
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    state: 'Uttar Pradesh',
    region: 'North',
    tagline: 'The Eternal Spiritual City on the Sacred Ganga',
    description: 'One of the world’s oldest continuously inhabited cities, celebrated for illuminated evening Ganga Aarti rituals, ghat steps, and sacred silk weaves.',
    stationCode: 'VNS',
    stationId: 8,
    stationName: 'Varanasi Junction',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80',
    heroImage: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1600&q=80',
    badge: 'Spiritual Haven',
    bestTimeToVisit: 'November to February',
    mapCoords: { x: 410, y: 380 },
    directRoutes: ['New Delhi (NDLS) — 22435 Vande Bharat Express'],
    attractions: [
      { name: 'Dashashwamedh Ghat', category: 'Spiritual Ghat', description: 'Famous ghat hosting the spectacular daily evening Ganga Aarti.' },
      { name: 'Kashi Vishwanath Temple', category: 'Sacred Jyotirlinga', description: 'Revered temple topped with pure gold spire.' },
      { name: 'Sarnath', category: 'Buddhist Pilgrimage', description: 'Site where Lord Buddha gave his first sermon after enlightenment.' }
    ],
    cuisine: ['Banarasi Paan', 'Kachori Sabzi', 'Malaiyo', 'Tamatar Chaat']
  },
  {
    id: 'ahmedabad',
    name: 'Ahmedabad',
    state: 'Gujarat',
    region: 'West',
    tagline: 'India’s First UNESCO World Heritage City',
    description: 'The vibrant heart of Gujarat, famed for historic pols, Sabarmati Ashram, textile legacy, and modern Sabarmati Riverfront development.',
    stationCode: 'ADI',
    stationId: 9,
    stationName: 'Ahmedabad Junction',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=800&q=80',
    heroImage: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=1600&q=80',
    badge: 'UNESCO Heritage City',
    bestTimeToVisit: 'November to February',
    mapCoords: { x: 177, y: 447 },
    directRoutes: ['Mumbai Central (MMCT) — 12010 Mumbai Shatabdi Express'],
    attractions: [
      { name: 'Sabarmati Ashram', category: 'National Monument', description: 'Mahatma Gandhi’s headquarters during the Indian independence movement.' },
      { name: 'Adalaj Stepwell', category: 'Architecture', description: 'Intricate 15th-century subterranean stepwell architectural marvel.' },
      { name: 'Atal Bridge', category: 'Modern Landmark', description: 'Iconic pedestrian suspension bridge spanning the Sabarmati River.' }
    ],
    cuisine: ['Dhokla', 'Gujarati Thali', 'Khandvi', 'Fafda Jalebi']
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    region: 'South',
    tagline: 'The City of Pearls and Nizami Opulence',
    description: 'A 400-year-old Nizami city where ancient fortresses like Golconda meet HITEC City tech parks, world-famous dum biryani, and pearl bazaars.',
    stationCode: 'HYB',
    stationId: 10,
    stationName: 'Hyderabad Deccan',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1605335198083-d56747f3b89b?auto=format&fit=crop&w=800&q=80',
    heroImage: 'https://images.unsplash.com/photo-1605335198083-d56747f3b89b?auto=format&fit=crop&w=1600&q=80',
    badge: 'Nizami Heritage',
    bestTimeToVisit: 'October to March',
    mapCoords: { x: 310, y: 612 },
    directRoutes: ['KSR Bengaluru (SBC) — 12785 Kacheguda Express'],
    attractions: [
      { name: 'Charminar', category: 'Landmark', description: '1591 monument with four 48-metre minarets in the old city.' },
      { name: 'Golconda Fort', category: 'Citadel', description: 'Acoustic marvel fort renowned for diamond mines including Koh-i-Noor.' },
      { name: 'Chowmahalla Palace', category: 'Nizami Palace', description: 'Grand palace of the Asaf Jahi dynasty with ornate crystal chandeliers.' }
    ],
    cuisine: ['Hyderabadi Dum Biryani', 'Haleem', 'Double Ka Meetha', 'Mirchi Ka Salan']
  },
  {
    id: 'goa',
    name: 'Goa',
    state: 'Goa',
    region: 'West',
    tagline: 'Golden Beaches and Portuguese Heritage',
    description: 'India’s premier coastal sanctuary, celebrated for sun-drenched Arabian Sea sands, UNESCO baroque churches, Dudhsagar falls, and Konkan Railway vistas.',
    stationCode: 'MAO',
    stationId: 11,
    stationName: 'Madgaon Junction',
    isDbStation: true,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    heroImage: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1600&q=80',
    badge: 'Coastal Paradise',
    bestTimeToVisit: 'November to March',
    mapCoords: { x: 209, y: 673 },
    directRoutes: ['Mumbai Central (MMCT) — 12051 Jan Shatabdi Express'],
    attractions: [
      { name: 'Basilica of Bom Jesus', category: 'UNESCO Heritage', description: '16th-century church holding relics of St. Francis Xavier.' },
      { name: 'Palolem Beach', category: 'Beach', description: 'Scenic crescent beach with calm waters and palm groves.' },
      { name: 'Dudhsagar Waterfalls', category: 'Nature', description: 'Four-tiered 310m cascade crossed by the South Western Railway.' }
    ],
    cuisine: ['Goan Fish Curry', 'Pork Vindaloo', 'Bebinca', 'Feni']
  }
];

// Active database routes backed by real trains in `trains` table
export const ACTIVE_DB_ROUTES: RailwayRoute[] = [
  {
    id: 'ndls-mmct',
    fromCode: 'NDLS',
    fromName: 'New Delhi',
    toCode: 'MMCT',
    toName: 'Mumbai Central',
    fromStationId: 1,
    toStationId: 2,
    trainNumber: '12951',
    trainName: 'New Delhi Rajdhani Express',
    duration: '15h 35m',
    fare: 1850,
    frequency: 'Daily',
    highlight: 'Premier high-speed flagship corridor linking the political and commercial capitals.',
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'mmct-ndls',
    fromCode: 'MMCT',
    fromName: 'Mumbai Central',
    toCode: 'NDLS',
    toName: 'New Delhi',
    fromStationId: 2,
    toStationId: 1,
    trainNumber: '12952',
    trainName: 'Mumbai Rajdhani Express',
    duration: '15h 35m',
    fare: 1850,
    frequency: 'Daily',
    highlight: 'Overnight luxury express with on-board catering and scenic Western Ghats transit.',
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'hwh-mas',
    fromCode: 'HWH',
    fromName: 'Howrah (Kolkata)',
    toCode: 'MAS',
    toName: 'Chennai Central',
    fromStationId: 3,
    toStationId: 4,
    trainNumber: '12841',
    trainName: 'Coromandel Express',
    duration: '25h 40m',
    fare: 820,
    frequency: 'Daily',
    highlight: 'Legendary eastern coastline express traversing the Bay of Bengal coastal plains.',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'mas-hwh',
    fromCode: 'MAS',
    fromName: 'Chennai Central',
    toCode: 'HWH',
    toName: 'Howrah (Kolkata)',
    fromStationId: 4,
    toStationId: 3,
    trainNumber: '12842',
    trainName: 'Chennai Mail',
    duration: '28h 45m',
    fare: 820,
    frequency: 'Daily',
    highlight: 'Historic coastal superfast linking Southern India with Eastern Bengal.',
    image: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'mas-sbc',
    fromCode: 'MAS',
    fromName: 'Chennai Central',
    toCode: 'SBC',
    toName: 'KSR Bengaluru',
    fromStationId: 4,
    toStationId: 5,
    trainNumber: '12658',
    trainName: 'Bengaluru Express',
    duration: '4h 55m',
    fare: 450,
    frequency: 'Daily',
    highlight: 'Fast business shuttle connecting the tech corridors of Tamil Nadu and Karnataka.',
    image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ndls-jp',
    fromCode: 'NDLS',
    fromName: 'New Delhi',
    toCode: 'JP',
    toName: 'Jaipur Junction',
    fromStationId: 1,
    toStationId: 6,
    trainNumber: '12015',
    trainName: 'Ajmer Shatabdi Express',
    duration: '4h 30m',
    fare: 680,
    frequency: 'Daily',
    highlight: 'Executive intercity chair car express linking the capital with the Pink City.',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'jp-ndls',
    fromCode: 'JP',
    fromName: 'Jaipur Junction',
    toCode: 'NDLS',
    toName: 'New Delhi',
    fromStationId: 6,
    toStationId: 1,
    trainNumber: '12016',
    trainName: 'New Delhi Shatabdi Express',
    duration: '4h 30m',
    fare: 680,
    frequency: 'Daily',
    highlight: 'Evening high-speed return transit into New Delhi with onboard dining service.',
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ndls-vns',
    fromCode: 'NDLS',
    fromName: 'New Delhi',
    toCode: 'VNS',
    toName: 'Varanasi Junction',
    fromStationId: 1,
    toStationId: 8,
    trainNumber: '22436',
    trainName: 'Vande Bharat Express',
    duration: '8h 00m',
    fare: 1750,
    frequency: 'Daily (except Thu)',
    highlight: 'India’s premier semi-high-speed flagship train connecting Delhi to the spiritual Ganga.',
    image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'vns-ndls',
    fromCode: 'VNS',
    fromName: 'Varanasi Junction',
    toCode: 'NDLS',
    toName: 'New Delhi',
    fromStationId: 8,
    toStationId: 1,
    trainNumber: '22435',
    trainName: 'New Delhi Vande Bharat Express',
    duration: '8h 00m',
    fare: 1750,
    frequency: 'Daily (except Thu)',
    highlight: 'Afternoon high-speed departure returning from Kashi Varanasi to New Delhi.',
    image: 'https://images.unsplash.com/photo-1592635196078-9fe3d54f2377?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'mmct-adi',
    fromCode: 'MMCT',
    fromName: 'Mumbai Central',
    toCode: 'ADI',
    toName: 'Ahmedabad Junction',
    fromStationId: 2,
    toStationId: 9,
    trainNumber: '12009',
    trainName: 'Shatabdi Express',
    duration: '6h 25m',
    fare: 920,
    frequency: 'Daily',
    highlight: 'Morning business shuttle connecting the commercial capital with Gujarat’s textile hub.',
    image: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'adi-mmct',
    fromCode: 'ADI',
    fromName: 'Ahmedabad Junction',
    toCode: 'MMCT',
    toName: 'Mumbai Central',
    fromStationId: 9,
    toStationId: 2,
    trainNumber: '12010',
    trainName: 'Mumbai Shatabdi Express',
    duration: '6h 35m',
    fare: 920,
    frequency: 'Daily',
    highlight: 'Afternoon return express from Ahmedabad to Mumbai Central along the Western main line.',
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'mmct-mao',
    fromCode: 'MMCT',
    fromName: 'Mumbai Central',
    toCode: 'MAO',
    toName: 'Madgaon Junction',
    fromStationId: 2,
    toStationId: 11,
    trainNumber: '12051',
    trainName: 'Jan Shatabdi Express',
    duration: '8h 45m',
    fare: 780,
    frequency: 'Daily',
    highlight: 'Scenic transit along the Konkan Railway viaducts, tunnels, and lush coastal Western Ghats.',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'hyb-sbc',
    fromCode: 'HYB',
    fromName: 'Hyderabad Deccan',
    toCode: 'SBC',
    toName: 'KSR Bengaluru',
    fromStationId: 10,
    toStationId: 5,
    trainNumber: '12785',
    trainName: 'Kacheguda Express',
    duration: '11h 20m',
    fare: 550,
    frequency: 'Daily',
    highlight: 'Direct overnight superfast connecting the tech twin capitals of Telangana and Karnataka.',
    image: 'https://images.unsplash.com/photo-1605335198083-d56747f3b89b?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'sbc-mas',
    fromCode: 'SBC',
    fromName: 'KSR Bengaluru',
    toCode: 'MAS',
    toName: 'Chennai Central',
    fromStationId: 5,
    toStationId: 4,
    trainNumber: '12657',
    trainName: 'Chennai Mail Express',
    duration: '5h 50m',
    fare: 450,
    frequency: 'Daily',
    highlight: 'Convenient night express corridor shuttling between Bengaluru and Chennai Central.',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ndls-agc',
    fromCode: 'NDLS',
    fromName: 'New Delhi',
    toCode: 'AGC',
    toName: 'Agra Cantt',
    fromStationId: 1,
    toStationId: 7,
    trainNumber: '12002',
    trainName: 'Bhopal Shatabdi Express',
    duration: '1h 50m',
    fare: 370,
    frequency: 'Daily',
    highlight: 'Fastest tourist morning express from the national capital straight to the Taj Mahal.',
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80'
  }
];

export const TRAVEL_OFFERS = [
  {
    id: 'weekend-escape',
    title: 'Weekend Intercity Breaks',
    subtitle: 'Fast Shuttles Between Metropolitan Hubs',
    description: 'Take advantage of convenient early-morning and overnight schedules. Perfect for quick escapes between Chennai and Bengaluru or New Delhi and Mumbai.',
    tag: 'EXPLORE',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
    link: '/offers#weekend'
  },
  {
    id: 'family-tours',
    title: 'Family & Group Railway Travel',
    subtitle: 'Travel Together With Seamless Seat Holds',
    description: 'Book up to 6 passengers on a single reservation slip with guaranteed 10-minute capacity holds while finalizing checkout.',
    tag: 'FAMILY',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    link: '/offers#family'
  },
  {
    id: 'heritage-corridors',
    title: 'Heritage & Cultural Expeditions',
    subtitle: 'From Mughal Palaces to Dravidian Temples',
    description: 'Immerse yourself in India’s timeless architectural marvels across Delhi, Kolkata, Chennai, and Mumbai on premier express trains.',
    tag: 'HERITAGE',
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80',
    link: '/offers#heritage'
  }
];

export const SERVICE_HIGHLIGHTS = [
  {
    id: 'seat-locking',
    title: 'Real-Time Seat Locking',
    description: 'Atomic database transactions guarantee your reservation hold for 10 minutes during checkout, preventing double bookings.',
    iconName: 'Lock'
  },
  {
    id: 'razorpay-payments',
    title: 'Secure Razorpay Checkout',
    description: 'UPI, credit/debit cards, and net banking processed with HMAC-SHA256 cryptographic verification.',
    iconName: 'CreditCard'
  },
  {
    id: 'pnr-tracking',
    title: 'Instant PNR Verification',
    description: '10-character unique alphanumeric reservation locator with instant live status check and digital boarding pass retrieval.',
    iconName: 'QrCode'
  },
  {
    id: 'digital-tickets',
    title: 'Print-Ready Digital ERS',
    description: 'Official electronic reservation slip with passenger manifest, fare breakdown, and instant one-click download/print.',
    iconName: 'FileText'
  }
];
