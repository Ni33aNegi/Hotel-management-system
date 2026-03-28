// ===========================
//  DATA STORE
// ===========================
let currentRole = 'Admin';
let auditLog = [];

let rooms = [
  {id:1,num:'101',type:'Single',price:2500,floor:1,beds:1,view:'City View',smoke:'Non-Smoking',status:'available'},
  {id:2,num:'102',type:'Single',price:2500,floor:1,beds:1,view:'Garden View',smoke:'Non-Smoking',status:'booked'},
  {id:3,num:'201',type:'Double',price:4500,floor:2,beds:2,view:'City View',smoke:'Non-Smoking',status:'available'},
  {id:4,num:'202',type:'Double',price:4500,floor:2,beds:2,view:'Pool View',smoke:'Non-Smoking',status:'cleaning'},
  {id:5,num:'301',type:'Deluxe',price:7500,floor:3,beds:2,view:'City View',smoke:'Non-Smoking',status:'available'},
  {id:6,num:'302',type:'Deluxe',price:7500,floor:3,beds:2,view:'Garden View',smoke:'Smoking',status:'booked'},
  {id:7,num:'401',type:'Suite',price:15000,floor:4,beds:2,view:'Pool View',smoke:'Non-Smoking',status:'available'},
  {id:8,num:'402',type:'Suite',price:15000,floor:4,beds:3,view:'City View',smoke:'Non-Smoking',status:'maintenance'},
  {id:9,num:'501',type:'Presidential',price:35000,floor:5,beds:4,view:'City View',smoke:'Non-Smoking',status:'available'},
  {id:10,num:'103',type:'Single',price:2500,floor:1,beds:1,view:'No View',smoke:'Non-Smoking',status:'available'},
  {id:11,num:'203',type:'Double',price:4500,floor:2,beds:2,view:'Garden View',smoke:'Non-Smoking',status:'booked'},
  {id:12,num:'303',type:'Deluxe',price:7500,floor:3,beds:2,view:'Pool View',smoke:'Non-Smoking',status:'available'},
];
let nextRoomId = 13;

let guests = [
  {id:1,fname:'Arjun',lname:'Sharma',email:'arjun.sharma@email.com',phone:'+91 98765 43210',addr:'New Delhi',idtype:'Aadhaar Card',idnum:'1234-5678-9012',dob:'1990-05-15',stays:3},
  {id:2,fname:'Priya',lname:'Patel',email:'priya.patel@email.com',phone:'+91 87654 32109',addr:'Mumbai',idtype:'Passport',idnum:'P1234567',dob:'1985-08-22',stays:1},
  {id:3,fname:'Rohan',lname:'Mehta',email:'rohan.mehta@gmail.com',phone:'+91 76543 21098',addr:'Bengaluru',idtype:'Driver\'s License',idnum:'DL-2014-0056712',dob:'1992-12-03',stays:5},
  {id:4,fname:'Sneha',lname:'Gupta',email:'sneha.g@outlook.com',phone:'+91 65432 10987',addr:'Chennai',idtype:'Aadhaar Card',idnum:'9876-5432-1098',dob:'1988-03-18',stays:2},
  {id:5,fname:'Vikram',lname:'Singh',email:'vikram.singh@corp.com',phone:'+91 54321 09876',addr:'Hyderabad',idtype:'PAN Card',idnum:'ABCPK1234D',dob:'1975-07-29',stays:8},
];
let nextGuestId = 6;

let bookings = [
  {id:'BK001',guestId:2,roomId:2,checkin:'2026-03-15',checkout:'2026-03-18',amount:13500,status:'confirmed',requests:'High floor preferred'},
  {id:'BK002',guestId:3,roomId:6,checkin:'2026-03-16',checkout:'2026-03-20',amount:30000,status:'confirmed',requests:''},
  {id:'BK003',guestId:5,roomId:11,checkin:'2026-03-17',checkout:'2026-03-19',amount:9000,status:'confirmed',requests:'Early check-in'},
  {id:'BK004',guestId:1,roomId:1,checkin:'2026-03-10',checkout:'2026-03-12',amount:5000,status:'completed',requests:''},
];
let nextBookingId = 5;

let cancelledBookings = [
  {id:'BK000',guestId:4,roomId:3,cancelled:'2026-03-14',reason:'Change of plans',refund:'Processed'},
];

let invoices = [
  {id:'INV001',bookingId:'BK004',guestId:1,roomId:1,roomAmt:5000,extra:500,tax:990,discount:0,total:6490,method:'Card',status:'Paid',date:'2026-03-12'},
];
let nextInvId = 2;

let payments = [
  {id:'PAY001',bookingId:'BK004',guestId:1,amount:6490,method:'Card',date:'2026-03-12',status:'Paid'},
];
let nextPayId = 2;

let staff = [
  {id:'ST001',fname:'Rajesh',lname:'Kumar',role:'Admin',dept:'Management',phone:'+91 99887 76655',email:'rajesh@luxstay.in',salary:85000,join:'2020-01-15'},
  {id:'ST002',fname:'Meena',lname:'Joshi',role:'Receptionist',dept:'Front Office',phone:'+91 88776 65544',email:'meena@luxstay.in',salary:32000,join:'2021-06-01'},
  {id:'ST003',fname:'Suresh',lname:'Das',role:'Housekeeping',dept:'Housekeeping',phone:'+91 77665 54433',email:'suresh@luxstay.in',salary:25000,join:'2022-03-10'},
  {id:'ST004',fname:'Kavita',lname:'Nair',role:'Chef',dept:'Food & Beverage',phone:'+91 66554 43322',email:'kavita@luxstay.in',salary:55000,join:'2019-08-20'},
];
let nextStaffId = 5;

