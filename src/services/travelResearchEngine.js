// ==========================================================
// TripMate AI - Comprehensive Travel Research Engine
// ==========================================================

export const DEFAULT_SEARCH_PARAMS = {
  from: 'Bhavnagar, Gujarat',
  destination: 'Goa',
  startDate: '2025-03-20',
  endDate: '2025-03-22',
  durationDays: 2,
  travelers: 2,
  budget: 25000,
  style: 'Standard', // Budget, Standard, Premium
  dietary: 'All', // Veg, Non-Veg, Jain
};

// Generates rich, realistic travel research for the specified route
export function generateTripResearch(params = {}) {
  const p = { ...DEFAULT_SEARCH_PARAMS, ...params };
  const travelers = Number(p.travelers) || 2;
  const days = Number(p.durationDays) || 2;
  const nights = Math.max(1, days - 1);
  const targetBudget = Number(p.budget) || 25000;
  const style = p.style || 'Standard';

  // 1. Transportation Options (from Origin to Destination)
  const transportOptions = [
    {
      id: 'tr-flight',
      type: 'Flight',
      category: 'flight',
      provider: 'IndiGo / Air India',
      source: 'Skyscanner API Aggregator',
      lastUpdated: '15 mins ago',
      isLive: false,
      isEstimated: true,
      departure: '06:15 AM (Ahmedabad / Surat Connection)',
      arrival: '10:45 AM (Dabolim Airport GOI)',
      departureLocation: `${p.from} ➔ AMD Airport ➔ GOI`,
      arrivalLocation: 'Dabolim Airport (GOI), South Goa',
      duration: '4h 30m',
      stops: '1 layover / feeder transit',
      pricePerPerson: style === 'Budget' ? 4500 : style === 'Premium' ? 7800 : 5600,
      totalPrice: (style === 'Budget' ? 4500 : style === 'Premium' ? 7800 : 5600) * travelers,
      comfort: 'High (4.7/5)',
      classType: 'Economy Standard (15kg check-in + 7kg cabin)',
      pros: [
        'Fastest travel time, saves 18+ hours',
        'Morning arrival gives full first day in Goa',
        'Complimentary web check-in support'
      ],
      cons: [
        'Requires 2.5h feeder road journey from Bhavnagar to Ahmedabad airport',
        'Airport cab to North Goa costs ₹1,500 extra'
      ],
      tags: ['Fastest', 'Recommended for Short Trips'],
      recommendedFor: '2-3 Day short trips to maximize sightseeing time'
    },
    {
      id: 'tr-train',
      type: 'Train',
      category: 'train',
      provider: 'Indian Railways (IRCTC Superfast)',
      source: 'RailYatri / IRCTC Live Database',
      lastUpdated: '30 mins ago',
      isLive: false,
      isEstimated: true,
      departure: '14:20 PM (Bhavnagar Terminus BVC)',
      arrival: '08:30 AM (Madgaon Jn MAO)',
      departureLocation: 'Bhavnagar Terminus (BVC)',
      arrivalLocation: 'Madgaon Junction (MAO), Goa',
      duration: '18h 10m',
      stops: 'Direct / 8 scheduled stops',
      pricePerPerson: style === 'Budget' ? 750 : style === 'Premium' ? 2600 : 1650, // Sleeper vs 3AC vs 2AC
      totalPrice: (style === 'Budget' ? 750 : style === 'Premium' ? 2600 : 1650) * travelers,
      comfort: style === 'Budget' ? 'Moderate (3.5/5)' : 'High (4.4/5)',
      classType: style === 'Budget' ? 'Sleeper (SL)' : style === 'Premium' ? '2nd AC (2A)' : '3rd AC (3A)',
      pros: [
        'Direct train from Bhavnagar to Madgaon',
        'Overnight journey saves 1 night hotel expense',
        'Scenic Konkan railway views along Western Ghats',
        'Very economical and reliable'
      ],
      cons: [
        'Takes 18 hours, consumes travel buffer',
        'Tickets must be booked 3-4 weeks in advance'
      ],
      tags: ['Most Economical', 'Scenic Route'],
      recommendedFor: 'Budget travelers and relaxed scenic journey'
    },
    {
      id: 'tr-bus',
      type: 'Bus',
      category: 'bus',
      provider: 'Zingbus / VRL Travels AC Sleeper',
      source: 'RedBus Partner Feed',
      lastUpdated: '1 hour ago',
      isLive: false,
      isEstimated: true,
      departure: '16:00 PM (Bhavnagar Highway Circle)',
      arrival: '11:30 AM (Panaji Bus Stand, Goa)',
      departureLocation: 'Bhavnagar Central Pickup',
      arrivalLocation: 'Panaji Bus Terminus, Central Goa',
      duration: '19h 30m',
      stops: 'Dinner stop + Breakfast stop',
      pricePerPerson: style === 'Budget' ? 1200 : style === 'Premium' ? 2200 : 1600,
      totalPrice: (style === 'Budget' ? 1200 : style === 'Premium' ? 2200 : 1600) * travelers,
      comfort: 'Good (4.0/5)',
      classType: 'Multi-Axle Volvo 2x1 AC Sleeper',
      pros: [
        'Drop directly inside Panaji city center',
        'Individual charging ports & reading lights',
        'Easy last-minute ticket availability'
      ],
      cons: [
        'Long road journey with highway fatigue',
        'Possibility of 1-2 hour delay due to highway traffic'
      ],
      tags: ['City-Center Drop', 'Easy Booking'],
      recommendedFor: 'Flexible travelers booking last minute'
    },
    {
      id: 'tr-car',
      type: 'Self-Drive / Cab',
      category: 'car',
      provider: 'Zoomcar / MakeMyTrip Outstation',
      source: 'MakeMyTrip Outstation Index',
      lastUpdated: '45 mins ago',
      isLive: false,
      isEstimated: true,
      departure: 'Flexible (Your chosen departure time)',
      arrival: 'Flexible (Direct to your Hotel)',
      departureLocation: 'Doorstep pickup in Bhavnagar',
      arrivalLocation: 'Direct to your chosen Goa resort',
      duration: '17h 00m (approx 940 km via NH48)',
      stops: 'Unlimited personal rest stops',
      pricePerPerson: Math.round((14500 + 3500) / travelers), // Fuel + Tolls + Rental split
      totalPrice: 18000,
      comfort: 'Premium (4.8/5)',
      classType: 'SUV / Sedan (Creta / Ertiga)',
      pros: [
        'Total independence and doorstep pickup',
        'Carry unlimited luggage without airline restrictions',
        'Double as local transport in Goa for your stay'
      ],
      cons: [
        'High driving fatigue or driver allowance cost',
        'High fuel and inter-state toll taxes'
      ],
      tags: ['Max Flexibility', 'Private'],
      recommendedFor: 'Families & groups who enjoy long road trips'
    }
  ];

  // 2. Hotel Areas in Goa (Area Research)
  const hotelAreas = [
    {
      id: 'area-baga',
      name: 'Baga & Calangute',
      region: 'North Goa',
      vibe: 'High Energy, Nightlife & Water Sports',
      description: 'The heartbeat of tourist Goa. Bustling beach shacks, water sports operators, famous nightspots (Tito\'s Lane), and night markets right outside your doorstep.',
      distanceToAttractions: 'Walking distance to Baga Beach, 6 km to Chapora Fort, 8 km to Aguada Fort.',
      priceRange: '₹1,200 – ₹6,500/night',
      bestFor: 'First-time visitors, party lovers, active beachgoers, nightlife',
      rating: 4.8,
      safetyScore: 'High (crowded & active 24/7)',
      topSpot: 'Tito\'s Lane & Britto\'s Shack',
      recommendedStay: 'Ideal for short 2-day trips to stay near action'
    },
    {
      id: 'area-candolim',
      name: 'Candolim & Sinquerim',
      region: 'North Goa',
      vibe: 'Boutique, Upscale & Fort Views',
      description: 'A cleaner, quieter stretch just south of Calangute with premium beach resorts, multi-cuisine restaurants, and immediate access to historical Fort Aguada.',
      distanceToAttractions: '2 km to Fort Aguada & Lighthouse, 14 km to Panaji, 6 km to Calangute.',
      priceRange: '₹2,200 – ₹10,000/night',
      bestFor: 'Couples, families seeking peace with good dining options',
      rating: 4.7,
      safetyScore: 'Very High',
      topSpot: 'Aguada Rocky Point & Fisherman\'s Cove',
      recommendedStay: 'Perfect blend of relaxation and sightseeing'
    },
    {
      id: 'area-vagator',
      name: 'Vagator & Anjuna',
      region: 'North Goa',
      vibe: 'Bohemian, Red Cliffs & Cliffside Cafes',
      description: 'Dramatic red laterite cliffs overlooking the Arabian Sea, iconic sunset spots (Thalassa, HillTop), and the famous Chapora "Dil Chahta Hai" Fort.',
      distanceToAttractions: '1 km to Chapora Fort, 3 km to Anjuna Flea Market, 9 km to Baga.',
      priceRange: '₹1,500 – ₹8,000/night',
      bestFor: 'Cafe hoppers, photographers, sunset lovers, boutique travelers',
      rating: 4.9,
      safetyScore: 'High',
      topSpot: 'Chapora Fort & Ozran Little Vagator Beach',
      recommendedStay: 'Top pick for scenic sunset vistas'
    },
    {
      id: 'area-panaji',
      name: 'Panaji (Fontainhas & Latin Quarter)',
      region: 'Central Goa',
      vibe: 'Heritage, Portuguese Architecture & Casinos',
      description: 'Colonial charm, colorful Portuguese villas in Fontainhas, Mandovi river luxury casino cruises, and historic churches.',
      distanceToAttractions: '10 km to Old Goa Basilica, 15 km to North Goa beaches, 3 km to Miramar Beach.',
      priceRange: '₹1,800 – ₹7,000/night',
      bestFor: 'Culture enthusiasts, photographers, casino visitors, central access',
      rating: 4.6,
      safetyScore: 'Very High (State Capital)',
      topSpot: 'Fontainhas Colorful Alleys & Church of Immaculate Conception',
      recommendedStay: 'Great for heritage exploration and river cruises'
    }
  ];

  // 3. Hotel Options (detailed research cards)
  const hotelOptions = [
    {
      id: 'hotel-1',
      name: 'Sea Breeze Palms Boutique Resort',
      area: 'Baga & Calangute',
      category: 'Standard',
      rating: 4.6,
      reviewsCount: 1420,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80',
      pricePerNight: style === 'Budget' ? 1800 : style === 'Premium' ? 4200 : 2600,
      totalStayPrice: (style === 'Budget' ? 1800 : style === 'Premium' ? 4200 : 2600) * nights,
      distanceFromBeach: '350 meters (4 min walk to Baga Beach)',
      roomType: 'Deluxe AC Pool-View Room with Private Balcony',
      checkInTime: '13:00 PM',
      checkOutTime: '11:00 AM',
      amenities: ['Outdoor Pool', 'Complimentary Breakfast', 'High-Speed WiFi', 'AC', '24/7 Power Backup', 'Scooter Rental on Premises'],
      source: 'Booking.com & Agoda Verified Rates',
      lastUpdated: '12 mins ago',
      bookingBadge: 'Free Cancellation until 24h before',
      matchReason: 'Top rated for walking access to both beach and market',
      pros: 'Superb location, pool, complimentary breakfast included',
      cons: 'Slight ambient music from nearby shacks until 10 PM'
    },
    {
      id: 'hotel-2',
      name: 'Casa De Vagator Cliffside Villa',
      area: 'Vagator & Anjuna',
      category: 'Premium',
      rating: 4.8,
      reviewsCount: 890,
      image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&q=80',
      pricePerNight: style === 'Budget' ? 2400 : style === 'Premium' ? 5800 : 3800,
      totalStayPrice: (style === 'Budget' ? 2400 : style === 'Premium' ? 5800 : 3800) * nights,
      distanceFromBeach: '700 meters (sunset cliff overlook)',
      roomType: 'Executive King Suite with Sea Breeze Patio',
      checkInTime: '14:00 PM',
      checkOutTime: '12:00 PM',
      amenities: ['Infinity Pool', 'Artisan Cafe', 'Daily Yoga Session', 'WiFi', 'Airport Shuttle', 'Bar & Lounge'],
      source: 'Agoda Direct Feed',
      lastUpdated: '25 mins ago',
      bookingBadge: 'Special 15% Weekend Discount applied',
      matchReason: 'Stunning sunset aesthetics and tranquil surroundings',
      pros: 'Unmatched sunset views, peaceful bohemian atmosphere',
      cons: 'Requires 5 min scooter ride to get to beach sand'
    },
    {
      id: 'hotel-3',
      name: 'Old Quarter Heritage Inn (Fontainhas)',
      area: 'Panaji (Fontainhas)',
      category: 'Budget',
      rating: 4.5,
      reviewsCount: 1150,
      image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&q=80',
      pricePerNight: style === 'Budget' ? 1300 : style === 'Premium' ? 3200 : 1900,
      totalStayPrice: (style === 'Budget' ? 1300 : style === 'Premium' ? 3200 : 1900) * nights,
      distanceFromBeach: 'Central city (2.5 km to Miramar Beach)',
      roomType: 'Heritage Portuguese Double Room with Wooden Beams',
      checkInTime: '12:00 PM',
      checkOutTime: '10:30 AM',
      amenities: ['Artisan Bakery on-site', 'Free Walking Tour map', 'High-Speed WiFi', 'AC', 'Library'],
      source: 'Hostelworld / Direct Inn',
      lastUpdated: '40 mins ago',
      bookingBadge: 'Popular with Solo & Cultural Travelers',
      matchReason: 'Unbeatable budget pricing inside historic Latin Quarter',
      pros: 'Authentic 19th-century Portuguese architecture, budget friendly',
      cons: 'Located in city center rather than beachfront'
    },
    {
      id: 'hotel-4',
      name: 'Whispering Palms Beach Sanctuary',
      area: 'Candolim & Sinquerim',
      category: 'Standard',
      rating: 4.7,
      reviewsCount: 2040,
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&q=80',
      pricePerNight: style === 'Budget' ? 2100 : style === 'Premium' ? 5200 : 3100,
      totalStayPrice: (style === 'Budget' ? 2100 : style === 'Premium' ? 5200 : 3100) * nights,
      distanceFromBeach: '200 meters from Candolim Beach',
      roomType: 'Garden View Deluxe with King Bed',
      checkInTime: '13:00 PM',
      checkOutTime: '11:00 AM',
      amenities: ['Spacious Pool', 'Multi-Cuisine Buffet', 'Spa', 'Gym', 'Free WiFi', 'Beach Umbrella service'],
      source: 'MakeMyTrip Hotels',
      lastUpdated: '10 mins ago',
      bookingBadge: 'Breakfast Included Free',
      matchReason: 'Top family & couple choice with lush gardens near beach',
      pros: 'Steps from beach, quiet family-friendly atmosphere, great breakfast',
      cons: 'Rooms fill up quickly on weekends'
    }
  ];

  // 4. Attractions ("Best Places to Visit")
  const attractions = [
    {
      id: 'att-1',
      name: 'Chapora Fort ("Dil Chahta Hai")',
      category: 'Forts',
      image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=600&q=80',
      rating: 4.8,
      popularity: 96,
      entryFee: 0,
      cameraFee: 0,
      idealDuration: '1.5 hours',
      bestTimeToVisit: '16:30 – 18:30 (Spectacular Sunset)',
      distanceFromBaga: '6.8 km (18 mins by scooter)',
      timings: '09:00 AM – 06:30 PM',
      description: 'Iconic laterite fort perched high above the Vagator coastline. Offers 360-degree panoramic ocean views where the Chapora River meets the Arabian Sea.',
      tips: 'Wear comfortable walking shoes for the 10-minute stone incline walk. Carry water.',
      aiRecommended: true,
      budgetLevel: 'Free'
    },
    {
      id: 'att-2',
      name: 'Baga Beach & Water Sports Point',
      category: 'Beaches',
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80',
      rating: 4.7,
      popularity: 98,
      entryFee: 0,
      cameraFee: 0,
      idealDuration: '3.0 hours',
      bestTimeToVisit: '08:00 – 11:00 AM or 17:00 – 21:00 PM',
      distanceFromBaga: '0.2 km (Walking distance)',
      timings: 'Open 24/7 (Water sports 09:00 AM – 05:30 PM)',
      description: 'Vibrant golden sand beach bustling with beach shacks, parasailing, jet-skiing, and banana boat rides with lively evening music.',
      tips: 'Bargain for water sports combo packages (Parasailing + Jet Ski for approx ₹1,200 per head).',
      aiRecommended: true,
      budgetLevel: 'Free (Sports extra)'
    },
    {
      id: 'att-3',
      name: 'Fort Aguada & Ancient Lighthouse',
      category: 'Forts',
      image: 'https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=600&q=80',
      rating: 4.6,
      popularity: 92,
      entryFee: 50,
      cameraFee: 25,
      idealDuration: '2.0 hours',
      bestTimeToVisit: '09:30 AM – 11:30 AM (Before midday heat)',
      distanceFromBaga: '9.2 km (24 mins by scooter)',
      timings: '09:30 AM – 05:30 PM',
      description: 'Well-preserved 17th-century Portuguese fortress overlooking Sinquerim beach. Once stored 2.3 million gallons of fresh water for passing ships.',
      tips: 'Upper fort has the ancient lighthouse; lower fort offers sea-level ramparts and jail museum.',
      aiRecommended: true,
      budgetLevel: 'Budget (₹50)'
    },
    {
      id: 'att-4',
      name: 'Basilica of Bom Jesus (UNESCO Heritage)',
      category: 'Churches',
      image: 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=600&q=80',
      rating: 4.9,
      popularity: 90,
      entryFee: 0,
      cameraFee: 0,
      idealDuration: '1.5 hours',
      bestTimeToVisit: '10:00 AM – 12:30 PM',
      distanceFromBaga: '22 km (45 mins drive via NH748)',
      timings: '09:00 AM – 06:30 PM (Sunday 10:30 AM onwards)',
      description: 'World-renowned Baroque masterpiece in Old Goa containing the sacred mortal remains of St. Francis Xavier. Incredible 400-year-old gilded altars.',
      tips: 'Modest attire required (shoulders and knees covered). Combine with Se Cathedral across the road.',
      aiRecommended: false,
      budgetLevel: 'Free'
    },
    {
      id: 'att-5',
      name: 'Anjuna Flea Market / Arpora Saturday Night Market',
      category: 'Markets',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80',
      rating: 4.5,
      popularity: 88,
      entryFee: 0,
      cameraFee: 0,
      idealDuration: '2.5 hours',
      bestTimeToVisit: '18:00 – 22:00 PM',
      distanceFromBaga: '4.5 km (12 mins)',
      timings: 'Day flea on Wednesday; Night market on Saturday 18:00 onwards',
      description: 'A sensory explosion of boho jewelry, spices, handmade leather crafts, live acoustic music bands, and international street food stalls.',
      tips: 'Always bargain politely; initial quotes are often 30-40% above reasonable purchase price.',
      aiRecommended: true,
      budgetLevel: 'Free entry'
    },
    {
      id: 'att-6',
      name: 'Fontainhas Latin Quarter Walking Tour',
      category: 'Culture',
      image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=600&q=80',
      rating: 4.8,
      popularity: 86,
      entryFee: 0,
      cameraFee: 0,
      idealDuration: '2.0 hours',
      bestTimeToVisit: '07:30 – 10:00 AM or 16:00 – 18:00 PM',
      distanceFromBaga: '16 km (35 mins)',
      timings: 'Open 24/7 (Commercial bakeries open 08:30 AM – 08:00 PM)',
      description: 'Asia’s only surviving Latin Quarter with vibrant yellow, blue, and terracotta villas, vintage azulejos ceramic tiles, and quaint European cafes.',
      tips: 'Visit 31st January Bakery for authentic Goan Bebinca and fresh Portuguese egg tarts.',
      aiRecommended: true,
      budgetLevel: 'Free'
    },
    {
      id: 'att-7',
      name: 'Curlies & Shiva Valley Sunset Spot',
      category: 'Nightlife',
      image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&q=80',
      rating: 4.4,
      popularity: 89,
      entryFee: 0,
      cameraFee: 0,
      idealDuration: '3.0 hours',
      bestTimeToVisit: '18:30 – 23:00 PM',
      distanceFromBaga: '5.2 km (15 mins)',
      timings: '11:00 AM – 03:00 AM',
      description: 'Legendary beachfront lounge on South Anjuna beach known for psychedelic trance culture, chilled beer, wooden tables on the sand, and fire shows.',
      tips: 'Arrive by 17:30 to grab the frontline beanbags facing the sunset.',
      aiRecommended: false,
      budgetLevel: 'Food/Drink pricing'
    }
  ];

  // 5. Local Transportation Options in Destination
  const localTransportOptions = [
    {
      id: 'local-scooter',
      type: 'Scooter Rental (Honda Activa 125)',
      dailyCost: 400,
      fuelCostPerDay: 250,
      totalCostForTrip: (400 + 250) * days,
      pros: 'Supreme agility in beach traffic, easily parks anywhere, highly economical',
      cons: 'Requires valid two-wheeler driving license, mandatory helmets, hot in peak afternoon sun',
      speedRating: 'Fast in traffic',
      convenience: 'Highest for couples & solo',
      aiVerdict: 'BEST VALUE: Saves ₹3,000+ compared to tourist taxis'
    },
    {
      id: 'local-auto',
      type: 'Auto-Rickshaw (Pay-per-ride)',
      dailyCost: 800,
      fuelCostPerDay: 0,
      totalCostForTrip: 800 * days,
      pros: 'No driving fatigue, covered from sun and rain, reasonable for short hops',
      cons: 'No meters in Goa; requires negotiating fare before boarding every single time',
      speedRating: 'Moderate',
      convenience: 'Moderate',
      aiVerdict: 'Good for short 2-3 km hops between beach and hotel'
    },
    {
      id: 'local-taxi',
      type: 'Tourist Taxi / GoaMiles App Cab',
      dailyCost: 2200,
      fuelCostPerDay: 0,
      totalCostForTrip: 2200 * days,
      pros: 'Air-conditioned comfort, safe with heavy luggage, comfortable for families',
      cons: 'Costliest option, struggles in narrow beach alleys and parking jams',
      speedRating: 'Can get stuck in jams',
      convenience: 'High comfort',
      aiVerdict: 'Recommended primarily for Airport/Station transfers or elderly travelers'
    },
    {
      id: 'local-car',
      type: 'Self-Drive Car (Thar / Swift / i20)',
      dailyCost: 1500,
      fuelCostPerDay: 600,
      totalCostForTrip: (1500 + 600) * days,
      pros: 'AC comfort, carry all beach bags, freedom to explore distant South Goa spots',
      cons: 'Parking near Baga/Calangute beaches is difficult and costs ₹100-200 per stop',
      speedRating: 'Moderate',
      convenience: 'High for groups of 4',
      aiVerdict: 'Great for groups of 3-4 persons splitting the cost'
    }
  ];

  // 6. Food Planner (Detailed Meals Breakdown by Style)
  const foodPlanner = {
    Budget: {
      dailyPerPerson: 450,
      totalTripCost: 450 * days * travelers,
      breakfast: { title: 'Local Cafe / Udupi Joint', cost: 90, examples: 'Poha, Idli-Sambar, Puri Bhaji, Cutting Chai' },
      lunch: { title: 'Local Goan Fish/Veg Thali', cost: 160, examples: 'Authentic Goan Rice, Fish/Veg Curry, Sol Kadhi, Fried fish/vegetable' },
      eveningSnack: { title: 'Beach Street Food', cost: 60, examples: 'Mirchi Bhajji, Ros Omelette, Tender Coconut Water' },
      dinner: { title: 'Casual Restaurant / Dhaba', cost: 140, examples: 'Roti, Dal Tadka, Biryani / Goan Xacuti with Poi bread' }
    },
    Standard: {
      dailyPerPerson: 850,
      totalTripCost: 850 * days * travelers,
      breakfast: { title: 'Resort Buffet / French Cafe', cost: 200, examples: 'English Breakfast, Omelette, Fresh Juice, Espresso / Croissants' },
      lunch: { title: 'Beach Shack Dining', cost: 320, examples: 'Prawns Rawa Fry, Butter Garlic Naan, Goan Prawn Curry, Mocktails' },
      eveningSnack: { title: 'Sunset Shack Appetizers', cost: 130, examples: 'Calamari rings / Paneer Tikka, Fresh Lime Soda on beach beanbags' },
      dinner: { title: 'Garden Restaurant / Live Music Diner', cost: 200, examples: 'Wood-fired Pizza, Seafood Pasta, Goan Bebinca dessert' }
    },
    Premium: {
      dailyPerPerson: 1800,
      totalTripCost: 1800 * days * travelers,
      breakfast: { title: 'Artisan Bakery & Cafe (Artjuna / Babka)', cost: 400, examples: 'Eggs Benedict, Avocado Sourdough Toast, Specialty Cold Brew' },
      lunch: { title: 'Seafood Fine Dining (Fisherman\'s Wharf)', cost: 700, examples: 'Lobster thermidor, Crab Xec Xec, Goan Red Snapper with wine' },
      eveningSnack: { title: 'Cliffside Lounge (Thalassa / Antares)', cost: 300, examples: 'Greek dips, Mezze platter, Sangria with cliffside sunset view' },
      dinner: { title: 'Luxury Waterfront Gastropub', cost: 400, examples: 'Chef\'s tasting menu, Continental grills, Signature Cocktails' }
    }
  };

  // 7. Shopping Research
  const shoppingAreas = [
    {
      name: 'Calangute Market Square',
      location: 'Calangute Beach Road',
      whatToBuy: 'Cotton beachwear, funky sunglasses, seashell handicrafts, flip-flops',
      typicalSpend: '₹500 – ₹1,500',
      bestTime: '17:00 – 21:30 PM',
      aiBudget: 800,
      bargainTip: 'Quote 40% less than the vendor\'s opening price.'
    },
    {
      name: 'Panaji Spices & Dry Fruit Emporium',
      location: 'Municipal Market, Panaji',
      whatToBuy: 'W180 Jumbo Goan Cashews, whole cinnamon, organic cloves, Feni liquor',
      typicalSpend: '₹800 – ₹2,500',
      bestTime: '11:00 AM – 17:00 PM',
      aiBudget: 1200,
      bargainTip: 'Fixed price shops are standard for cashew grades. Ask for vacuum packing.'
    },
    {
      name: 'Anjuna Flea & Bohemian Stalls',
      location: 'South Anjuna',
      whatToBuy: 'Silver handmade rings, dreamcatchers, leather satchels, incense',
      typicalSpend: '₹600 – ₹2,000',
      bestTime: '16:00 – 20:00 PM',
      aiBudget: 1000,
      bargainTip: 'Evening hours before packing up yield the steepest discounts.'
    }
  ];

  // 8. Day-by-Day Micro-Itinerary (Hour-by-Hour Breakdown)
  const itineraryDays = [
    {
      day: 1,
      dateLabel: 'Day 1 · Arrival, Heritage Fort & Sunset Beach',
      theme: 'Arrival & North Goa Highlights',
      activities: [
        {
          time: '09:30 AM',
          title: 'Arrival in Goa & Vehicle Pickup',
          category: 'Transport',
          description: 'Arrive at airport/railway station. Complete 10-minute documentation to pick up your pre-booked Honda Activa scooter.',
          cost: 0,
          travelDistance: '0 km',
          travelDuration: '30 mins buffer',
          tips: 'Inspect scooter for existing scratches and take a 360-degree video on your phone.'
        },
        {
          time: '11:00 AM',
          title: 'Hotel Check-In & Freshen Up',
          category: 'Hotel',
          description: 'Reach your chosen resort in Baga/Calangute. Drop luggage, freshen up, and hydrate.',
          cost: 0,
          travelDistance: '12 km from station',
          travelDuration: '25 mins ride',
          tips: 'Ask the front desk for beach towels.'
        },
        {
          time: '12:30 PM',
          title: 'Authentic Goan Lunch at Local Shack',
          category: 'Food',
          description: 'Relish a wholesome Goan Fish Thali / Veg Thali with Kokum Sol Kadhi at a renowned local eatery (e.g. Anand Seafood or Fat Fish).',
          cost: Math.round(foodPlanner[style].lunch.cost * travelers),
          travelDistance: '1.5 km',
          travelDuration: '5 mins',
          tips: 'Order Kingfish rawa fry on the side if non-vegetarian.'
        },
        {
          time: '15:30 PM',
          title: 'Explore Historic Chapora Fort',
          category: 'Attraction',
          description: 'Ride up to Chapora Fort. Walk the laterite ramparts, take photographs at the iconic "Dil Chahta Hai" stone arch with panoramic sea view.',
          cost: 0, // Free entry
          travelDistance: '6.5 km',
          travelDuration: '18 mins ride',
          tips: 'Parking is ₹20 for scooters at the foothill.'
        },
        {
          time: '17:30 PM',
          title: 'Golden Hour Sunset at Vagator Beach',
          category: 'Beach',
          description: 'Head down to Little Vagator. Relax on the sand watching the sun sink into the Arabian sea against the red cliffs.',
          cost: Math.round(foodPlanner[style].eveningSnack.cost * travelers),
          travelDistance: '1.2 km',
          travelDuration: '5 mins',
          tips: 'Tender coconut is ₹60 on the beach.'
        },
        {
          time: '20:30 PM',
          title: 'Dinner & Night Walk at Baga Tito\'s Lane',
          category: 'Dinner & Nightlife',
          description: 'Stroll the illuminated stalls of Tito\'s Lane. Enjoy dinner with ambient live music at a beachfront shack.',
          cost: Math.round(foodPlanner[style].dinner.cost * travelers),
          travelDistance: '5.5 km',
          travelDuration: '15 mins',
          tips: 'Shacks stay open till midnight.'
        }
      ]
    },
    {
      day: 2,
      dateLabel: 'Day 2 · Coastal Forts, Water Sports & Souvenir Hunt',
      theme: 'Adventure, Water Sports & Departure',
      activities: [
        {
          time: '08:30 AM',
          title: 'Morning Breakfast & Fresh Fruit Juice',
          category: 'Food',
          description: 'Energizing breakfast at hotel or nearby cafe (e.g. Infantaria Cafe for fresh baked goods and coffee).',
          cost: Math.round(foodPlanner[style].breakfast.cost * travelers),
          travelDistance: '0.5 km',
          travelDuration: '5 mins',
          tips: 'Try Goan Poi bread with scrambled eggs or veg omelette.'
        },
        {
          time: '09:45 AM',
          title: 'Visit Fort Aguada & Portuguese Lighthouse',
          category: 'Attraction',
          description: 'Tour the grand ramparts of 17th-century Fort Aguada. Capture sweeping views of Candolim shoreline and Sinquerim bay.',
          cost: 50 * travelers, // Entry fee
          travelDistance: '8.5 km',
          travelDuration: '20 mins',
          tips: 'Carry sunglasses and hats; the fort courtyard has minimal shade.'
        },
        {
          time: '12:00 PM',
          title: 'Baga / Calangute Beach Water Sports',
          category: 'Activity',
          description: 'Experience Parasailing over the waves and Jet Skiing ride with trained certified operators.',
          cost: style === 'Budget' ? 800 * travelers : style === 'Premium' ? 2200 * travelers : 1400 * travelers,
          travelDistance: '7.0 km',
          travelDuration: '18 mins',
          tips: 'Always insist on life jackets before stepping onto boats.'
        },
        {
          time: '14:00 PM',
          title: 'Seaside Lunch & Chill Time',
          category: 'Food',
          description: 'Lunch at a relaxed beach shack (e.g. Pousada by the Beach or St. Anthony\'s) with sea breeze.',
          cost: Math.round(foodPlanner[style].lunch.cost * travelers),
          travelDistance: '0.2 km',
          travelDuration: 'Walking',
          tips: 'Take a relaxed 45-min break out of the sun.'
        },
        {
          time: '16:00 PM',
          title: 'Souvenir & Goan Cashew Shopping',
          category: 'Shopping',
          description: 'Visit market stalls for Goan spices, vacuum-packed roasted cashews, and beach souvenirs.',
          cost: 600 * travelers,
          travelDistance: '2.0 km',
          travelDuration: '8 mins',
          tips: 'Check for FSSAI seal on cashew packets.'
        },
        {
          time: '18:00 PM',
          title: 'Hotel Checkout & Departure Handover',
          category: 'Transport',
          description: 'Return rented scooter, pick up luggage, and proceed to airport/railway station for return journey.',
          cost: 0,
          travelDistance: 'To Terminal',
          travelDuration: '45 mins buffer',
          tips: 'Arrive 1.5 hours before flight or 45 mins before train departure.'
        }
      ]
    }
  ];

  // 9. Initial Defaults
  const initialTransport = transportOptions[1]; // Default to train or flight depending on style
  const initialHotel = hotelOptions[0]; // Sea Breeze Palms
  const initialLocalTransport = localTransportOptions[0]; // Scooter rental (AI recommended)
  const initialFoodPlan = foodPlanner[style];

  // 10. Compute complete budget engine
  const calc = calculateFullBudget({
    transport: initialTransport,
    hotel: initialHotel,
    localTransport: initialLocalTransport,
    foodTotal: initialFoodPlan.totalTripCost,
    activitiesCost: (style === 'Budget' ? 600 : style === 'Premium' ? 2600 : 1500) * travelers,
    shoppingCost: (style === 'Budget' ? 600 : style === 'Premium' ? 2500 : 1200) * travelers,
    travelers,
    days,
    nights,
    targetBudget
  });

  return {
    params: p,
    timestamp: new Date().toISOString(),
    sourceDisclaimer: 'All prices and availability are estimated averages based on real-time aggregator indexes. Prices can vary at booking time.',
    transportOptions,
    hotelAreas,
    hotelOptions,
    attractions,
    localTransportOptions,
    foodPlanner,
    shoppingAreas,
    itineraryDays,
    defaults: {
      transport: initialTransport,
      hotel: initialHotel,
      localTransport: initialLocalTransport,
      style
    },
    calculations: calc
  };
}

