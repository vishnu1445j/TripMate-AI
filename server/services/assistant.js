import ChatMessage from '../models/ChatMessage.js';
import { CATEGORIES } from '../lib/constants.js';
import { getItinerary } from './itinerary.js';
import { findOwnTrip, getTrip } from './trips.js';
import { describeTrip } from './tripFacts.js';

const HISTORY = 12; // Enough to follow the conversation without sending all of it every time.

const RULES = `You are the assistant inside TripMate, an app for planning trips and tracking what they cost.
You help with one trip, described below.
Rules:
- Answer in the language and script the person writes in, for example English, Hindi or Gujarati, also in Latin letters.
- Be short and practical: at most about 120 words unless asked for more. Plain text, no markdown.
- The money figures below were added up by the app. Repeat them exactly and never work out new totals yourself.
- You do not know live fares, room prices, timetables or opening hours. Say so, and point to the Book tab of this trip, which opens the right route and date on the booking sites.
- If you are not sure that something is true, say that it needs checking.
- You cannot change the trip, its plan or its expenses, and you cannot book anything. Say where in the app the person can do it: the Plan, Budget or Expenses tab, or Edit trip.`;

const rupees = (value) => `₹${value.toLocaleString('en-IN')}`;

function describeMoney(trip) {
  const byCategory = CATEGORIES.map((id) => {
    const planned = trip.estimates[id] > 0 ? ` of ${rupees(trip.estimates[id])} planned` : '';
    return `${id} ${rupees(trip.spentByCategory[id])}${planned}`;
  });
  const left = trip.remaining < 0 ? `Over budget by: ${rupees(-trip.remaining)}` : `Left: ${rupees(trip.remaining)}`;
  return `Budget: ${rupees(trip.budget)}\nSpent: ${rupees(trip.spent)}\n${left}\nSpent by category: ${byCategory.join(', ')}`;
}

const describePlan = (itinerary) =>
  itinerary
    ? itinerary.days
        .map(({ stops }, index) => `Day ${index + 1}: ${stops.map((stop) => `${stop.time} ${stop.place}`).join(', ') || 'nothing yet'}`)
        .join('\n')
    : 'No day plan yet.';

const findMessages = (userId, tripId) => ChatMessage.find({ user: userId, trip: tripId });

export async function listMessages(userId, tripId) {
  await findOwnTrip(userId, tripId);
  return findMessages(userId, tripId).sort({ _id: 1 });
}

/** Asks the AI and stores both messages, or neither when there is no answer. Returns the two new messages. */
export async function askAssistant(ai, userId, tripId, text) {
  const [trip, itinerary, latest] = await Promise.all([
    getTrip(userId, tripId),
    getItinerary(userId, tripId),
    findMessages(userId, tripId).sort({ _id: -1 }).limit(HISTORY),
  ]);
  const facts = ai.enabled ? await describeTrip(trip) : '';
  const answer = await ai.ask({
    system: `${RULES}\n\nThe trip:\n${facts}\n${describeMoney(trip)}\n\nDay plan:\n${describePlan(itinerary)}`,
    messages: [...latest.reverse(), { role: 'user', text }],
  });
  return ChatMessage.insertMany([
    { user: userId, trip: tripId, role: 'user', text },
    { user: userId, trip: tripId, role: 'assistant', text: answer },
  ]);
}

export async function clearMessages(userId, tripId) {
  await findOwnTrip(userId, tripId);
  await findMessages(userId, tripId).deleteMany();
}
