export const mapStarts = {
  "student-center": { label: "Student Center", entry: [82, 191], approach: "Head north from the Student Center to the quad", minutes: 1 },
  "building-h": { label: "Building H", entry: [180, 106], approach: "Head south from Building H to the quad", minutes: 2 },
  "main-quad": { label: "Main Quad", entry: [180, 146], approach: "Start at the Main Quad", minutes: 0 },
};

export const mapDestinations = {
  library: { label: "Library", entry: [82, 101], direction: "northwest to the Library", minutes: 2, to: "rooms", action: "Book a study room" },
  laundry: { label: "Laundry", entry: [278, 101], direction: "northeast to Maple Hall Laundry", minutes: 3, to: "laundry", action: "Check laundry status" },
  dining: { label: "Dining Hall", entry: [278, 191], direction: "southeast to the Dining Hall", minutes: 2, to: "dining/menu", action: "See today’s menu" },
};

export function walkingRoute(start, destination) {
  const { label, entry, approach, minutes } = mapStarts[start];
  const finish = mapDestinations[destination];
  const [x, y] = entry;
  const [endX, endY] = finish.entry;
  return {
    path: `M${x} ${y} V146 H${endX} V${endY}`,
    marker: `translate(${x} ${y})`,
    overview: `${label} to ${finish.label} · about ${minutes + finish.minutes} min walk`,
    directions: `${approach}, then follow the path ${finish.direction}.`,
  };
}

export function mapIllustration({ path, marker }) {
  return `<svg class="campus-illustration" viewBox="0 0 360 254" aria-hidden="true" focusable="false">
    <rect width="360" height="254" fill="#e1f0df"/>
    <path d="M2 32 Q53 4 120 18 M234 20 Q301 0 358 32 M0 223 Q30 245 62 254
             M302 254 Q335 240 360 217" fill="none" stroke="#cbe2c8" stroke-width="14"/>
    <rect x="139" y="115" width="82" height="63" rx="19" fill="#c7e4c9" stroke="#b3d5b9"/>
    <path d="M82 101V191 M180 106V146 M278 101V191 M82 146H278"
      fill="none" stroke="#b3ccb8" stroke-width="16" stroke-linecap="round"/>
    <path d="M82 101V191 M180 106V146 M278 101V191 M82 146H278"
      fill="none" stroke="#fbf8e9" stroke-width="11" stroke-linecap="round"/>
    <g fill="#88b798" stroke="#539576" stroke-width="1.5">
      <circle cx="27" cy="111" r="9"/><circle cx="44" cy="132" r="6"/><circle cx="33" cy="177" r="11"/>
      <circle cx="120" cy="115" r="8"/><circle cx="116" cy="177" r="7"/><circle cx="240" cy="169" r="9"/>
      <circle cx="239" cy="115" r="7"/><circle cx="326" cy="121" r="10"/><circle cx="315" cy="150" r="6"/>
      <circle cx="330" cy="179" r="9"/><circle cx="207" cy="195" r="7"/><circle cx="144" cy="198" r="10"/>
    </g>
    <g stroke-width="2">
      <path d="M45 95V65L82 44L119 65V95Z" fill="#cfe2fa" stroke="#7899b8"/>
      <path d="M243 95V58H312V95Z M255 58V48H300V58" fill="#f3deb3" stroke="#b59a66"/>
      <path d="M153 98V70L180 55L207 70V98Z" fill="#ddd7ee" stroke="#9e90b5"/>
      <path d="M43 198H121V225H43Z" fill="#e8d8ba" stroke="#ac9874"/>
      <path d="M240 198H315V230H240Z" fill="#f5d6c3" stroke="#bd8f7a"/>
    </g>
    <g fill="#2f6255" font-size="10" font-weight="700" text-anchor="middle">
      <text x="180" y="87">Building H</text>
      <text x="180" y="169">MAIN QUAD</text>
      <text x="82" y="218">Student Center</text>
    </g>
    <path class="campus-walk" d="${path}" fill="none" stroke="#174c64" stroke-width="4"
      stroke-linecap="round" stroke-dasharray="1 7"/>
    <g class="campus-origin" transform="${marker}">
      <circle r="12" fill="#1e62c0" opacity=".22"/>
      <circle r="7" fill="#1e62c0" stroke="#fff" stroke-width="2.5"/>
    </g>
  </svg>`;
}
