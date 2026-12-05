const WHATSAPP = "263000000000";

// Sample rates, US$30–US$110. Change these and the matching prices in index.html.
const rooms = {
  single: { price: 30, label: "Standard single" },
  twin: { price: 55, label: "Twin room" },
  double: { price: 70, label: "Double room" },
  family: { price: 90, label: "Family room" },
  executive: { price: 110, label: "Executive room" },
};

const packages = {
  workshop: { price: 80, label: "Half-day workshop space", note: "Catering is quoted separately." },
  conference: { price: 110, label: "Full-day conference space", note: "Catering is quoted separately." },
  wedding: { price: 110, label: "Wedding garden hire", note: "This sample covers the garden hire. Catering and the hall are quoted separately." },
};

const serviceCopy = {
  stay: {
    arrival: "Arrival",
    adults: "Adults",
    room: true,
    rooms: true,
    departure: true,
    children: true,
    time: false,
  },
  workshop: {
    arrival: "Event date",
    adults: "Delegates",
    room: false,
    rooms: false,
    departure: false,
    children: false,
    time: true,
  },
  conference: {
    arrival: "Event date",
    adults: "Delegates",
    room: false,
    rooms: false,
    departure: false,
    children: false,
    time: true,
  },
  wedding: {
    arrival: "Event date",
    adults: "Guest count",
    room: false,
    rooms: false,
    departure: false,
    children: false,
    time: true,
  },
  table: {
    arrival: "Date",
    adults: "Party size",
    room: false,
    rooms: false,
    departure: false,
    children: true,
    time: true,
  },
  highway: {
    arrival: "Date",
    adults: "People",
    room: false,
    rooms: false,
    departure: false,
    children: false,
    time: true,
  },
};

const form = document.querySelector("#booking-form");
const serviceField = document.querySelector("#service");
const roomField = document.querySelector("#room");
const roomsWrap = document.querySelector("#rooms-field");
const roomWrap = document.querySelector("#room-field");
const departureWrap = document.querySelector("#departure-field");
const childrenWrap = document.querySelector("#children-field");
const timeWrap = document.querySelector("#time-field");
const arrivalInput = document.querySelector("#arrival");
const departureInput = document.querySelector("#departure");
const timeInput = document.querySelector("#event-time");
const adultsInput = document.querySelector("#adults");
const childrenInput = document.querySelector("#children");
const roomsInput = document.querySelector("#rooms");
const arrivalLabel = document.querySelector("#arrival-label");
const adultsLabel = document.querySelector("#adults-label");
const estimateBox = document.querySelector("#estimate");
const estimateTotal = document.querySelector("#estimate-total");
const estimateDetail = document.querySelector("#estimate-detail");
const errorsBox = document.querySelector("#form-errors");
const confirmation = document.querySelector("#confirmation");
const summary = document.querySelector("#confirm-summary");
const whatsappLink = document.querySelector("#whatsapp-link");
const copyButton = document.querySelector("#copy-request");
const nav = document.querySelector("#site-nav");
const navToggle = document.querySelector("#nav-toggle");

let latestMessage = "";

function isoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function nightsBetween(start, end) {
  return Math.round((parseDate(end) - parseDate(start)) / 86400000);
}

function money(amount) {
  return `US$${amount}`;
}

function selectedService() {
  return serviceField.value || "stay";
}

function showWrap(element, visible) {
  element.hidden = !visible;
}

function syncService() {
  const config = serviceCopy[selectedService()];
  arrivalLabel.textContent = config.arrival;
  adultsLabel.textContent = config.adults;
  showWrap(roomWrap, config.room);
  showWrap(roomsWrap, config.rooms);
  showWrap(departureWrap, config.departure);
  showWrap(childrenWrap, config.children);
  showWrap(timeWrap, config.time);
  updateEstimate();
}