function addAudit(action, module, details) {
  auditLog.unshift({
    time: new Date().toLocaleTimeString(),
    user: currentRole,
    action, module, details
  });
  if (auditLog.length > 50) auditLog.pop();
}

// ===========================
//  LOGIN
// ===========================
function selectRole(el, role) {
  document.querySelectorAll('.role-btn').forEach(b=>b.classList.remove('selected'));
  el.classList.add('selected');
  currentRole = role;
}

function doLogin() {
  const u = document.getElementById('login-user').value;
  const p = document.getElementById('login-pass').value;
  if (!u || !p) { toast('⚠️ Enter username and password'); return; }
  document.getElementById('sidebar-user').textContent = u.charAt(0).toUpperCase()+u.slice(1)+' User';
  document.getElementById('sidebar-role').textContent = currentRole;
  document.getElementById('login-screen').style.display = 'none';
  addAudit('Login','System','User signed in as '+currentRole);
  initAll();
  toast('👋 Welcome back, '+u+'!');
}

// ===========================
//  NAVIGATION
// ===========================
function showPanel(id, el) {
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.getElementById('panel-'+id).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  if(el) el.classList.add('active');
  const titles = {dashboard:'Dashboard',rooms:'Room Management',bookings:'Bookings & Reservations',guests:'Guest Management',billing:'Billing & Invoicing',staff:'Staff Management',housekeeping:'Housekeeping',reports:'Reports & Analytics',settings:'System Settings'};
  document.getElementById('page-title').textContent = titles[id]||id;
  const actions = {dashboard:'+ New Booking',rooms:'+ Add Room',bookings:'+ New Booking',guests:'+ Add Guest',billing:'+ Generate Invoice',staff:'+ Add Staff',housekeeping:'🔄 Refresh',reports:'⬇ Export',settings:'💾 Save'};
  document.getElementById('topbar-action-btn').textContent = actions[id]||'+ New';
  if(id==='rooms') renderRooms();
  if(id==='housekeeping') renderHousekeeping();
  if(id==='reports') renderReports();
  if(id==='billing') renderBilling();
}

function quickAction() {
  const panel = document.querySelector('.panel.active').id.replace('panel-','');
  const map = {dashboard:'modal-add-room',rooms:'modal-add-room',bookings:null,guests:'modal-add-guest',billing:null,staff:'modal-add-staff'};
  if(panel==='bookings'){switchTab(null,'tab-new-booking','panel-bookings');return;}
  if(map[panel]) openModal(map[panel]);
}

// ===========================
//  TABS
// ===========================
function switchTab(btn, tabId, panelId) {
  const panel = panelId ? document.getElementById(panelId) : btn.closest('.panel');
  panel.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  panel.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
  if(btn) btn.classList.add('active');
  const tp = document.getElementById(tabId);
  if(tp) tp.classList.add('active');
  if(tabId==='tab-new-booking') populateNewBookingSelects();
  if(tabId==='tab-generate') populateInvoiceSelect();
}

// ===========================
//  MODALS
// ===========================
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ===========================
//  TOAST
// ===========================
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(()=>el.classList.remove('show'), 3000);
}

// ===========================
//  ROOMS
// ===========================
function renderRooms(filter='', statusFilter='') {
  const grid = document.getElementById('room-grid');
  let list = rooms.filter(r => {
    const matchSearch = !filter || r.num.includes(filter) || r.type.toLowerCase().includes(filter.toLowerCase());
    const matchStatus = !statusFilter || r.status===statusFilter;
    return matchSearch && matchStatus;
  });
  grid.innerHTML = list.map(r => `
    <div class="room-card ${r.status}" onclick="showRoomDetail(${r.id})">
      <div class="room-number">${r.num}</div>
      <div class="room-type">${r.type} · Floor ${r.floor}</div>
      <div class="room-price">₹${r.price.toLocaleString()}/night</div>
      <div style="margin-top:10px;">${statusBadge(r.status)}</div>
      <div style="font-size:11px;color:var(--text3);margin-top:6px;">${r.beds} bed · ${r.view}</div>
    </div>
  `).join('');
  // Update stats
  document.getElementById('r-avail').textContent = rooms.filter(r=>r.status==='available').length;
  document.getElementById('r-booked').textContent = rooms.filter(r=>r.status==='booked').length;
  document.getElementById('r-maint').textContent = rooms.filter(r=>r.status==='maintenance').length;
  document.getElementById('r-clean').textContent = rooms.filter(r=>r.status==='cleaning').length;
}

function filterRooms() {
  renderRooms(document.getElementById('room-search').value, document.getElementById('room-filter').value);
}

function statusBadge(s) {
  const map = {available:'badge-green',booked:'badge-red',maintenance:'badge-orange',cleaning:'badge-blue'};
  return `<span class="badge ${map[s]||'badge-gold'}">${s.charAt(0).toUpperCase()+s.slice(1)}</span>`;
}

