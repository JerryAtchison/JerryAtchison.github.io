(() => {
  "use strict";

  const STORAGE_KEY = "campushub_recruiter_demo_v3";
  const VALID_VIEWS = ["dashboard", "courses", "events", "rooms"];

  // Wireframe-aligned Spring 2026 Courses
  const COURSES = [
    {
      code: "CC-342",
      title: "Cloud Computing",
      instructor: "Prof. Lang Chen",
      days: "Mon/Wed",
      schedule: "Monday, Wednesday • 9:30 AM – 11:30 AM",
      location: "Room B202"
    },
    {
      code: "MAT-230",
      title: "Discrete Math",
      instructor: "Prof. John Doe",
      days: "Mon/Wed",
      schedule: "Monday, Wednesday • 1:00 PM – 3:00 PM",
      location: "Room B202"
    },
    {
      code: "PHY-221",
      title: "Physics",
      instructor: "Prof. Sarah Connor",
      days: "Tue/Thu",
      schedule: "Tuesday, Thursday • 9:30 AM – 11:30 AM",
      location: "Room B202"
    },
    {
      code: "NIS-225",
      title: "Network Security",
      instructor: "Prof. Daniel Jackson",
      days: "Tue/Thu",
      schedule: "Tuesday, Thursday • 1:00 PM – 3:00 PM",
      location: "Room F303"
    }
  ];

  // Wireframe-aligned Campus Events
  const EVENTS = [
    {
      id: "evt-career",
      title: "Career Fair",
      category: "Career",
      date: "May 16",
      description: "Meet with top employers and explore career opportunities."
    },
    {
      id: "evt-bball",
      title: "Basketball Game",
      category: "Sports & Rec",
      date: "May 16",
      description: "Come and watch the game with fellow students."
    },
    {
      id: "evt-pool",
      title: "Pool Competition",
      category: "Sports & Rec",
      date: "May 20",
      description: "Test your pool table skills at the Student Center."
    },
    {
      id: "evt-improv",
      title: "Improv Workshop",
      category: "Workshops",
      date: "May 23",
      description: "Practice quick-thinking, acting, and public speaking through theater games."
    }
  ];

  // Wireframe-aligned Study Rooms (Rooms A - E)
  const ROOMS = [
    {
      id: "room-a",
      name: "Room A",
      capacity: 4,
      amenities: ["Whiteboard", "4K Display"],
      slots: [
        { id: "ra-0900", time: "09:00 AM – 10:30 AM", presetTaken: false },
        { id: "ra-1100", time: "11:00 AM – 12:30 PM", presetTaken: true },
        { id: "ra-1400", time: "02:00 PM – 03:30 PM", presetTaken: false },
        { id: "ra-1600", time: "04:00 PM – 05:30 PM", presetTaken: false }
      ]
    },
    {
      id: "room-b",
      name: "Room B",
      capacity: 6,
      amenities: ["Whiteboard", "Power Strip"],
      slots: [
        { id: "rb-1000", time: "10:00 AM – 11:30 AM", presetTaken: false },
        { id: "rb-1300", time: "01:00 PM – 02:30 PM", presetTaken: false },
        { id: "rb-1500", time: "03:00 PM – 04:30 PM", presetTaken: true },
        { id: "rb-1700", time: "05:00 PM – 06:30 PM", presetTaken: false }
      ]
    },
    {
      id: "room-c",
      name: "Room C",
      capacity: 8,
      amenities: ["Dual Monitors", "HDMI / USB-C"],
      slots: [
        { id: "rc-0930", time: "09:30 AM – 11:00 AM", presetTaken: false },
        { id: "rc-1200", time: "12:00 PM – 01:30 PM", presetTaken: false },
        { id: "rc-1430", time: "02:30 PM – 04:00 PM", presetTaken: false },
        { id: "rc-1630", time: "04:30 PM – 06:00 PM", presetTaken: true }
      ]
    },
    {
      id: "room-d",
      name: "Room D",
      capacity: 10,
      amenities: ["Smart Board", "Conference Mic"],
      slots: [
        { id: "rd-1030", time: "10:30 AM – 12:00 PM", presetTaken: true },
        { id: "rd-1330", time: "01:30 PM – 03:00 PM", presetTaken: false },
        { id: "rd-1530", time: "03:30 PM – 05:00 PM", presetTaken: false },
        { id: "rd-1800", time: "06:00 PM – 07:30 PM", presetTaken: false }
      ]
    },
    {
      id: "room-e",
      name: "Room E",
      capacity: 10,
      amenities: ["Moveable Desks", "Glass Wall"],
      slots: [
        { id: "re-0900", time: "09:00 AM – 10:30 AM", presetTaken: false },
        { id: "re-1130", time: "11:30 AM – 01:00 PM", presetTaken: false },
        { id: "re-1400", time: "02:00 PM – 03:30 PM", presetTaken: true },
        { id: "re-1630", time: "04:30 PM – 06:00 PM", presetTaken: false }
      ]
    }
  ];

  function defaultState() {
    return {
      activeView: "dashboard",
      roomSubtab: "reserve",
      bookings: [
        {
          roomId: "room-a",
          roomName: "Room A (Seats 4)",
          slotId: "ra-1400",
          time: "02:00 PM – 03:30 PM",
          purpose: "CC-342 Cloud Computing Study Group (Seeded Demo)",
          createdAt: new Date().toISOString()
        }
      ],
      rsvps: ["evt-career"]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        activeView: VALID_VIEWS.includes(parsed.activeView) ? parsed.activeView : "dashboard",
        roomSubtab: parsed.roomSubtab === "mine" ? "mine" : "reserve",
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
        rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : []
      };
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      showToast("Browser storage unavailable; changes kept in memory.");
    }
  }

  let state = loadState();
  let pendingSlot = null;
  let lastFocusedEl = null;
  let toastTimer = null;
  let resetConfirmTimer = null;

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function setView(viewName, updateHash = true) {
    const target = VALID_VIEWS.includes(viewName) ? viewName : "dashboard";
    state.activeView = target;
    saveState();

    if (updateHash && window.location.hash !== `#${target}`) {
      window.location.hash = target;
    }

    document.querySelectorAll(".view-section").forEach((sec) => {
      const isMatch = sec.id === `view-${target}`;
      sec.hidden = !isMatch;
      sec.classList.toggle("active", isMatch);
    });

    document.querySelectorAll(".nav-tab, .mobile-tab").forEach((btn) => {
      const isMatch = btn.dataset.view === target;
      btn.classList.toggle("active", isMatch);
      if (btn.classList.contains("nav-tab")) {
        if (isMatch) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      }
    });
  }

  function setRoomSubtab(subtab) {
    state.roomSubtab = subtab === "mine" ? "mine" : "reserve";
    saveState();
    document.getElementById("rooms-panel-reserve").hidden = state.roomSubtab !== "reserve";
    document.getElementById("rooms-panel-mine").hidden = state.roomSubtab !== "mine";
    document.querySelectorAll("[data-room-subtab]").forEach((btn) => {
      const active = btn.dataset.roomSubtab === state.roomSubtab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  function renderDashboard() {
    document.getElementById("qa-bookings").textContent = String(state.bookings.length);
    document.getElementById("qa-rsvps").textContent = String(state.rsvps.length);

    const scheduleEl = document.getElementById("dashboard-schedule");
    scheduleEl.innerHTML = COURSES.map(
      (c) => `
      <li>
        <strong>${c.code}: ${c.title}</strong>
        <div class="booking-item-meta">${c.schedule} • ${c.location} • ${c.instructor}</div>
      </li>`
    ).join("");

    renderBookingList(document.getElementById("dashboard-bookings-list"));
  }

  function renderBookingList(container) {
    if (state.bookings.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <img src="./assets/img/mascot-owl.svg" alt="" aria-hidden="true" />
          <div>No simulated study room reservations yet. Open <strong>Study Rooms</strong> to reserve an open slot.</div>
        </div>`;
      return;
    }

    container.innerHTML = state.bookings
      .map(
        (b) => `
      <div class="booking-item">
        <div>
          <div class="booking-item-title">${escapeHtml(b.roomName)} — ${escapeHtml(b.time)}</div>
          <div class="booking-item-meta">Purpose: ${escapeHtml(b.purpose)} • <em>Simulated (local only)</em></div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" data-cancel-slot="${escapeHtml(b.slotId)}">Cancel Reservation</button>
      </div>`
      )
      .join("");
  }

  function renderCourses() {
    const filter = document.getElementById("course-filter").value;
    const list = filter === "all" ? COURSES : COURSES.filter((c) => c.days === filter);
    const grid = document.getElementById("courses-grid");

    grid.innerHTML = list
      .map(
        (c) => `
      <article class="card">
        <div class="card-header">
          <h3>${c.title}</h3>
          <span class="pill pill-info">${c.code}</span>
        </div>
        <p class="muted">${c.instructor}</p>
        <div class="room-meta">
          <span class="pill pill-neutral">${c.location}</span>
          <span class="pill pill-neutral">${c.schedule}</span>
        </div>
      </article>`
      )
      .join("");
  }

  function renderEvents() {
    const category = document.getElementById("event-category-filter").value;
    const list = category === "all" ? EVENTS : EVENTS.filter((e) => e.category === category);
    const grid = document.getElementById("events-grid");

    grid.innerHTML = list
      .map((ev) => {
        const isGoing = state.rsvps.includes(ev.id);
        return `
        <article class="card">
          <div class="card-header">
            <h3>${ev.title}</h3>
            <span class="pill ${isGoing ? "pill-success" : "pill-neutral"}">${ev.date}</span>
          </div>
          <p class="muted">${ev.category}</p>
          <p style="margin: 0.65rem 0 0.9rem; font-size: 0.92rem;">${ev.description}</p>
          <button type="button" class="btn ${isGoing ? "btn-booked" : "btn-primary"} btn-sm" data-rsvp-id="${ev.id}">
            ${isGoing ? "👍 Interested / RSVP Saved" : "👍 RSVP (Simulated)"}
          </button>
        </article>`;
      })
      .join("");
  }

  function renderRooms() {
    document.getElementById("rooms-booking-count").textContent = String(state.bookings.length);
    renderBookingList(document.getElementById("rooms-bookings-list"));

    const bookedIds = new Set(state.bookings.map((b) => b.slotId));
    const grid = document.getElementById("rooms-grid");

    grid.innerHTML = ROOMS.map((room) => {
      const slotsHtml = room.slots
        .map((slot) => {
          if (bookedIds.has(slot.id)) {
            return `
            <button type="button" class="slot-btn booked-mine" data-cancel-slot="${slot.id}">
              <span>${slot.time}</span>
              <span class="slot-status">Your Simulated Reservation (Click to Cancel)</span>
            </button>`;
          }
          if (slot.presetTaken) {
            return `
            <button type="button" class="slot-btn unavailable" disabled>
              <span>${slot.time}</span>
              <span class="slot-status">Reserved (Sample Data)</span>
            </button>`;
          }
          return `
          <button type="button" class="slot-btn open" data-book-room="${room.id}" data-book-slot="${slot.id}">
            <span>${slot.time}</span>
            <span class="slot-status">Available • Click to Reserve</span>
          </button>`;
        })
        .join("");

      return `
      <article class="card">
        <div class="card-header">
          <h3>${room.name}</h3>
          <span class="pill pill-neutral">Seats ${room.capacity}</span>
        </div>
        <div class="room-meta">
          ${room.amenities.map((a) => `<span class="pill pill-neutral">${a}</span>`).join("")}
        </div>
        <span class="slots-label">Today's Time Slots</span>
        <div class="slots-grid">${slotsHtml}</div>
      </article>`;
    }).join("");
  }

  function openBookingModal(roomId, slotId, triggerEl) {
    const room = ROOMS.find((r) => r.id === roomId);
    const slot = room ? room.slots.find((s) => s.id === slotId) : null;
    if (!room || !slot) return;

    lastFocusedEl = triggerEl || document.activeElement;
    pendingSlot = {
      roomId: room.id,
      roomName: `${room.name} (Seats ${room.capacity})`,
      slotId: slot.id,
      time: slot.time
    };

    document.getElementById("modal-slot-summary").innerHTML = `
      <strong>${escapeHtml(pendingSlot.roomName)}</strong><br />
      <span>${escapeHtml(slot.time)}</span>
    `;
    const purposeInput = document.getElementById("booking-purpose");
    purposeInput.value = "Group Study Session";
    document.getElementById("booking-modal").hidden = false;
    purposeInput.focus();
  }

  function closeBookingModal() {
    pendingSlot = null;
    document.getElementById("booking-modal").hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function" && document.contains(lastFocusedEl)) {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  function handleModalFocusTrap(e) {
    const modal = document.getElementById("booking-modal");
    if (modal.hidden || e.key !== "Tab") return;
    const focusables = modal.querySelectorAll("button, input, [tabindex]:not([tabindex='-1'])");
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function cancelBooking(slotId) {
    const before = state.bookings.length;
    state.bookings = state.bookings.filter((b) => b.slotId !== slotId);
    if (state.bookings.length !== before) {
      saveState();
      renderAll();
      showToast("Simulated reservation canceled and slot released.");
    }
  }

  function toggleRsvp(eventId) {
    if (state.rsvps.includes(eventId)) {
      state.rsvps = state.rsvps.filter((id) => id !== eventId);
      showToast("Simulated event RSVP removed.");
    } else {
      state.rsvps.push(eventId);
      showToast("Simulated event RSVP saved to your browser.");
    }
    saveState();
    renderAll();
  }

  function handleResetClick(btn) {
    if (btn.dataset.confirm !== "true") {
      btn.dataset.confirm = "true";
      btn.textContent = "Confirm Reset?";
      btn.classList.add("btn-confirm-warn");
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = setTimeout(() => {
        btn.dataset.confirm = "false";
        btn.textContent = "Reset Demo";
        btn.classList.remove("btn-confirm-warn");
      }, 3500);
      return;
    }

    clearTimeout(resetConfirmTimer);
    btn.dataset.confirm = "false";
    btn.textContent = "Reset Demo";
    btn.classList.remove("btn-confirm-warn");

    state = defaultState();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {
      // Ignore storage restrictions
    }
    document.getElementById("course-filter").value = "all";
    document.getElementById("event-category-filter").value = "all";
    setView("dashboard");
    setRoomSubtab("reserve");
    renderAll();
    showToast("Demo reset to initial wireframe state.");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAll() {
    renderDashboard();
    renderCourses();
    renderEvents();
    renderRooms();
  }

  document.addEventListener("click", (e) => {
    const viewBtn = e.target.closest("[data-view]");
    if (viewBtn) {
      setView(viewBtn.dataset.view);
      return;
    }

    const jumpBtn = e.target.closest("[data-jump]");
    if (jumpBtn) {
      setView(jumpBtn.dataset.jump);
      if (jumpBtn.dataset.roomTab) setRoomSubtab(jumpBtn.dataset.roomTab);
      return;
    }

    const subtabBtn = e.target.closest("[data-room-subtab]");
    if (subtabBtn) {
      setRoomSubtab(subtabBtn.dataset.roomSubtab);
      return;
    }

    const bookBtn = e.target.closest("[data-book-slot]");
    if (bookBtn) {
      openBookingModal(bookBtn.dataset.bookRoom, bookBtn.dataset.bookSlot, bookBtn);
      return;
    }

    const cancelBtn = e.target.closest("[data-cancel-slot]");
    if (cancelBtn) {
      cancelBooking(cancelBtn.dataset.cancelSlot);
      return;
    }

    const rsvpBtn = e.target.closest("[data-rsvp-id]");
    if (rsvpBtn) {
      toggleRsvp(rsvpBtn.dataset.rsvpId);
      return;
    }
  });

  document.getElementById("booking-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!pendingSlot) return;
    const purpose = document.getElementById("booking-purpose").value.trim() || "Study Session";
    const exists = state.bookings.some((b) => b.slotId === pendingSlot.slotId);
    if (!exists) {
      state.bookings.push({
        ...pendingSlot,
        purpose,
        createdAt: new Date().toISOString()
      });
      saveState();
      renderAll();
      showToast(`Simulated reservation confirmed for ${pendingSlot.roomName}.`);
    }
    closeBookingModal();
  });

  document.getElementById("close-modal-btn").addEventListener("click", closeBookingModal);
  document.getElementById("cancel-modal-btn").addEventListener("click", closeBookingModal);
  document.getElementById("booking-modal").addEventListener("click", (e) => {
    if (e.target.id === "booking-modal") closeBookingModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.getElementById("booking-modal").hidden) {
      closeBookingModal();
    } else {
      handleModalFocusTrap(e);
    }
  });

  window.addEventListener("hashchange", () => {
    const hashView = window.location.hash.replace("#", "");
    if (VALID_VIEWS.includes(hashView) && hashView !== state.activeView) {
      setView(hashView, false);
    }
  });

  document.getElementById("reset-demo-btn").addEventListener("click", (e) => handleResetClick(e.currentTarget));
  document.getElementById("course-filter").addEventListener("change", renderCourses);
  document.getElementById("event-category-filter").addEventListener("change", renderEvents);

  const initialHash = window.location.hash.replace("#", "");
  const startView = VALID_VIEWS.includes(initialHash) ? initialHash : state.activeView;
  setView(startView, true);
  setRoomSubtab(state.roomSubtab);
  renderAll();
})();
