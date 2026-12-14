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

export const rewards = [
  { id: "like", title: "Like a discussion", detail: "Give any Owl Nest post a like.", points: 5, to: "owl-nest" },
  { id: "reply", title: "Join the conversation", detail: "Post a reply to any discussion.", points: 15, to: "owl-nest" },
  { id: "degree", title: "Explore a degree", detail: "Open a program in Degree Explorer and mark it as explored.", points: 20, to: "degrees" },
];

export const DAILY_POINTS = 10;

export function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, i) => String(part).padStart(i ? 2 : 4, "0")).join("-");
}

export function readProgress(value) {
  const known = (list, ids) => Array.isArray(list) ? [...new Set(list.filter((id) => ids.includes(id)))] : [];
  const threadIds = discussions.map(({ id }) => id);
  const dateKeys = Array.isArray(value?.days) ? [...new Set(value.days.filter((day) => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)))] : [];
  const replies = {};
  for (const id of threadIds) {
    if (Array.isArray(value?.replies?.[id])) {
      replies[id] = value.replies[id].filter((reply) => typeof reply === "string")
        .map((reply) => reply.trim().slice(0, 300)).filter(Boolean).slice(-20);
    }
  }
  return {
    days: dateKeys,
    likes: known(value?.likes, threadIds),
    replies,
    explored: known(value?.explored, degrees.map(({ id }) => id)),
    claimed: known(value?.claimed, rewards.map(({ id }) => id)),
  };
}

export function points(progress) {
  return progress.days.length * DAILY_POINTS +
    rewards.filter(({ id }) => progress.claimed.includes(id)).reduce((sum, reward) => sum + reward.points, 0);
}

export function taskComplete(progress, id) {
  if (id === "like") return progress.likes.length > 0;
  if (id === "reply") return Object.values(progress.replies).some((list) => list.length > 0);
  if (id === "degree") return progress.explored.length > 0;
  return false;
}