function addRoom() {
  const num = document.getElementById('r-num').value.trim();
  if (!num) { toast('⚠️ Room number required'); return; }
  if (rooms.find(r=>r.num===num)) { toast('⚠️ Room number already exists'); return; }
  const room = {
    id: nextRoomId++,
    num,
    type: document.getElementById('r-type').value,
    price: +document.getElementById('r-price').value || 2500,
    floor: document.getElementById('r-floor').value || '1',
    beds: +document.getElementById('r-beds').value || 1,
    view: document.getElementById('r-view').value,
    smoke: document.getElementById('r-smoke').value,
    status: document.getElementById('r-status').value,
  };
  rooms.push(room);
  closeModal('modal-add-room');
  renderRooms();
  updateDashboard();
  addAudit('Add Room','Rooms',`Room ${num} (${room.type}) added`);
  toast(`✅ Room ${num} added successfully!`);
}

function showRoomDetail(id) {
  const r = rooms.find(x=>x.id===id);
  if(!r) return;
  document.getElementById('rd-title').textContent = `Room ${r.num} — ${r.type}`;
  document.getElementById('rd-body').innerHTML = `
    <div class="form-grid form-grid-2" style="gap:12px;">
      <div><div class="form-label">Room Number</div><div style="color:var(--text);font-size:22px;font-family:'DM Mono',monospace;font-weight:700;">${r.num}</div></div>
      <div><div class="form-label">Status</div><div style="margin-top:4px;">${statusBadge(r.status)}</div></div>
      <div><div class="form-label">Type</div><div style="color:var(--text);">${r.type}</div></div>
      <div><div class="form-label">Price/Night</div><div style="color:var(--gold2);font-weight:700;">₹${r.price.toLocaleString()}</div></div>
      <div><div class="form-label">Floor</div><div style="color:var(--text);">${r.floor}</div></div>
      <div><div class="form-label">Beds</div><div style="color:var(--text);">${r.beds}</div></div>
      <div><div class="form-label">View</div><div style="color:var(--text);">${r.view}</div></div>
      <div><div class="form-label">Smoking</div><div style="color:var(--text);">${r.smoke}</div></div>
    </div>
    <div style="margin-top:16px;"><div class="form-label" style="margin-bottom:8px;">Update Status</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${['available','booked','maintenance','cleaning'].map(s=>`<button class="btn btn-secondary btn-sm" onclick="updateRoomStatus(${id},'${s}');closeModal('modal-room-detail');">${s.charAt(0).toUpperCase()+s.slice(1)}</button>`).join('')}
      </div>
    </div>
  `;
  document.getElementById('rd-footer').innerHTML = `<button class="btn btn-danger btn-sm" onclick="deleteRoom(${id});closeModal('modal-room-detail');">🗑 Remove Room</button><button class="btn btn-secondary" onclick="closeModal('modal-room-detail')">Close</button>`;
  openModal('modal-room-detail');
}

function updateRoomStatus(id, status) {
  const r = rooms.find(x=>x.id===id);
  if(r) { 
    r.status = status; 
    renderRooms(); 
    renderHousekeeping();
    updateDashboard();
    addAudit('Update Status','Rooms',`Room ${r.num} → ${status}`);
    toast(`✅ Room ${r.num} marked as ${status}`);
  }
}

function deleteRoom(id) {
  const r = rooms.find(x=>x.id===id);
  rooms = rooms.filter(x=>x.id!==id);
  renderRooms();
  updateDashboard();
  if(r) addAudit('Delete Room','Rooms',`Room ${r.num} removed`);
  toast('🗑 Room removed');
}

// ===========================
//  GUESTS
// ===========================
function renderGuests(filter='') {
  const tbody = document.getElementById('guests-tbody');
  let list = guests;
  if(filter) list = guests.filter(g=>
    (g.fname+' '+g.lname).toLowerCase().includes(filter.toLowerCase()) ||
    g.email.toLowerCase().includes(filter.toLowerCase()) ||
    g.phone.includes(filter)
  );
  tbody.innerHTML = list.map(g=>`
    <tr>
      <td><span style="font-family:'DM Mono',monospace;color:var(--gold);">G${String(g.id).padStart(3,'0')}</span></td>
      <td style="color:var(--text);font-weight:500;">${g.fname} ${g.lname}</td>
      <td>${g.email}</td>
      <td>${g.phone}</td>
      <td><span class="badge badge-blue">${g.idtype}</span></td>
      <td><span class="badge badge-gold">${g.stays} stay${g.stays!==1?'s':''}</span></td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="toast('📋 Viewing ${g.fname} ${g.lname}')">View</button>
        <button class="btn btn-danger btn-sm" onclick="deleteGuest(${g.id})">Delete</button>
      </td>
    </tr>
  `).join('');
}

function filterGuests() { renderGuests(document.getElementById('guest-search').value); }

function addGuest() {
  const fname = document.getElementById('g-fname').value.trim();
  const lname = document.getElementById('g-lname').value.trim();
  const email = document.getElementById('g-email').value.trim();
  const phone = document.getElementById('g-phone').value.trim();
  const idnum = document.getElementById('g-idnum').value.trim();
  if(!fname||!lname||!email||!phone||!idnum) { toast('⚠️ Please fill all required fields'); return; }
  const guest = {
    id: nextGuestId++,
    fname, lname, email, phone,
    addr: document.getElementById('g-addr').value,
    idtype: document.getElementById('g-idtype').value,
    idnum,
    dob: document.getElementById('g-dob').value,
    stays: 0
  };
  guests.push(guest);
  closeModal('modal-add-guest');
  renderGuests();
  updateDashboard();
  populateNewBookingSelects();
  addAudit('Add Guest','Guests',`${fname} ${lname} registered`);
  toast(`✅ ${fname} ${lname} registered successfully!`);
}