function quote() {
  const service = selectedService();
  const arrival = arrivalInput.value;
  const adults = Number(adultsInput.value || 0);
  const children = Number(childrenInput.value || 0);

  if (service === "stay") {
    const room = rooms[roomField.value];
    const roomCount = Math.max(1, Number(roomsInput.value || 1));
    if (!arrival || !departureInput.value) {
      return {
        amount: null,
        total: "Add dates",
        detail: "Choose arrival and departure to see a sample total.",
      };
    }
    const nights = nightsBetween(arrival, departureInput.value);
    if (nights < 1) {
      return {
        amount: null,
        total: "Check dates",
        detail: "Departure needs to be after arrival.",
      };
    }
    const amount = nights * room.price * roomCount;
    const nightWord = nights === 1 ? "night" : "nights";
    const roomWord = roomCount === 1 ? "room" : "rooms";
    return {
      amount,
      total: money(amount),
      detail: `${money(room.price)} × ${nights} ${nightWord} × ${roomCount} ${roomWord}. ${room.label}, breakfast included in this sample rate.`,
    };
  }

  if (packages[service]) {
    const pack = packages[service];
    return {
      amount: pack.price,
      total: money(pack.price),
      detail: `${pack.label}. ${pack.note}`,
    };
  }

  const people = adults + (service === "table" ? children : 0);
  const label = service === "table" ? "Restaurant table" : "Highway refreshment stop";
  return {
    amount: 0,
    total: "No hire fee",
    detail: `${label} for ${people || "your"} guest${people === 1 ? "" : "s"}. Food and drinks are charged from the menu, which the desk will confirm.`,
  };
}

function updateEstimate() {
  const result = quote();
  estimateTotal.textContent = result.total;
  estimateDetail.textContent = result.detail;
}

function clearErrors() {
  errorsBox.innerHTML = "";
  form.querySelectorAll(".field").forEach((field) => {
    field.classList.remove("is-invalid");
    const message = field.querySelector(".field-error");
    if (message) message.textContent = "";
  });
}

function markInvalid(id, message) {
  const input = document.querySelector(`#${id}`);
  const field = input.closest(".field");
  field.classList.add("is-invalid");
  field.querySelector(".field-error").textContent = message;
  const item = document.createElement("li");
  item.textContent = message;
  errorsBox.appendChild(item);
  return input;
}

function buildMessage() {
  const service = selectedService();
  const config = serviceCopy[service];
  const name = document.querySelector("#guest-name").value.trim();
  const phone = document.querySelector("#guest-phone").value.trim();
  const email = document.querySelector("#guest-email").value.trim();
  const notes = document.querySelector("#notes").value.trim();
  const result = quote();
  const lines = [
    "Booking request for Crocodile Motel & Conference Centre",
    `Name: ${name}`,
    `Phone: ${phone}`,
  ];

  if (email) lines.push(`Email: ${email}`);

  const serviceLabels = {
    stay: "Overnight stay",
    workshop: "Workshop space",
    conference: "Conference space",
    wedding: "Wedding garden",
    table: "Restaurant table",
    highway: "Highway stop",
  };
  lines.push(`Request: ${serviceLabels[service]}`);

  if (config.room) {
    lines.push(`Room: ${rooms[roomField.value].label}`);
    lines.push(`Rooms: ${roomsInput.value || 1}`);
  }

  lines.push(`${config.arrival}: ${arrivalInput.value}`);
  if (config.departure) lines.push(`Departure: ${departureInput.value}`);
  if (config.time && timeInput.value) lines.push(`Time: ${timeInput.value}`);
  lines.push(`${config.adults}: ${adultsInput.value}`);
  if (config.children) lines.push(`Children: ${childrenInput.value || 0}`);

  if (result.amount === null) {
    lines.push("Sample estimate: to be confirmed");
  } else if (result.amount === 0) {
    lines.push("Sample estimate: menu prices confirmed by the desk");
  } else {
    lines.push(`Sample estimate: ${money(result.amount)} (demonstration rate, please confirm)`);
  }

  if (notes) lines.push(`Notes: ${notes}`);
  lines.push("Sent from the Crocodile Motel website.");
  return lines.join("\n");
}

