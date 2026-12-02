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

function nextPickup(dates, today) {
  for (const iso of dates) {
    const day = parseISODate(iso);
    if (day >= today) {
      return day;
    }
  }
  return null;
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

async function main() {
  try {
    const response = await fetch("data/kreis-a.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const today = todayLocal();
    setText("karton-date", formatPickup(nextPickup(data.karton, today), today));
    setText("abfall-date", formatPickup(nextPickup(data.abfall, today), today));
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