function deleteGuest(id) {
  const g = guests.find(x=>x.id===id);
  guests = guests.filter(x=>x.id!==id);
  renderGuests();
  updateDashboard();
  if(g) addAudit('Delete Guest','Guests',`${g.fname} ${g.lname} removed`);
  toast('🗑 Guest removed');
}

// ===========================
//  BOOKINGS
// ===========================
function populateNewBookingSelects() {
  const gSel = document.getElementById('nb-guest');
  gSel.innerHTML = '<option value="">Select guest...</option>' +
    guests.map(g=>`<option value="${g.id}">${g.fname} ${g.lname}</option>`).join('');
  const rSel = document.getElementById('nb-room');
  rSel.innerHTML = '<option value="">Select room...</option>' +
    rooms.filter(r=>r.status==='available').map(r=>`<option value="${r.id}">Room ${r.num} – ${r.type} (₹${r.price}/night)</option>`).join('');

  // Set default dates
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now()+86400000).toISOString().split('T')[0];
  document.getElementById('nb-checkin').value = today;
  document.getElementById('nb-checkout').value = tomorrow;
}

function calcEstimate() {
  const rId = +document.getElementById('nb-room').value;
  const ci = document.getElementById('nb-checkin').value;
  const co = document.getElementById('nb-checkout').value;
  if(!rId||!ci||!co) { toast('⚠️ Select room and dates'); return; }
  const room = rooms.find(r=>r.id===rId);
  const nights = Math.max(1, Math.round((new Date(co)-new Date(ci))/(86400000)));
  const cost = room.price * nights;
  const tax = Math.round(cost * 0.18);
  document.getElementById('nb-cost').textContent = `₹${(cost+tax).toLocaleString()} (${nights} night${nights>1?'s':''} + 18% GST)`;
  document.getElementById('nb-estimate').style.display='block';
}

function createBooking() {
  const gId = +document.getElementById('nb-guest').value;
  const rId = +document.getElementById('nb-room').value;
  const ci = document.getElementById('nb-checkin').value;
  const co = document.getElementById('nb-checkout').value;
  if(!gId||!rId||!ci||!co) { toast('⚠️ Please fill all required fields'); return; }
  const room = rooms.find(r=>r.id===rId);
  const guest = guests.find(g=>g.id===gId);
  const nights = Math.max(1,Math.round((new Date(co)-new Date(ci))/(86400000)));
  const amount = room.price * nights;
  const bkId = 'BK'+String(nextBookingId++).padStart(3,'0');
  bookings.push({
    id: bkId,
    guestId: gId,
    roomId: rId,
    checkin: ci,
    checkout: co,
    amount,
    status: 'confirmed',
    requests: document.getElementById('nb-requests').value
  });
  room.status = 'booked';
  guest.stays++;
  addAudit('New Booking','Bookings',`${bkId} – ${guest.fname} → Room ${room.num}`);
  renderBookings();
  updateDashboard();
  toast(`✅ Booking ${bkId} confirmed for ${guest.fname} ${guest.lname}!`);
  document.getElementById('nb-estimate').style.display='none';
}

function renderBookings(filter='') {
  const tbody = document.getElementById('bookings-tbody');
  let list = bookings.filter(b=>b.status!=='cancelled');
  if(filter) list=list.filter(b=>{
    const g=guests.find(x=>x.id===b.guestId)||{};
    const r=rooms.find(x=>x.id===b.roomId)||{};
    return b.id.includes(filter)||(g.fname+' '+g.lname).toLowerCase().includes(filter.toLowerCase())||r.num.includes(filter);
  });
  tbody.innerHTML = list.map(b=>{
    const g=guests.find(x=>x.id===b.guestId)||{fname:'Unknown',lname:''};
    const r=rooms.find(x=>x.id===b.roomId)||{num:'?',type:'?'};
    return `<tr>
      <td><span style="font-family:'DM Mono',monospace;color:var(--gold);">${b.id}</span></td>
      <td style="color:var(--text);font-weight:500;">${g.fname} ${g.lname}</td>
      <td>Room ${r.num} <span style="color:var(--text3);">(${r.type})</span></td>
      <td>${b.checkin}</td>
      <td>${b.checkout}</td>
      <td style="color:var(--gold2);font-weight:600;">₹${b.amount.toLocaleString()}</td>
      <td>${bookingStatusBadge(b.status)}</td>
      <td style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" onclick="toast('📋 Booking ${b.id} details viewed')">View</button>
        ${b.status==='confirmed'?`<button class="btn btn-danger btn-sm" onclick="cancelBooking('${b.id}')">Cancel</button>`:''}
        ${b.status==='confirmed'?`<button class="btn btn-sm" style="background:rgba(62,207,142,0.15);color:var(--green);border:1px solid rgba(62,207,142,0.2);" onclick="checkoutBooking('${b.id}')">Checkout</button>`:''}
      </td>
    </tr>`;
  }).join('');
}

function bookingStatusBadge(s) {
  const map = {confirmed:'badge-green',completed:'badge-blue',cancelled:'badge-red',pending:'badge-orange'};
  return `<span class="badge ${map[s]||'badge-gold'}">${s.charAt(0).toUpperCase()+s.slice(1)}</span>`;
}

function filterBookings() { renderBookings(document.getElementById('booking-search').value); }

