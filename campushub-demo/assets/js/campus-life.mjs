export const discussions = [
  {
    id: "study", title: "What helps you stay on top of finals?", topic: "Student Life", author: "Jordan · Sample student",
    body: "I’m trying shorter study sessions and planning breaks ahead of time. What’s working for you?",
    likes: 8, replies: [["Taylor", "I book a room with classmates and we teach each other one topic."]],
  },
  {
    id: "internships", title: "First internship: what should I bring to the Career Fair?", topic: "Careers", author: "Alex · Sample student",
    body: "I’m putting together a small portfolio before the fair. Is a one-page résumé and two class projects a good start?",
    likes: 12, replies: [["Sam", "Yes. Practice a short explanation of what you did on each project."]],
  },
  {
    id: "degrees", title: "Which new program would you explore?", topic: "Academics", author: "Riley · Sample student",
    body: "Cloud and AI seem interesting, but I’m also curious about cybersecurity. What kind of class project would help you decide?",
    likes: 6, replies: [["Casey", "A networking lab helped me figure out what I actually liked doing."]],
  },
];

export const degrees = [
  {
    id: "cloud", title: "Cloud & Network Engineering", badge: "B.S. · Sample program",
    description: "Design campus and cloud networks, connect them securely, and test that they work.",
    topics: ["Routing and switching", "Cloud infrastructure", "Network automation"],
    project: "Connect a small campus lab to a cloud network and document your connectivity tests.",
  },
  {
    id: "cyber", title: "Cybersecurity & Digital Forensics", badge: "B.S. · Sample program",
    description: "Learn how teams monitor systems, investigate incidents, and document evidence.",
    topics: ["Security operations", "Incident response", "Digital evidence"],
    project: "Review sample logs and build an incident timeline from a simulated campus alert.",
  },
  {
    id: "applied-ai", title: "Applied AI & Data Systems", badge: "B.S. · Sample program",
    description: "Build useful data tools and learn how to evaluate AI-assisted workflows.",
    topics: ["Data engineering", "Applied machine learning", "Responsible evaluation"],
    project: "Build and test a classroom resource recommender against a small sample dataset.",
  },
];

export const careerTopics = {
  resume: ["Résumé & Portfolio Review", "Bring a one-page résumé, one job description, and two projects you can explain. A career coach can help you connect them."],
  interview: ["Interview Practice", "Prepare a short introduction and practice explaining a problem you solved, what you did, and how you checked the result."],
  internships: ["Internships & Student Jobs", "Sample opportunities: IT help desk intern, library digital services assistant, and campus events assistant. No real openings or applications are listed here."],
};

export const hrTopics = {
  onboarding: ["Student Employee Onboarding", "Sample checklist: meet your supervisor, review your work schedule, and complete campus orientation. Do not upload documents or personal information here."],
  payroll: ["Payroll & Time Sheets", "Sample process: log hours, review them, and submit your time sheet to a supervisor. No real hours or payment information are collected."],
  benefits: ["Benefits & Leave", "Explore how a campus HR office might explain eligibility and time-off policies. This is sample information, not an actual benefits or leave policy."],
  contact: ["Contact Campus HR", "This demo won’t send email or make a call. At a real institution, use the HR contact listed in its official directory."],
};

export const activities = [
  { id: "welcome", title: "Check in for the first time", detail: "Claim a one-time welcome bonus.", points: 10, to: "points" },
  { id: "like", title: "Like a discussion", detail: "Give any Campus Community post a like.", points: 5, to: "community" },
  { id: "reply", title: "Join the conversation", detail: "Post a reply to any discussion.", points: 15, to: "community" },
  { id: "degree", title: "Explore a degree", detail: "Open a program in Degree Explorer and mark it as explored.", points: 20, to: "degrees" },
  { id: "event", title: "RSVP to a campus event", detail: "Save a sample RSVP for any event.", points: 10, to: "events" },
  { id: "room", title: "Book a study room", detail: "Confirm your first sample room reservation.", points: 15, to: "rooms" },
  { id: "career", title: "Review a career checklist", detail: "Read the résumé and portfolio checklist and mark it reviewed.", points: 15, to: "career/resume" },
  { id: "map", title: "Discover a campus location", detail: "Open a campus map location and mark it explored.", points: 10, to: "map" },
  { id: "library", title: "Find a library book", detail: "Open a book in the library catalog.", points: 10, to: "library/search" },
];

