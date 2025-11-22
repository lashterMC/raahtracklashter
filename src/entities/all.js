// src/entities/all.js
async function fetchJsonArray(path) {
  try {
    const res = await fetch(path);
    const data = await res.json();
    return Array.isArray(data) ? data : [data]; // ✅ Always an array
  } catch (err) {
    console.error(`Error loading ${path}:`, err);
    return []; // ✅ Fallback to empty array
  }
}

export const BusRoute = {
  list: () => fetchJsonArray("/entities/BusRoute.json"),
};

export const BusStop = {
  list: () => fetchJsonArray("/entities/BusStop.json"),
};

export const Bus = {
  list: () => fetchJsonArray("/entities/Bus.json"),
};

export const ServiceAlert = {
  list: () => fetchJsonArray("/entities/ServiceAlert.json"),
};
