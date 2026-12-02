const WEEKDAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mär",
  "Apr",
  "Mai",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Okt",
  "Nov",
  "Dez",
];

function todayLocal() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseISODate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function nextPickups(dates, today, count) {
  const result = [];
  for (const iso of dates) {
    const day = parseISODate(iso);
    if (day >= today) {
      result.push(day);
      if (result.length >= count) {
        break;
      }
    }
  }
  return result;
}

function formatPickup(day, today) {
  if (!day) {
    return "—";
  }
  if (sameDay(day, today)) {
    return "heute";
  }
  if (sameDay(day, addDays(today, 1))) {
    return "morgen";
  }
  return `${WEEKDAYS[day.getDay()]} ${day.getDate()}. ${MONTHS[day.getMonth()]}`;
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value;
  }
}

function showStatus(message) {
  const el = document.getElementById("status");
  if (!el) {
    return;
  }
  el.hidden = !message;
  el.textContent = message || "";
}

function renderMoreDates(listEl, dates, today) {
  listEl.replaceChildren();
  for (const day of dates) {
    const item = document.createElement("li");
    item.textContent = formatPickup(day, today);
    listEl.appendChild(item);
  }
}

function setupTile(tileId, dateId, moreId, upcoming, today) {
  const tile = document.getElementById(tileId);
  const more = document.getElementById(moreId);
  if (!tile || !more) {
    return;
  }

  setText(dateId, formatPickup(upcoming[0] || null, today));
  renderMoreDates(more, upcoming.slice(0, 2), today);

  function toggle() {
    const nextOpen = tile.getAttribute("aria-expanded") !== "true";
    tile.setAttribute("aria-expanded", String(nextOpen));
    tile.classList.toggle("is-open", nextOpen);
    more.hidden = !nextOpen;
  }

  tile.addEventListener("click", toggle);
  tile.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  });
}

async function main() {
  try {
    const response = await fetch("data/kreis-a.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const today = todayLocal();

    setupTile(
      "karton-tile",
      "karton-date",
      "karton-more",
      nextPickups(data.karton, today, 2),
      today
    );
    setupTile(
      "abfall-tile",
      "abfall-date",
      "abfall-more",
      nextPickups(data.abfall, today, 2),
      today
    );
  } catch (error) {
    setText("karton-date", "—");
    setText("abfall-date", "—");
    showStatus(
      "Daten nicht geladen. App über einen lokalen Server öffnen (nicht als Datei)."
    );
    console.error(error);
  }
}

main();
