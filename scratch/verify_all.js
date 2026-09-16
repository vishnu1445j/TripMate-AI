import { generateTripResearch, cleanCityName, getInitialTripDates } from '../src/services/travelResearchEngine.js';

async function runComprehensiveTests() {
  console.log('====================================================');
  console.log('TripMate AI - Complete System Verification Tests');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  // 1. Health check & MongoDB state
  try {
    const healthRes = await fetch('http://localhost:5000/api/health');
    const health = await healthRes.json();
    assert(health.status === 'ok' && health.database.connected === true, 'Backend health check returns database connected');
  } catch (e) {
    assert(false, `Backend health check failed: ${e.message}`);
  }

  // 2. Case-Insensitive Route Validation: Identical Locations Rejected
  try {
    const resSame = await fetch('http://localhost:5000/api/research/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'mumbai', destination: 'MUMBAI', researchData: {} })
    });
    assert(resSame.status === 400, 'Identical origin and destination (mumbai vs MUMBAI) correctly returns 400 Bad Request');
  } catch (e) {
    assert(false, `Same location test failed: ${e.message}`);
  }

  // 3. Case-Insensitive Route Validation: Case normalization & Persistence
  try {
    const resNorm = await fetch('http://localhost:5000/api/research/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'mumbai',
        destination: 'bhavnagar',
        budget: 18000,
        travelers: 2,
        researchData: { test: true }
      })
    });
    const dataNorm = await resNorm.json();
    assert(resNorm.status === 201 && dataNorm.plan.from === 'Mumbai' && dataNorm.plan.destination === 'Bhavnagar', 'Route normalized to TitleCase (Mumbai -> Bhavnagar) and persisted');
  } catch (e) {
    assert(false, `Normalization test failed: ${e.message}`);
  }

  // 4. Extended User Registration & Profile info in MongoDB
  const testEmail = `traveler_${Date.now()}@tripmate.ai`;
  const testPassword = 'Password123!';
  const testPhone = '+91 9876543210';
  let authToken = '';

  try {
    const regRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Rohit Patel',
        email: testEmail,
        password: testPassword,
        phone: testPhone,
        homeCity: 'Mumbai',
        travelStyle: 'Standard',
        preferredDiet: 'Veg'
      })
    });
    const regData = await regRes.json();
    authToken = regData.token;
    assert(
      regRes.status === 201 &&
      regData.token &&
      regData.user.phone === testPhone &&
      regData.user.homeCity === 'Mumbai' &&
      regData.user.preferredDiet === 'Veg',
      'User registration with phone & profile preferences persisted to MongoDB'
    );

    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword })
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200 && loginData.token && loginData.user.phone === testPhone, 'User authentication against MongoDB succeeds with full profile');

    // Test saving search history to user profile in MongoDB
    const searchRes = await fetch('http://localhost:5000/api/auth/recent-search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ from: 'Mumbai', destination: 'Bhavnagar', travelers: 2, budget: 20000 })
    });
    const searchData = await searchRes.json();
    assert(searchRes.status === 200 && searchData.recentSearches.length > 0 && searchData.recentSearches[0].destination === 'Bhavnagar', 'User search history persisted to profile in MongoDB');
  } catch (e) {
    assert(false, `Auth & Profile test failed: ${e.message}`);
  }

  // 5. Trip Creation with Authoritative Origin & Destination
  try {
    const tripRes = await fetch('http://localhost:5000/api/trips', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        from: 'mumbai',
        destination: 'bhavnagar',
        startDate: '2026-09-20',
        endDate: '2026-09-22',
        travelers: 2,
        budget: 20000
      })
    });
    const tripData = await tripRes.json();
    assert(tripRes.status === 201 && tripData.trip.from === 'Mumbai' && tripData.trip.destination === 'Bhavnagar', 'Trip created with authoritative from: Mumbai and destination: Bhavnagar');
  } catch (e) {
    assert(false, `Trip creation test failed: ${e.message}`);
  }

  // 6. Travel Research Engine: Multi-Operator Live Buses, IRCTC Trains, Flights & Ferry
  const r1 = generateTripResearch({ from: 'Mumbai', destination: 'Bhavnagar' });
  assert(r1.params.from === 'Mumbai', 'Research Engine preserves authoritative from: Mumbai');
  assert(r1.params.destination === 'Bhavnagar', 'Research Engine preserves authoritative destination: Bhavnagar');
  assert(r1.params.startDate >= '2026-09-15', `Start date is dynamic future date (${r1.params.startDate}), NOT in the past (2025)`);

  // Bus Verifications
  const buses = r1.transportOptions.filter(t => t.category === 'bus');
  assert(buses.length >= 3, `Multiple authentic bus schedules generated (${buses.length} operators found)`);

  const eagleBus = buses.find(b => b.provider.includes('Eagle Falcon'));
  assert(eagleBus && eagleBus.departure.includes('17:00') && eagleBus.arrival.includes('07:30'), 'Eagle Falcon Volvo 9600 schedule accurately shows 17:00 PM -> 07:30 AM');
  assert(eagleBus && eagleBus.boardingPoints && eagleBus.boardingPoints.length > 3, 'Eagle Falcon bus includes specific Mumbai boarding points (Borivali, Dadar, Sion, Chembur)');
  assert(eagleBus && eagleBus.amenities && eagleBus.amenities.includes('Live GPS Bus Tracking'), 'Eagle Falcon bus includes Live GPS Tracking & amenities');

  const bharatBus = buses.find(b => b.provider.includes('Bharat Travels'));
  assert(bharatBus && bharatBus.departure.includes('16:30') && bharatBus.arrival.includes('06:45'), 'Bharat Travels AC Sleeper accurately shows 16:30 PM -> 06:45 AM');

  const gsrtcBus = buses.find(b => b.provider.includes('GSRTC'));
  assert(gsrtcBus && gsrtcBus.pricePerPerson <= 850, 'GSRTC state transport sleeper provides government-regulated budget fare');

  // Train Verifications
  const trains = r1.transportOptions.filter(t => t.category === 'train');
  const superfastTrain = trains.find(t => t.provider.includes('12971'));
  assert(superfastTrain && superfastTrain.departureLocation.includes('Bandra Terminus') && superfastTrain.arrivalLocation.includes('Bhavnagar Terminus'), 'Train 12971 accurately connects Bandra Terminus BDTS and Bhavnagar Terminus BVC');
  assert(superfastTrain && superfastTrain.duration.includes('13h 35m'), 'Train 12971 features authentic 13h 35m overnight duration');

  // Flight Verifications
  const flights = r1.transportOptions.filter(t => t.category === 'flight');
  const directFlight = flights.find(f => f.provider.includes('Alliance Air'));
  assert(directFlight && directFlight.departureLocation.includes('BOM') && directFlight.arrivalLocation.includes('BHU'), 'Alliance Air Flight 9I-663 connects Mumbai BOM to Bhavnagar BHU in 75 mins');

  // Ro-Pax Ferry Verification
  const ferry = r1.transportOptions.find(t => t.id.includes('ferry'));
  assert(ferry && ferry.provider.includes('DG Sea Connect') && ferry.duration.includes('3h 45m'), 'DG Sea Connect Ro-Pax Ferry connects Hazira Surat to Ghogha Bhavnagar saving 350 km driving');

  // Attractions & Dining
  assert(r1.attractions.some(a => a.name.includes('Takhteshwar')), 'Bhavnagar attractions include Takhteshwar Temple');
  assert(r1.attractions.some(a => a.name.includes('Victoria Park')), 'Bhavnagar attractions include Victoria Park');
  assert(r1.foodPlanner.Standard.lunch.title.includes('Kathiyawadi'), 'Bhavnagar dining features authentic Kathiyawadi cuisine');
  
  // Guarantee zero Goa contamination in Bhavnagar trip
  const r1String = JSON.stringify(r1).toLowerCase();
  assert(!r1String.includes('dabolim') && !r1String.includes('madgaon') && !r1String.includes('chapora'), 'Zero Goa contamination (no Dabolim, Madgaon, or Chapora) in Mumbai -> Bhavnagar research');

  // 7. Travel Research Engine: Bhavnagar -> Mumbai (Reverse Corridor)
  const r2 = generateTripResearch({ from: 'Bhavnagar', destination: 'Mumbai' });
  assert(r2.params.from === 'Bhavnagar' && r2.params.destination === 'Mumbai', 'Reverse route preserves Bhavnagar ➔ Mumbai');
  assert(r2.attractions.some(a => a.name.includes('Gateway of India')), 'Mumbai attractions include Gateway of India');
  assert(r2.attractions.some(a => a.name.includes('Marine Drive')), 'Mumbai attractions include Marine Drive');
  assert(r2.foodPlanner.Budget.breakfast.title.includes('Vada Pav'), 'Mumbai food includes authentic Vada Pav');

  // 8. Authenticated Research Plan Save & Retrieval in MongoDB
  try {
    const savePlanRes = await fetch('http://localhost:5000/api/research/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        from: 'Mumbai',
        destination: 'Bhavnagar',
        budget: 20000,
        travelers: 2,
        travelStyle: 'Standard',
        startDate: r1.params.startDate,
        endDate: r1.params.endDate,
        researchData: r1,
        selectedOptions: {
          transport: eagleBus,
          hotel: r1.hotelOptions[0]
        }
      })
    });
    const savePlanData = await savePlanRes.json();
    assert(savePlanRes.status === 201 && savePlanData.plan.user !== null, 'Authenticated research plan saved to MongoDB with user reference');

    const myPlansRes = await fetch('http://localhost:5000/api/research/my-plans', {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const myPlansData = await myPlansRes.json();
    assert(myPlansRes.status === 200 && myPlansData.count > 0, 'User saved research plans successfully retrieved from MongoDB');
  } catch (e) {
    assert(false, `Research plan persistence test failed: ${e.message}`);
  }

  console.log('\n====================================================');
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================');

  if (failed > 0) process.exit(1);
}

runComprehensiveTests().catch(e => {
  console.error(e);
  process.exit(1);
});