function cancelBooking(id) {
  const b = bookings.find(x=>x.id===id);
  if(!b) return;
  const r = rooms.find(x=>x.id===b.roomId);
  b.status = 'cancelled';
  if(r) r.status = 'available';
  cancelledBookings.push({id:b.id,guestId:b.guestId,roomId:b.roomId,cancelled:new Date().toISOString().split('T')[0],reason:'Cancelled by staff',refund:'Processing'});
  renderBookings();
  renderCancelledBookings();
  updateDashboard();
  addAudit('Cancel Booking','Bookings',`${id} cancelled`);
  toast(`🚫 Booking ${id} cancelled`);
}

function checkoutBooking(id) {
  const b = bookings.find(x=>x.id===id);
  if(!b) return;
  const r = rooms.find(x=>x.id===b.roomId);
  b.status = 'completed';
  if(r) r.status = 'cleaning';
  renderBookings();
  updateDashboard();
  addAudit('Checkout','Bookings',`Guest checked out – ${id}`);
  toast(`✅ Checkout complete. Room ${r?r.num:''} marked for cleaning.`);
}

function renderCancelledBookings() {
  const tbody = document.getElementById('cancelled-tbody');
  tbody.innerHTML = cancelledBookings.map(b=>{
    const g=guests.find(x=>x.id===b.guestId)||{fname:'Unknown',lname:''};
    const r=rooms.find(x=>x.id===b.roomId)||{num:'?'};
    return `<tr>
      <td><span style="font-family:'DM Mono',monospace;color:var(--red);">${b.id}</span></td>
      <td>${g.fname} ${g.lname}</td>
      <td>Room ${r.num}</td>
      <td>${b.cancelled}</td>
      <td>${b.reason}</td>
      <td><span class="badge badge-orange">${b.refund}</span></td>
    </tr>`;
  }).join('');
}

// ===========================
//  BILLING
// ===========================
function populateInvoiceSelect() {
  const sel = document.getElementById('inv-booking');
  sel.innerHTML = '<option value="">Select booking...</option>' +
    bookings.filter(b=>b.status==='confirmed'||b.status==='completed').map(b=>{
      const g=guests.find(x=>x.id===b.guestId)||{fname:'?'};
      return `<option value="${b.id}">${b.id} – ${g.fname}</option>`;
    }).join('');
}

function loadInvoiceDetails() {
  // auto-fill could go here
}

function generateInvoice() {
  const bId = document.getElementById('inv-booking').value;
  if(!bId) { toast('⚠️ Select a booking'); return; }
  const b = bookings.find(x=>x.id===bId);
  if(!b) return;
  const g = guests.find(x=>x.id===b.guestId)||{fname:'Guest',lname:''};
  const r = rooms.find(x=>x.id===b.roomId)||{num:'?',type:'?'};
  const extra = +document.getElementById('inv-extra').value||0;
  const disc = +document.getElementById('inv-discount').value||0;
  const method = document.getElementById('inv-method').value;
  const nights = Math.max(1,Math.round((new Date(b.checkout)-new Date(b.checkin))/(86400000)));
  const roomAmt = b.amount;
  const subtotal = roomAmt + extra;
  const discAmt = Math.round(subtotal * disc / 100);
  const taxAmt = Math.round((subtotal-discAmt) * 0.18);
  const total = subtotal - discAmt + taxAmt;
  const invId = 'INV'+String(nextInvId++).padStart(3,'0');
  invoices.push({id:invId,bookingId:bId,guestId:b.guestId,roomId:b.roomId,roomAmt,extra,tax:taxAmt,discount:discAmt,total,method,status:'Paid',date:new Date().toISOString().split('T')[0]});
  payments.push({id:'PAY'+String(nextPayId++).padStart(3,'0'),bookingId:bId,guestId:b.guestId,amount:total,method,date:new Date().toISOString().split('T')[0],status:'Paid'});
  addAudit('Invoice Generated','Billing',`${invId} – ₹${total.toLocaleString()} via ${method}`);

  // Show preview
  const preview = document.getElementById('invoice-preview');
  preview.style.display='block';
  preview.innerHTML = `
    <div class="invoice-box">
      <div class="invoice-header">
        <div>
          <div class="invoice-title">INVOICE</div>
          <div style="font-size:12px;color:var(--text3);margin-top:4px;">${invId} · ${new Date().toLocaleDateString()}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-family:'Playfair Display',serif;font-size:20px;color:var(--gold2);">LuxStay</div>
          <div style="font-size:12px;color:var(--text3);">123 Palace Road, New Delhi</div>
          <div style="font-size:12px;color:var(--text3);">GST: 07AABCU9603R1ZP</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px;">
        <div>
          <div class="form-label">Bill To</div>
          <div style="color:var(--text);font-weight:600;">${g.fname} ${g.lname}</div>
          <div style="font-size:12px;color:var(--text2);">${g.email||''}</div>
          <div style="font-size:12px;color:var(--text2);">${g.phone||''}</div>
        </div>
        <div>
          <div class="form-label">Booking Details</div>
          <div style="font-size:13px;color:var(--text2);">Booking ID: <span style="color:var(--gold);">${bId}</span></div>
          <div style="font-size:13px;color:var(--text2);">Room ${r.num} – ${r.type}</div>
          <div style="font-size:13px;color:var(--text2);">${b.checkin} → ${b.checkout} (${nights} night${nights>1?'s':''})</div>
        </div>
      </div>
      <table class="invoice-table" style="width:100%;">
        <thead><tr style="background:var(--surface2);"><th style="padding:10px;text-align:left;font-size:12px;color:var(--text3);">Description</th><th style="padding:10px;text-align:right;font-size:12px;color:var(--text3);">Amount</th></tr></thead>
        <tbody>
          <tr><td style="padding:10px 10px;color:var(--text2);">Room Charges (${nights} × ₹${(roomAmt/nights).toLocaleString()})</td><td style="padding:10px;text-align:right;color:var(--text);">₹${roomAmt.toLocaleString()}</td></tr>
          ${extra>0?`<tr><td style="padding:10px;color:var(--text2);">Extra Services</td><td style="padding:10px;text-align:right;color:var(--text);">₹${extra.toLocaleString()}</td></tr>`:''}
          ${discAmt>0?`<tr><td style="padding:10px;color:var(--green);">Discount (${disc}%)</td><td style="padding:10px;text-align:right;color:var(--green);">−₹${discAmt.toLocaleString()}</td></tr>`:''}
          <tr><td style="padding:10px;color:var(--text2);">GST (18%)</td><td style="padding:10px;text-align:right;color:var(--text);">₹${taxAmt.toLocaleString()}</td></tr>
        </tbody>
      </table>
      <div class="invoice-total">
        <div><span style="font-size:14px;color:var(--text2);">Total Amount · ${method}</span></div>
        <div class="invoice-total-val">₹${total.toLocaleString()}</div>
      </div>
      <div style="margin-top:20px;padding:12px;background:rgba(62,207,142,0.08);border-radius:8px;display:flex;align-items:center;gap:10px;">
        <span style="color:var(--green);font-size:18px;">✅</span>
        <span style="font-size:13px;color:var(--green);font-weight:600;">PAYMENT RECEIVED — Thank you for staying at LuxStay!</span>
      </div>
    </div>
  `;
  renderBilling();
  toast(`✅ Invoice ${invId} generated for ₹${total.toLocaleString()}`);
}