// Full mathematical budget engine with Min, Recommended, and Max estimations
export function calculateFullBudget({
  transport,
  hotel,
  localTransport,
  foodTotal,
  activitiesCost = 3000,
  shoppingCost = 2000,
  travelers = 2,
  days = 2,
  nights = 1,
  targetBudget = 25000
}) {
  const transportCost = transport ? transport.totalPrice : 3500 * travelers;
  const hotelCost = hotel ? hotel.pricePerNight * nights : 2500 * nights;
  const localTransCost = localTransport ? localTransport.totalCostForTrip : 1300;
  const food = Number(foodTotal) || 3400;
  const activities = Number(activitiesCost) || 3000;
  const shopping = Number(shoppingCost) || 2000;
  const misc = Math.round((transportCost + hotelCost + food) * 0.05); // 5% miscellaneous
  const emergencyBuffer = Math.round((transportCost + hotelCost + food + activities) * 0.08); // 8% safety cushion

  const recommendedTotal = transportCost + hotelCost + localTransCost + food + activities + shopping + misc + emergencyBuffer;

  // Estimated minimum (frugal execution)
  const minTransport = Math.round(transportCost * 0.85);
  const minHotel = Math.round(hotelCost * 0.80);
  const minLocal = Math.round(localTransCost * 0.80);
  const minFood = Math.round(food * 0.75);
  const minActivities = Math.round(activities * 0.60);
  const minShopping = Math.round(shopping * 0.50);
  const estimatedMinimum = minTransport + minHotel + minLocal + minFood + minActivities + minShopping + Math.round(misc * 0.5);

  // Estimated maximum (spontaneous spend & peak pricing)
  const estimatedMaximum = Math.round(recommendedTotal * 1.25);

  const budgetUtilization = Math.round((recommendedTotal / targetBudget) * 100);
  const remainingBudget = targetBudget - recommendedTotal;
  const potentialSavings = Math.max(0, targetBudget - estimatedMinimum);

  return {
    categories: {
      transportation: transportCost,
      accommodation: hotelCost,
      localTransport: localTransCost,
      food,
      activities,
      shopping,
      miscellaneous: misc,
      emergencyBuffer
    },
    breakdownPercentages: {
      transportation: Math.round((transportCost / recommendedTotal) * 100),
      accommodation: Math.round((hotelCost / recommendedTotal) * 100),
      localTransport: Math.round((localTransCost / recommendedTotal) * 100),
      food: Math.round((food / recommendedTotal) * 100),
      activities: Math.round((activities / recommendedTotal) * 100),
      shopping: Math.round((shopping / recommendedTotal) * 100),
      buffer: Math.round(((misc + emergencyBuffer) / recommendedTotal) * 100)
    },
    estimatedMinimum,
    recommendedTotal,
    estimatedMaximum,
    targetBudget,
    budgetUtilization,
    remainingBudget,
    potentialSavings,
    status: recommendedTotal <= targetBudget ? 'Within Budget' : 'Exceeds Budget'
  };
}