export const catalog = [
  { id: "coffee", title: "Campus Café Drink", cost: 50, image: "reward-coffee.webp",
    alt: "Takeaway cup with a green sleeve", description: "A sample voucher for a drink at the student café." },
  { id: "notebook", title: "Campus Notebook", cost: 125, image: "reward-notebook.webp",
    alt: "Green spiral notebook with a pencil", description: "A compact notebook for lecture notes or study plans." },
  { id: "tote", title: "Canvas Book Tote", cost: 250, image: "reward-tote.webp",
    alt: "Natural canvas tote with green handles", description: "A roomy campus tote for books and everyday gear." },
];

const oldPrices = { coffee: 20, notebook: 35, tote: 55 };
const monday = Date.UTC(2026, 11, 14);
const weekMs = 7 * 86400000;
export const weeklyBonus = 15;
export const pickAwards = [15, 5, 0];
export const weekRule = "The weekly activity and Campus Pick both reset Monday at 00:00 UTC.";
const rotations = [
  { id: "room", title: "Book a study room", to: "rooms" },
  { id: "event", title: "RSVP to a campus event", to: "events" },
  { id: "reply", title: "Post a discussion reply", to: "community" },
];

export function campusWeek(now = Date.now()) {
  const index = Math.floor((now - monday) / weekMs);
  return { ...rotations[(index % rotations.length + rotations.length) % rotations.length], key: String(index) };
}

export function shufflePick() {
  const deck = [...pickAwards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function readProgress(value) {
  const known = (list, ids) => Array.isArray(list) ? [...new Set(list.filter((id) => ids.includes(id)))] : [];
  const threadIds = discussions.map(({ id }) => id);
  const dateKeys = Array.isArray(value?.days) ? [...new Set(value.days.filter((day) => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)))] : [];
  const claimed = known(value?.claimed, activities.map(({ id }) => id));
  // Keep the balance users already earned, but the old daily check-in can no
  // longer earn additional points or be reclaimed as a new welcome bonus.
  if (dateKeys.length && !claimed.includes("welcome")) claimed.push("welcome");
  const replies = {};
  for (const id of threadIds) {
    if (Array.isArray(value?.replies?.[id])) {
      replies[id] = value.replies[id].filter((reply) => typeof reply === "string")
        .map((reply) => reply.trim().slice(0, 300)).filter(Boolean).slice(-20);
    }
  }
  const redeemed = known(value?.redeemed, catalog.map(({ id }) => id));
  const redemptionCosts = Object.fromEntries(redeemed.map((id) => {
    const { cost } = catalog.find((reward) => reward.id === id);
    return [id, value?.redemptionCosts?.[id] === cost ? cost : oldPrices[id]];
  }));
  const weeks = {};
  for (const [key, record] of Object.entries(value?.weeks || {})) {
    const deck = record?.deck;
    if (!/^-?\d+$/.test(key) || !Array.isArray(deck) || deck.length !== 3 ||
      !pickAwards.every((award) => deck.includes(award))) continue;
    weeks[key] = { deck, pick: [0, 1, 2].includes(record.pick) ? record.pick : null };
  }
  return {
    days: dateKeys,
    likes: known(value?.likes, threadIds),
    replies,
    explored: known(value?.explored, degrees.map(({ id }) => id)),
    completed: known(value?.completed, ["event", "room", "career", "map", "library"]),
    claimed,
    redeemed, redemptionCosts, weeks,
  };
}

export function earnedPoints(progress) {
  return Math.max(0, progress.days.length - 1) * 10 +
    activities.filter(({ id }) => progress.claimed.includes(id)).reduce((sum, activity) => sum + activity.points, 0) +
    Object.values(progress.weeks).reduce((sum, { deck, pick }) => sum + weeklyBonus + (deck[pick] ?? 0), 0);
}

export function points(progress) {
  return Math.max(0, earnedPoints(progress) -
    progress.redeemed.reduce((sum, id) => sum + progress.redemptionCosts[id], 0));
}

export function taskComplete(progress, id) {
  if (id === "welcome") return true;
  if (id === "like") return progress.likes.length > 0;
  if (id === "reply") return Object.values(progress.replies).some((list) => list.length > 0);
  if (id === "degree") return progress.explored.length > 0;
  return progress.completed.includes(id);
}
