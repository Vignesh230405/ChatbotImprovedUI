const API_BASE = 'http://localhost:5000';

export async function getHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error('API request failed');
  return res.text();
}

export async function getProduction() {
  const res = await fetch(`${API_BASE}/production`);
  if (!res.ok) throw new Error('API request failed');
  return res.json();
}

export async function getMachine() {
  const res = await fetch(`${API_BASE}/machine`);
  if (!res.ok) throw new Error('API request failed');
  return res.json();
}
