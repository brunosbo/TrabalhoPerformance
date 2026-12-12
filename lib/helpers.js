export function uniqueId() {
  return `${__VU}-${__ITER}-${Date.now()}`;
}

export function sleepSeconds(base, spread = 0) {
  return base + Math.random() * spread;
}

export function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines.shift().split(',').map((value) => value.trim());
  return lines.filter(Boolean).map((line) => {
    const values = line.split(',').map((value) => value.trim());
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}
