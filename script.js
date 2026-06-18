const SLOT_STORAGE_KEY = 'deliverySlotsBookingData';
const HISTORY_STORAGE_KEY = 'deliverySlotsBookingHistory';
const defaultSlots = [
  { id: 'slot-1', label: '09:00 - 11:00', capacity: 3, booked: 1 },
  { id: 'slot-2', label: '11:00 - 13:00', capacity: 2, booked: 0 },
  { id: 'slot-3', label: '13:00 - 15:00', capacity: 4, booked: 4 },
  { id: 'slot-4', label: '15:00 - 17:00', capacity: 3, booked: 2 },
  { id: 'slot-5', label: '17:00 - 19:00', capacity: 1, booked: 0 }
];

const slotList = document.getElementById('slot-list');
const slotSelect = document.getElementById('slot-select');
const bookingForm = document.getElementById('booking-form');
const bookingMessage = document.getElementById('booking-message');
const suggestion = document.getElementById('suggestion');
const filterSelect = document.getElementById('filter-select');
const totalSlotsEl = document.getElementById('total-slots');
const availableSlotsEl = document.getElementById('available-slots');
const fullSlotsEl = document.getElementById('full-slots');
const totalBookingsEl = document.getElementById('total-bookings');
const toasts = document.getElementById('toasts');
const confirmModal = document.getElementById('confirm-modal');
const confirmText = document.getElementById('confirm-text');
const confirmBookBtn = document.getElementById('confirm-book');
const cancelConfirmBtn = document.getElementById('cancel-confirm');
const historyTableBody = document.querySelector('#history-table tbody');
const downloadBtn = document.getElementById('download-bookings');
const resetBtn = document.getElementById('reset-slots');
const emptyState = document.getElementById('empty-state');

let pendingSlotId = null;

function loadSlots() {
  const saved = localStorage.getItem(SLOT_STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(SLOT_STORAGE_KEY, JSON.stringify(defaultSlots));
    return JSON.parse(JSON.stringify(defaultSlots));
  }
  try {
    return JSON.parse(saved);
  } catch (error) {
    console.warn('Failed to read saved slot data, falling back to default.', error);
    localStorage.setItem(SLOT_STORAGE_KEY, JSON.stringify(defaultSlots));
    return JSON.parse(JSON.stringify(defaultSlots));
  }
}

function saveSlots(slots) {
  localStorage.setItem(SLOT_STORAGE_KEY, JSON.stringify(slots));
}

function loadHistory() {
  const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
  if (!saved) return [];
  try { return JSON.parse(saved); } catch { return []; }
}

function saveHistory(history) {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
}