function renderBilling() {
  // Invoices
  document.getElementById('invoices-tbody').innerHTML = invoices.map(inv=>{
    const g=guests.find(x=>x.id===inv.guestId)||{fname:'?',lname:''};
    return `<tr>
      <td><span style="font-family:'DM Mono',monospace;color:var(--gold);">${inv.id}</span></td>
      <td>${g.fname} ${g.lname}</td>
      <td><span style="color:var(--text2);">${inv.bookingId}</span></td>
      <td>Room ${(rooms.find(r=>r.id===inv.roomId)||{num:'?'}).num}</td>
      <td>₹${inv.roomAmt.toLocaleString()}</td>
      <td>₹${inv.tax.toLocaleString()}</td>
      <td style="color:var(--gold2);font-weight:700;">₹${inv.total.toLocaleString()}</td>
      <td><span class="badge badge-blue">${inv.method}</span></td>
      <td><span class="badge ${inv.status==='Paid'?'badge-green':'badge-orange'}">${inv.status}</span></td>
      <td><button class="btn btn-secondary btn-sm" onclick="toast('📄 Invoice ${inv.id} printed')">Print</button></td>
    </tr>`;
  }).join('');

  // Payments
  document.getElementById('payments-tbody').innerHTML = payments.map(p=>{
    const g=guests.find(x=>x.id===p.guestId)||{fname:'?',lname:''};
    return `<tr>
      <td><span style="font-family:'DM Mono',monospace;color:var(--purple);">${p.id}</span></td>
      <td>${p.bookingId}</td>
      <td>${g.fname} ${g.lname}</td>
      <td style="color:var(--gold2);font-weight:600;">₹${p.amount.toLocaleString()}</td>
      <td><span class="badge badge-blue">${p.method}</span></td>
      <td>${p.date}</td>
      <td><span class="badge ${p.status==='Paid'?'badge-green':'badge-orange'}">${p.status}</span></td>
    </tr>`;
  }).join('');
}

// ===========================
//  STAFF
// ===========================
function renderStaff(filter='') {
  const tbody = document.getElementById('staff-tbody');
  let list = staff;
  if(filter) list=staff.filter(s=>(s.fname+' '+s.lname).toLowerCase().includes(filter.toLowerCase())||s.role.toLowerCase().includes(filter.toLowerCase()));
  tbody.innerHTML = list.map(s=>`
    <tr>
      <td><span style="font-family:'DM Mono',monospace;color:var(--purple);">${s.id}</span></td>
      <td style="color:var(--text);font-weight:500;">${s.fname} ${s.lname}</td>
      <td>${roleBadge(s.role)}</td>
      <td style="color:var(--text2);">${s.dept}</td>
      <td>${s.phone}</td>
      <td style="color:var(--gold2);">₹${s.salary.toLocaleString()}</td>
      <td>${s.join}</td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="toast('👤 Viewing ${s.fname}\'s profile')">View</button>
        <button class="btn btn-danger btn-sm" onclick="deleteStaff('${s.id}')">Remove</button>
      </td>
    </tr>
  `).join('');
}

function roleBadge(r) {
  const map = {Admin:'badge-gold',Receptionist:'badge-green',Housekeeping:'badge-blue',Manager:'badge-purple',Chef:'badge-orange',Security:'badge-red'};
  return `<span class="badge ${map[r]||'badge-blue'}">${r}</span>`;
}

function filterStaff() { renderStaff(document.getElementById('staff-search').value); }