function validate() {
  clearErrors();
  const invalid = [];
  const service = selectedService();
  const name = document.querySelector("#guest-name").value.trim();
  const phone = document.querySelector("#guest-phone").value.trim();
  const email = document.querySelector("#guest-email").value.trim();
  const digits = phone.replace(/\D/g, "");

  if (name.length < 2) invalid.push(markInvalid("guest-name", "Add the name for the booking."));
  if (digits.length < 7) invalid.push(markInvalid("guest-phone", "Add a phone number we can reach you on."));
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    invalid.push(markInvalid("guest-email", "That email does not look complete."));
  }
  if (!arrivalInput.value) invalid.push(markInvalid("arrival", "Choose a date."));

  if (service === "stay") {
    if (!departureInput.value) {
      invalid.push(markInvalid("departure", "Choose a departure date."));
    } else if (nightsBetween(arrivalInput.value, departureInput.value) < 1) {
      invalid.push(markInvalid("departure", "Departure must be after arrival."));
    }
    if (Number(roomsInput.value) < 1) invalid.push(markInvalid("rooms", "Choose at least one room."));
  }

  if (Number(adultsInput.value) < 1) {
    invalid.push(markInvalid("adults", "Add at least one guest."));
  }

  if (invalid.length) {
    invalid[0].focus();
    return false;
  }
  return true;
}

function openRequest(event) {
  event.preventDefault();
  if (!validate()) return;

  latestMessage = buildMessage();
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(latestMessage)}`;
  summary.textContent = latestMessage;
  whatsappLink.href = url;
  confirmation.hidden = false;
  copyButton.textContent = "Copy message";
  confirmation.scrollIntoView({ behavior: "smooth", block: "nearest" });
  window.open(url, "_blank", "noopener");
}

function prefillStay(roomId) {
  serviceField.value = "stay";
  roomField.value = roomId;
  syncService();
  document.querySelector("#book").scrollIntoView({ behavior: "smooth" });
}

function prefillService(serviceId) {
  serviceField.value = serviceId;
  syncService();
  document.querySelector("#book").scrollIntoView({ behavior: "smooth" });
}

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
arrivalInput.min = isoDate(today);
departureInput.min = isoDate(tomorrow);
arrivalInput.value = isoDate(today);
departureInput.value = isoDate(tomorrow);

serviceField.addEventListener("change", syncService);
[roomField, arrivalInput, departureInput, adultsInput, childrenInput, roomsInput].forEach((input) => {
  input.addEventListener("input", updateEstimate);
});

arrivalInput.addEventListener("change", () => {
  if (!arrivalInput.value) return;
  const next = parseDate(arrivalInput.value);
  next.setDate(next.getDate() + 1);
  departureInput.min = isoDate(next);
  if (departureInput.value && nightsBetween(arrivalInput.value, departureInput.value) < 1) {
    departureInput.value = isoDate(next);
  }
  updateEstimate();
});

form.addEventListener("submit", openRequest);

copyButton.addEventListener("click", async () => {
  if (!latestMessage) return;
  try {
    await navigator.clipboard.writeText(latestMessage);
    copyButton.textContent = "Copied";
  } catch {
    copyButton.textContent = "Select the message above and copy it";
  }
});

document.querySelectorAll("[data-room]").forEach((button) => {
  button.addEventListener("click", () => prefillStay(button.dataset.room));
});

document.querySelectorAll("[data-service]").forEach((button) => {
  button.addEventListener("click", () => prefillService(button.dataset.service));
});

navToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.textContent = open ? "Close" : "Menu";
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.textContent = "Menu";
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.textContent = "Menu";
  }
});

syncService();
