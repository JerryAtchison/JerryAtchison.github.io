export const shortcuts = [
  ["courses", "Courses", "book"], ["grades", "Grades", "chart"],
  ["messages", "Messages", "message"], ["announcements", "Announcements", "bell"],
  ["resources", "Campus Resources", "campus"], ["map", "Map", "map"],
  ["events", "Events", "calendar"], ["settings", "Settings", "settings"],
];

export const resources = [
  ["housing", "Housing", "home"], ["laundry", "Laundry", "laundry"],
  ["dining", "Dining", "dining"], ["library", "Library", "book"],
  ["rooms", "Study Rooms", "desk"], ["recreation", "Games & Recreation", "game"],
  ["parking", "Parking Access", "car"],
];

export const settings = [
  ["accessibility", "Accessibility", "access"], ["language", "Language", "globe"],
  ["notifications", "Notifications", "bell"], ["payments", "Payment Methods", "card"],
  ["help", "Help & Support", "help"], ["about", "About CampusHub", "info"],
];

export const courses = [
  ["CC-342", "Cloud Computing", "Mon / Wed · 9:30–11:30 AM", "B202", "Prof. Lang Chen", "A"],
  ["MAT-230", "Discrete Math", "Mon / Wed · 1:00–3:00 PM", "B202", "Prof. John Doe", "B"],
  ["PHY-221", "Physics", "Tue / Thu · 9:30–11:30 AM", "B202", "Prof. Sarah Connor", "A+"],
  ["NIS-225", "Network Security", "Tue / Thu · 1:00–3:00 PM", "F303", "Prof. Daniel Jackson", "A"],
];

export const threads = [
  ["Professor Chen", "Class update: the test is moved to next Wednesday.", "9:41 AM", "inbox"],
  ["Group Project Team", "Don’t forget our meeting today at 4:00 PM.", "9:15 AM", "groups"],
  ["Dining Services", "Thursday $5.00 special: ask for the campus bowl.", "Yesterday", "inbox"],
  ["Campus News", "New library hours start in June.", "Yesterday", "inbox"],
];

export const announcements = [
  ["Campus Closed: Memorial Day", "The campus will be closed on Monday, May 26.", "May 14"],
  ["Tuition Due Reminder", "Summer tuition is due by Friday, May 30.", "May 12"],
  ["Study Rooms Scheduling", "Use CampusHub to reserve a group study room.", "May 10", "rooms"],
  ["Laundry Machines Availability", "Check washer and dryer availability before heading downstairs.", "May 8", "laundry"],
];

export const events = [
  ["evt-career", "Career Fair", "May 16", "Career", "Meet with employers and explore career opportunities."],
  ["evt-bball", "Basketball Game", "May 16", "Sports & Rec", "Cheer on the team at the campus gym."],
  ["evt-pool", "Pool Competition", "May 20", "Sports & Rec", "Test your pool skills at the Student Center."],
  ["evt-improv", "Improv Workshop", "May 23", "Workshops", "Practice quick thinking and public speaking through theater games."],
];

// Keep the previous demo's slot IDs so existing saved reservations carry over.
export const rooms = [
  ["A", 4, [["ra-0900", "9:00 AM"], ["ra-1100", "11:00 AM", true], ["ra-1400", "2:00 PM"], ["ra-1600", "4:00 PM"]]],
  ["B", 6, [["rb-1000", "10:00 AM"], ["rb-1300", "1:00 PM"], ["rb-1500", "3:00 PM", true], ["rb-1700", "5:00 PM"]]],
  ["C", 8, [["rc-0930", "9:30 AM"], ["rc-1200", "Noon"], ["rc-1430", "2:30 PM"], ["rc-1630", "4:30 PM", true]]],
  ["D", 10, [["rd-1030", "10:30 AM", true], ["rd-1330", "1:30 PM"], ["rd-1530", "3:30 PM"], ["rd-1800", "6:00 PM"]]],
  ["E", 10, [["re-0900", "9:00 AM"], ["re-1130", "11:30 AM"], ["re-1400", "2:00 PM", true], ["re-1630", "4:30 PM"]]],
];

export const locations = [
  ["library", "Library", "Open 8 AM to 10 PM · North walk"],
  ["dining", "Dining Hall", "Open 7 AM to 9 PM · Main quad"],
  ["building", "Building H", "Classrooms and advising · East walk"],
  ["recreation", "Student Center", "Recreation and events · South quad"],
];

export const languages = {
  en: ["English", "Home", "Messages", "Resources", "Settings"],
  es: ["Español (Spanish)", "Inicio", "Mensajes", "Recursos", "Ajustes"],
  fr: ["Français (French)", "Accueil", "Messages", "Ressources", "Réglages"],
  ko: ["한국어 (Korean)", "홈", "메시지", "리소스", "설정"],
  zh: ["中文 (Chinese)", "首页", "消息", "资源", "设置"],
  ar: ["العربية (Arabic)", "الرئيسية", "الرسائل", "الموارد", "الإعدادات"],
};

export const libraryBooks = [
  ["Computer Networking: A Top-Down Approach", "Available · Floor 2"],
  ["Designing Data-Intensive Applications", "Available · Floor 2"],
  ["The Design of Everyday Things", "Checked out · Digital copy available"],
];

export const faq = [
  ["How do I book a study room?", "Open Resources, choose Study Rooms, then pick an available time and confirm."],
  ["Where can I see laundry availability?", "Open Resources, then Laundry. The available machines are listed for Maple Hall."],
  ["Can I use a real card or make a payment?", "No. CampusHub uses sample balances and sample cards. This demo cannot take payments."],
];

export const icons = {
  home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-6h6v6"/>',
  message: '<path d="M4 5h16v12H9l-5 4zM8 9h8m-8 4h6"/>',
  campus: '<path d="m3 9 9-6 9 6zM4 20h16M6 9v8m6-8v8m6-8v8"/>',
  settings: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="17" r="2" fill="currentColor"/>',
  book: '<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1zm0 0v15"/>',
  chart: '<path d="M4 4v16h16M8 15v2m4-6v6m4-10v10"/>',
  bell: '<path d="M6 10a6 6 0 0 1 12 0l2 6H4zM9 20h6"/>',
  map: '<path d="M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 1 1 14 0z"/><circle cx="12" cy="9" r="2"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4m8-4v4"/>',
  laundry: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M7 6h2m2 0h6"/>',
  dining: '<path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18m10-18c-2 2-3 5-3 9h4m0-9v18"/>',
  desk: '<path d="M3 9h18v4H3zm2 4v8m14-8v8M7 5h10"/>',
  car: '<path d="m4 10 2-5h12l2 5m-16 0h16v7H4zm2 7v3m12-3v3m-11-6h2m6 0h2"/>',
  game: '<path d="M7 7h10c3 0 5 5 4 9-1 2-4 0-5-2H8c-1 2-4 4-5 2-1-4 1-9 4-9zm1 3v4m-2-2h4m6-1h1m1 2h1"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3l-1 2m0 3h.01"/>',
  access: '<circle cx="12" cy="4" r="1.5"/><path d="m4 8 8 2 8-2m-8 2v5m0 0-4 6m4-6 4 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-14 5h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
};