function addStaff() {
  const fname = document.getElementById('st-fname').value.trim();
  const lname = document.getElementById('st-lname').value.trim();
  if(!fname||!lname) { toast('⚠️ Name required'); return; }
  const s = {
    id:'ST'+String(nextStaffId++).padStart(3,'0'),
    fname, lname,
    role: document.getElementById('st-role').value,
    dept: document.getElementById('st-dept').value,
    phone: document.getElementById('st-phone').value,
    email: document.getElementById('st-email').value,
    salary: +document.getElementById('st-salary').value||25000,
    join: document.getElementById('st-join').value||new Date().toISOString().split('T')[0],
  };
  staff.push(s);
  closeModal('modal-add-staff');
  renderStaff();
  addAudit('Add Staff','Staff',`${fname} ${lname} (${s.role}) added`);
  toast(`✅ ${fname} ${lname} added to staff!`);
}

function deleteStaff(id) {
  staff = staff.filter(s=>s.id!==id);
  renderStaff();
  addAudit('Remove Staff','Staff',`Staff ${id} removed`);
  toast('🗑 Staff member removed');
}

// ===========================
//  HOUSEKEEPING
// ===========================
function renderHousekeeping() {
  const grid = document.getElementById('hk-room-grid');
  grid.innerHTML = rooms.map(r=>`
    <div class="room-card ${r.status}">
      <div class="room-number">${r.num}</div>
      <div class="room-type">${r.type}</div>
      <div style="margin:10px 0;">${statusBadge(r.status)}</div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
        <button class="btn btn-sm" style="background:rgba(62,207,142,0.1);color:var(--green);border:1px solid rgba(62,207,142,0.2);width:100%;" onclick="updateRoomStatus(${r.id},'available')">✓ Clean / Available</button>
        <button class="btn btn-sm" style="background:rgba(91,141,238,0.1);color:var(--blue);border:1px solid rgba(91,141,238,0.2);width:100%;" onclick="updateRoomStatus(${r.id},'cleaning')">🧹 Needs Cleaning</button>
        <button class="btn btn-sm" style="background:rgba(245,158,66,0.1);color:var(--orange);border:1px solid rgba(245,158,66,0.2);width:100%;" onclick="updateRoomStatus(${r.id},'maintenance')">🔧 Maintenance</button>
      </div>
    </div>
  `).join('');
}

// ===========================
//  REPORTS
// ===========================
function renderReports() {
  // Daily stats
  const totalRevenue = payments.reduce((s,p)=>s+p.amount,0);
  const totalBookings = bookings.length;
  const occupiedRooms = rooms.filter(r=>r.status==='booked').length;
  const occRate = Math.round(occupiedRooms/rooms.length*100);
  document.getElementById('daily-stats').innerHTML = `
    <div class="stat-card" style="--accent:var(--gold)"><div class="stat-label">Total Revenue</div><div class="stat-value text-gold">₹${(totalRevenue/1000).toFixed(1)}K</div></div>
    <div class="stat-card" style="--accent:var(--green)"><div class="stat-label">Total Bookings</div><div class="stat-value">${totalBookings}</div></div>
    <div class="stat-card" style="--accent:var(--blue)"><div class="stat-label">Occupancy Rate</div><div class="stat-value">${occRate}%</div></div>
    <div class="stat-card" style="--accent:var(--purple)"><div class="stat-label">Avg Stay Value</div><div class="stat-value">₹${totalBookings?Math.round(totalRevenue/totalBookings/1000)+'K':'0'}</div></div>
  `;
  document.getElementById('rev-stats').innerHTML = document.getElementById('daily-stats').innerHTML;

  // Daily report table
  document.getElementById('daily-tbody').innerHTML = bookings.map(b=>{
    const g=guests.find(x=>x.id===b.guestId)||{fname:'?',lname:''};
    const r=rooms.find(x=>x.id===b.roomId)||{num:'?',type:'?'};
    return `<tr>
      <td><span style="font-family:'DM Mono',monospace;color:var(--gold);">${b.id}</span></td>
      <td>${g.fname} ${g.lname}</td>
      <td>Room ${r.num}</td>
      <td>${r.type}</td>
      <td>${b.checkin}</td>
      <td>${b.checkout}</td>
      <td style="color:var(--gold2);">₹${b.amount.toLocaleString()}</td>
      <td>${bookingStatusBadge(b.status)}</td>
    </tr>`;
  }).join('');

  // Revenue bar chart
  const months = ['Oct','Nov','Dec','Jan','Feb','Mar'];
  const revData = [142000,188000,256000,193000,167000,totalRevenue||42000];
  const maxRev = Math.max(...revData);
  document.getElementById('revenue-chart').innerHTML = months.map((m,i)=>`
    <div class="chart-bar-row">
      <div class="chart-bar-label">${m} 2026</div>
      <div class="chart-bar-outer"><div class="chart-bar-inner" style="width:${Math.round(revData[i]/maxRev*100)}%;background:${i===5?'var(--gold)':'var(--gold2)33'};"></div></div>
      <div class="chart-bar-val">₹${(revData[i]/1000).toFixed(0)}K</div>
    </div>
  `).join('');

  // Util chart
  const types = ['Presidential','Suite','Deluxe','Double','Single'];
  const utils = [80,65,72,55,48];
  document.getElementById('util-chart').innerHTML = types.map((t,i)=>`
    <div class="chart-bar-row">
      <div class="chart-bar-label">${t}</div>
      <div class="chart-bar-outer"><div class="chart-bar-inner" style="width:${utils[i]}%;background:var(--blue);"></div></div>
      <div class="chart-bar-val">${utils[i]}%</div>
    </div>
  `).join('');

  // Audit
  document.getElementById('audit-tbody').innerHTML = auditLog.map(a=>`
    <tr>
      <td style="font-family:'DM Mono',monospace;font-size:12px;color:var(--text3);">${a.time}</td>
      <td><span class="badge badge-purple">${a.user}</span></td>
      <td style="color:var(--text);font-weight:500;">${a.action}</td>
      <td><span class="badge badge-blue">${a.module}</span></td>
      <td style="color:var(--text2);">${a.details}</td>
    </tr>
  `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text3);padding:20px;">No audit logs yet</td></tr>';
}