function formatTimestamp(ts) {
  const d = new Date(ts);
  return d.toLocaleString(undefined, { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function showToast(text, type = 'info', ms = 3000) {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = text;
  toasts.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

function createSlotCard(slot) {
  const card = document.createElement('div');
  const pct = Math.round((slot.booked / slot.capacity) * 100);
  let occClass = 'occupancy-low';
  if (pct > 80) occClass = 'occupancy-high';
  else if (pct > 50) occClass = 'occupancy-medium';
  card.className = `slot-card ${occClass}`;

  const text = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = slot.label;
  const details = document.createElement('div');
  details.textContent = `${slot.booked}/${slot.capacity} booked`;
  const progressWrap = document.createElement('div');
  progressWrap.className = 'slot-meta';
  const progress = document.createElement('div');
  progress.className = 'progress';
  const fill = document.createElement('div');
  fill.className = 'progress-fill';
  fill.style.width = `${pct}%`;
  progress.appendChild(fill);

  progressWrap.appendChild(progress);
  text.append(title, details, progressWrap);

  const status = document.createElement('span');
  status.className = 'status';
  status.textContent = slot.booked >= slot.capacity ? 'Full' : 'Available';

  card.append(text, status);
  return card;
}

function findBestAvailableSlot(slots) {
  return slots.find(slot => slot.booked < slot.capacity) || null;
}

function updateDashboard(slots) {
  const total = slots.length;
  const full = slots.filter(s => s.booked >= s.capacity).length;
  const available = total - full;
  const history = loadHistory();
  totalSlotsEl.textContent = total;
  availableSlotsEl.textContent = available;
  fullSlotsEl.textContent = full;
  totalBookingsEl.textContent = history.length;
}

function refreshHistoryUI() {
  const history = loadHistory();
  historyTableBody.innerHTML = '';
  history.slice().reverse().forEach(h => {
    const tr = document.createElement('tr');
    const tdSlot = document.createElement('td'); tdSlot.textContent = h.slot;
    const tdTime = document.createElement('td'); tdTime.textContent = formatTimestamp(h.timestamp);
    tr.append(tdSlot, tdTime);
    historyTableBody.appendChild(tr);
  });
}

function refreshUI() {
  const slots = loadSlots();
  const filter = filterSelect ? filterSelect.value : 'all';
  slotList.innerHTML = '';
  slotSelect.innerHTML = '';

  const filtered = slots.filter(s => {
    if (filter === 'available') return s.booked < s.capacity;
    if (filter === 'full') return s.booked >= s.capacity;
    return true;
  });

  filtered.forEach(slot => {
    slotList.append(createSlotCard(slot));
  });

  // populate select with all slots so selection persists even if filtered view hides some
  slots.forEach(slot => {
    const option = document.createElement('option');
    option.value = slot.id;
    option.textContent = `${slot.label} (${slot.booked}/${slot.capacity})`;
    option.disabled = slot.booked >= slot.capacity;
    slotSelect.append(option);
  });

  const best = findBestAvailableSlot(slots);
  if (best) {
    suggestion.textContent = `Next available slot: ${best.label} (${best.booked}/${best.capacity} booked).`;
    suggestion.hidden = false;
  } else {
    suggestion.textContent = 'All slots are currently full. Please check again later.';
    suggestion.hidden = false;
  }

  // Empty state
  const anyAvailable = slots.some(s => s.booked < s.capacity);
  emptyState.hidden = anyAvailable;

  updateDashboard(slots);
  refreshHistoryUI();

  // Auto-select first available if current selection becomes disabled
  const current = slotSelect.value;
  const selectedOption = Array.from(slotSelect.options).find(o => o.value === current);
  if (selectedOption && selectedOption.disabled) {
    const next = findBestAvailableSlot(slots);
    if (next) {
      slotSelect.value = next.id;
      showToast('Selected slot became full. Auto-selected next available slot.', 'info');
    }
  }
}

function addBookingHistory(slot) {
  const history = loadHistory();
  history.push({ slot: slot.label, slotId: slot.id, timestamp: new Date().toISOString() });
  saveHistory(history);
}

function downloadCSV() {
  const history = loadHistory();
  const rows = [['Slot','Booked At']].concat(history.map(h => [h.slot, formatTimestamp(h.timestamp)]));
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'bookings.csv';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function resetSlots() {
  localStorage.setItem(SLOT_STORAGE_KEY, JSON.stringify(defaultSlots));
  localStorage.removeItem(HISTORY_STORAGE_KEY);
  showToast('🔄 Slots reset successfully', 'success');
  refreshUI();
}

// Simplified booking flow using native confirm dialog to avoid modal issues
bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  const selectedSlotId = slotSelect.value;
  const slots = loadSlots();
  const slot = slots.find(item => item.id === selectedSlotId);

  if (!slot) { showToast('Please select a valid slot.', 'error'); return; }
  if (slot.booked >= slot.capacity) {
    const best = findBestAvailableSlot(slots);
    if (best) {
      slotSelect.value = best.id;
      showToast(`⚠️ Selected slot is full. Suggested slot: ${best.label}`, 'info');
    } else {
      showToast('❌ Slot full', 'error');
    }
    refreshUI();
    return;
  }

  const ok = window.confirm(`Book ${slot.label} ?`);
  if (!ok) { showToast('Booking cancelled', 'info'); return; }

  slot.booked += 1;
  saveSlots(slots);
  addBookingHistory(slot);
  refreshUI();
  showToast('✅ Booking successful', 'success');
});

downloadBtn.addEventListener('click', downloadCSV);
resetBtn.addEventListener('click', () => { if (confirm('Reset all slots and clear history?')) resetSlots(); });

filterSelect.addEventListener('change', refreshUI);

window.addEventListener('load', refreshUI);
