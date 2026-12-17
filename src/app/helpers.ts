// Small helper functions used by the dashboard.
// The API response shape wasn't fully clear in Swagger, so these functions
// search for the array / number instead of using fixed property names.

export const LABEL_KEYS = ['hour', 'time', 'timestamp', 'label', 'date', 'from', 'start', 'fromUtc', 'bucket'];

const DAY = 24 * 60 * 60 * 1000;

// returns the start and end time (in milliseconds) for the selected range
export function getRange(key: string) {
  const to = Date.now();
  if (key === 'today') {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return { from: start.getTime(), to: to };
  }
  if (key === '7d') {
    return { from: to - 7 * DAY, to: to };
  }
  return { from: to - DAY, to: to };
}

// finds the first array inside the response
export function getArray(data: any): any[] {
  if (Array.isArray(data)) {
    return data;
  }
  if (data && typeof data === 'object') {
    for (const value of Object.values(data)) {
      const found = getArray(value);
      if (found.length > 0) {
        return found;
      }
    }
  }
  return [];
}

// finds a number by trying a few possible key names
export function getNumber(data: any, keys: string[]): number | null {
  if (typeof data === 'number') {
    return data;
  }
  if (!data || typeof data !== 'object') {
    return null;
  }

  for (const key of keys) {
    for (const name of Object.keys(data)) {
      if (name.toLowerCase() === key.toLowerCase() && data[name] !== null && !isNaN(Number(data[name]))) {
        return Number(data[name]);
      }
    }
  }

  // not found here, so look inside the child objects
  for (const value of Object.values(data)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const found = getNumber(value, keys);
      if (found !== null) {
        return found;
      }
    }
  }
  return null;
}

// makes a readable label (like "16 Dec, 10:00") for a chart row
export function makeLabel(row: any, index: number): string {
  for (const key of LABEL_KEYS) {
    const value = row[key];
    if (value === undefined) {
      continue;
    }
    const isDate = (typeof value === 'number' && value > 1e11) || (typeof value === 'string' && /^\d{4}-\d\d-\d\d/.test(value));
    if (isDate) {
      return new Date(value).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    }
    if (typeof value === 'number' && value >= 0 && value <= 23) {
      return value + ':00';
    }
    return String(value);
  }
  return String(index + 1);
}

// message to show when an API call fails
export function getError(err: any): string {
  return err?.error?.errorMessage || err?.error?.message || err?.message || 'Something went wrong';
}

// "avgDwellMinutes" becomes "Avg Dwell Minutes"
export function niceName(key: string): string {
  const withSpaces = key.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ');
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
}