function exportReport() {
  const rows = [['Booking ID','Guest','Room','Check-in','Check-out','Amount','Status']];
  bookings.forEach(b=>{
    const g=guests.find(x=>x.id===b.guestId)||{fname:'?',lname:''};
    const r=rooms.find(x=>x.id===b.roomId)||{num:'?'};
    rows.push([b.id,`${g.fname} ${g.lname}`,`Room ${r.num}`,b.checkin,b.checkout,b.amount,b.status]);
  });
  const csv = rows.map(r=>r.join(',')).join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
  a.download = 'HMS_Report_'+new Date().toISOString().split('T')[0]+'.csv';
  a.click();
  toast('⬇ Report exported as CSV!');
  addAudit('Export Report','Reports','Daily booking report exported');
}

// ===========================
//  DASHBOARD
// ===========================
function updateDashboard() {
  document.getElementById('stat-available').textContent = rooms.filter(r=>r.status==='available').length;
  document.getElementById('stat-occupied').textContent = rooms.filter(r=>r.status==='booked').length;
  document.getElementById('stat-revenue').textContent = '₹'+payments.reduce((s,p)=>s+p.amount,0).toLocaleString();
  document.getElementById('stat-guests').textContent = guests.length;

  // Occupancy chart
  const types = ['Single','Double','Deluxe','Suite','Presidential'];
  const colors = ['var(--green)','var(--blue)','var(--gold)','var(--purple)','var(--red)'];
  document.getElementById('occupancy-chart').innerHTML = types.map((t,i)=>{
    const total = rooms.filter(r=>r.type===t).length;
    const booked = rooms.filter(r=>r.type===t&&r.status==='booked').length;
    const pct = total ? Math.round(booked/total*100) : 0;
    return `<div class="chart-bar-row">
      <div class="chart-bar-label">${t}</div>
      <div class="chart-bar-outer"><div class="chart-bar-inner" style="width:${pct}%;background:${colors[i]};"></div></div>
      <div class="chart-bar-val">${pct}%</div>
    </div>`;
  }).join('');

  // Recent activity
  document.getElementById('recent-activity').innerHTML = auditLog.slice(0,6).map(a=>`
    <div class="activity-item">
      <div class="activity-dot" style="background:var(--gold);"></div>
      <div>
        <div class="activity-text">${a.action}: ${a.details}</div>
        <div class="activity-time">${a.time} · ${a.user}</div>
      </div>
    </div>
  `).join('') || '<div style="color:var(--text3);font-size:13px;padding:12px 0;">No recent activity</div>';

  // Today check-ins
  const today = new Date().toISOString().split('T')[0];
  const todayIn = bookings.filter(b=>b.checkin===today);
  const todayOut = bookings.filter(b=>b.checkout===today);
  document.getElementById('checkin-count').textContent = todayIn.length;
  document.getElementById('checkout-count').textContent = todayOut.length;
  document.getElementById('today-checkins').innerHTML = todayIn.length ? todayIn.map(b=>{
    const g=guests.find(x=>x.id===b.guestId)||{fname:'?',lname:''};
    const r=rooms.find(x=>x.id===b.roomId)||{num:'?',type:'?'};
    return `<tr><td>${g.fname} ${g.lname}</td><td>Room ${r.num}</td><td>${r.type}</td><td>${bookingStatusBadge(b.status)}</td></tr>`;
  }).join('') : '<tr><td colspan="4" style="text-align:center;color:var(--text3);">No check-ins today</td></tr>';
  document.getElementById('today-checkouts').innerHTML = todayOut.length ? todayOut.map(b=>{
    const g=guests.find(x=>x.id===b.guestId)||{fname:'?',lname:''};
    const r=rooms.find(x=>x.id===b.roomId)||{num:'?'};
    return `<tr><td>${g.fname} ${g.lname}</td><td>Room ${r.num}</td><td style="color:var(--gold2);">₹${b.amount.toLocaleString()}</td><td>${bookingStatusBadge(b.status)}</td></tr>`;
  }).join('') : '<tr><td colspan="4" style="text-align:center;color:var(--text3);">No check-outs today</td></tr>';
}

function refreshData() {
  updateDashboard();
  renderRooms();
  renderGuests();
  renderBookings();
  renderStaff();
  renderBilling();
  toast('🔄 Data refreshed!');
}

function showLogout() {
  if(confirm('Log out of Hotel Management System?')) {
    document.getElementById('login-screen').style.display='flex';
    toast('👋 Logged out successfully');
  }
}

// ===========================
//  INIT
// ===========================
function initAll() {
  updateDashboard();
  renderRooms();
  renderGuests();
  renderBookings();
  renderCancelledBookings();
  renderStaff();
  renderBilling();
  populateNewBookingSelects();
  addAudit('System Init','System','Hotel Management System started');
}
