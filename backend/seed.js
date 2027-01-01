require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Block = require('./models/Block');
const Room = require('./models/Room');
const Resident = require('./models/Resident');
const Allocation = require('./models/Allocation');
const Complaint = require('./models/Complaint');
const ComplaintUpdate = require('./models/ComplaintUpdate');

const SEED_PASSWORD = 'Password@123';

const WARDENS = [
  { name: 'Dr. Arvind Sharma', email: 'warden1@lg4hostel.edu', rollNumber: 'WRD-101', role: 'warden' },
  { name: 'Prof. Kavita Deshmukh', email: 'warden2@lg4hostel.edu', rollNumber: 'WRD-102', role: 'warden' },
];

const MAINTENANCE_STAFF = [
  { name: 'Ramesh Verma', email: 'staff1@lg4hostel.edu', rollNumber: 'MNT-201', role: 'maintenance_staff' },
  { name: 'Suresh Yadav', email: 'staff2@lg4hostel.edu', rollNumber: 'MNT-202', role: 'maintenance_staff' },
  { name: 'Mahesh Nair', email: 'staff3@lg4hostel.edu', rollNumber: 'MNT-203', role: 'maintenance_staff' },
];

const RESIDENT_USERS = [
  { name: 'Aarav Kulkarni', email: 'aarav.k@lg4hostel.edu', rollNumber: '2024CS1001', roomPreference: 'Double AC', preferredBlock: 'Block A' },
  { name: 'Ananya Patel', email: 'ananya.p@lg4hostel.edu', rollNumber: '2024CS1002', roomPreference: 'Double Non-AC', preferredBlock: 'Block A' },
  { name: 'Rohan Reddy', email: 'rohan.r@lg4hostel.edu', rollNumber: '2024CS1003', roomPreference: 'Single AC', preferredBlock: 'Block C' },
  { name: 'Priya Menon', email: 'priya.m@lg4hostel.edu', rollNumber: '2024EC1004', roomPreference: 'Double AC', preferredBlock: 'Block B' },
  { name: 'Karan Mehta', email: 'karan.m@lg4hostel.edu', rollNumber: '2024EC1005', roomPreference: 'Double Non-AC', preferredBlock: 'Block A' },
  { name: 'Sneha Joshi', email: 'sneha.j@lg4hostel.edu', rollNumber: '2024ME1006', roomPreference: 'Triple Non-AC', preferredBlock: 'Block D' },
  { name: 'Siddharth Rao', email: 'siddharth.r@lg4hostel.edu', rollNumber: '2024CS1007', roomPreference: 'Single AC', preferredBlock: 'Block C' },
  { name: 'Meera Iyer', email: 'meera.i@lg4hostel.edu', rollNumber: '2024EE1008', roomPreference: 'Single Non-AC', preferredBlock: 'Block B' },
  { name: 'Vikram Das', email: 'vikram.d@lg4hostel.edu', rollNumber: '2024ME1009', roomPreference: 'Double Non-AC', preferredBlock: 'Block D' },
  { name: 'Divya Gupta', email: 'divya.g@lg4hostel.edu', rollNumber: '2024CS1010', roomPreference: 'Double AC', preferredBlock: 'Block B' },
  { name: 'Aditya Singh', email: 'aditya.s@lg4hostel.edu', rollNumber: '2024CE1011', roomPreference: 'Triple Non-AC', preferredBlock: 'Block D' },
  { name: 'Neha Bansal', email: 'neha.b@lg4hostel.edu', rollNumber: '2024EC1012', roomPreference: 'Double AC', preferredBlock: 'Block B' },
  { name: 'Rahul Tiwari', email: 'rahul.t@lg4hostel.edu', rollNumber: '2024CS1013', roomPreference: 'Single Non-AC', preferredBlock: 'Block A' },
  { name: 'Pooja Shetty', email: 'pooja.s@lg4hostel.edu', rollNumber: '2024IT1014', roomPreference: 'Double AC', preferredBlock: 'Block C' },
  { name: 'Nikhil Jain', email: 'nikhil.j@lg4hostel.edu', rollNumber: '2024ME1015', roomPreference: 'Double Non-AC', preferredBlock: 'Block A' },
  { name: 'Ishita Sen', email: 'ishita.s@lg4hostel.edu', rollNumber: '2024IT1016', roomPreference: 'Single AC', preferredBlock: 'Block C' },
  { name: 'Varun Kapoor', email: 'varun.k@lg4hostel.edu', rollNumber: '2024EE1017', roomPreference: 'Double Non-AC', preferredBlock: 'Block D' },
  { name: 'Tanvi Mishra', email: 'tanvi.m@lg4hostel.edu', rollNumber: '2024CE1018', roomPreference: 'Triple Non-AC', preferredBlock: 'Block D' },
  { name: 'Harsh Vardhan', email: 'harsh.v@lg4hostel.edu', rollNumber: '2024CS1019', roomPreference: 'Double AC', preferredBlock: 'Block B' },
  { name: 'Riya Chatterjee', email: 'riya.c@lg4hostel.edu', rollNumber: '2024EC1020', roomPreference: 'Single Non-AC', preferredBlock: 'Block C' },
];

const BLOCKS = [
  { name: 'Block A', description: 'First-Year & Sophomore Undergraduate Wing' },
  { name: 'Block B', description: 'Senior Undergraduate Wing' },
  { name: 'Block C', description: 'Postgraduate & AC Wing' },
  { name: 'Block D', description: 'Standard Multi-Sharing Wing' },
];

const ROOM_TEMPLATES = {
  'Block A': [
    { suffix: '101', type: 'Double Non-AC', capacity: 2 },
    { suffix: '102', type: 'Double Non-AC', capacity: 2 },
    { suffix: '103', type: 'Double AC', capacity: 2 },
    { suffix: '104', type: 'Single Non-AC', capacity: 1 },
    { suffix: '105', type: 'Double Non-AC', capacity: 2 },
    { suffix: '106', type: 'Triple Non-AC', capacity: 3 },
    { suffix: '107', type: 'Double AC', capacity: 2 },
    { suffix: '108', type: 'Single Non-AC', capacity: 1 },
    { suffix: '109', type: 'Double Non-AC', capacity: 2 },
    { suffix: '110', type: 'Single AC', capacity: 1 },
  ],
  'Block B': [
    { suffix: '201', type: 'Double AC', capacity: 2 },
    { suffix: '202', type: 'Double AC', capacity: 2 },
    { suffix: '203', type: 'Single Non-AC', capacity: 1 },
    { suffix: '204', type: 'Double Non-AC', capacity: 2 },
    { suffix: '205', type: 'Single AC', capacity: 1 },
    { suffix: '206', type: 'Double AC', capacity: 2 },
    { suffix: '207', type: 'Double Non-AC', capacity: 2 },
    { suffix: '208', type: 'Triple Non-AC', capacity: 3 },
    { suffix: '209', type: 'Single Non-AC', capacity: 1 },
    { suffix: '210', type: 'Double AC', capacity: 2 },
  ],
  'Block C': [
    { suffix: '301', type: 'Single AC', capacity: 1 },
    { suffix: '302', type: 'Single AC', capacity: 1 },
    { suffix: '303', type: 'Double AC', capacity: 2 },
    { suffix: '304', type: 'Double AC', capacity: 2 },
    { suffix: '305', type: 'Single Non-AC', capacity: 1 },
    { suffix: '306', type: 'Single AC', capacity: 1 },
    { suffix: '307', type: 'Double AC', capacity: 2 },
    { suffix: '308', type: 'Single AC', capacity: 1 },
    { suffix: '309', type: 'Double AC', capacity: 2 },
    { suffix: '310', type: 'Single Non-AC', capacity: 1 },
  ],
  'Block D': [
    { suffix: '401', type: 'Triple Non-AC', capacity: 3 },
    { suffix: '402', type: 'Triple Non-AC', capacity: 3 },
    { suffix: '403', type: 'Double Non-AC', capacity: 2 },
    { suffix: '404', type: 'Double Non-AC', capacity: 2 },
    { suffix: '405', type: 'Triple Non-AC', capacity: 3 },
    { suffix: '406', type: 'Double Non-AC', capacity: 2 },
    { suffix: '407', type: 'Single Non-AC', capacity: 1 },
    { suffix: '408', type: 'Triple Non-AC', capacity: 3 },
    { suffix: '409', type: 'Double Non-AC', capacity: 2 },
    { suffix: '410', type: 'Double AC', capacity: 2 },
  ],
};

// 15 active allocations mapped to specific rooms (never exceeding room capacity)
const ALLOCATION_PLAN = [
  { rollNumber: '2024CS1001', block: 'Block A', roomNumber: 'A-101', note: 'Regular semester allocation' },
  { rollNumber: '2024CS1002', block: 'Block A', roomNumber: 'A-101', note: 'Roommate match approved' },
  { rollNumber: '2024EC1005', block: 'Block A', roomNumber: 'A-102', note: 'First floor preference' },
  { rollNumber: '2024CS1013', block: 'Block A', roomNumber: 'A-104', note: 'Single room allotment' },
  { rollNumber: '2024ME1015', block: 'Block A', roomNumber: 'A-105', note: 'Regular allocation' },
  { rollNumber: '2024EC1004', block: 'Block B', roomNumber: 'B-201', note: 'AC wing allotment' },
  { rollNumber: '2024CS1010', block: 'Block B', roomNumber: 'B-201', note: 'Roommate match approved' },
  { rollNumber: '2024EC1012', block: 'Block B', roomNumber: 'B-202', note: 'AC wing preference' },
  { rollNumber: '2024EE1008', block: 'Block B', roomNumber: 'B-203', note: 'Quiet study wing' },
  { rollNumber: '2024CS1003', block: 'Block C', roomNumber: 'C-301', note: 'PG AC single allotment' },
  { rollNumber: '2024CS1007', block: 'Block C', roomNumber: 'C-302', note: 'Single AC allotment' },
  { rollNumber: '2024IT1014', block: 'Block C', roomNumber: 'C-303', note: 'AC double allotment' },
  { rollNumber: '2024ME1006', block: 'Block D', roomNumber: 'D-401', note: 'Triple sharing wing' },
  { rollNumber: '2024CE1011', block: 'Block D', roomNumber: 'D-401', note: 'Triple sharing wing' },
  { rollNumber: '2024ME1009', block: 'Block D', roomNumber: 'D-403', note: 'Regular allocation' },
];

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const COMPLAINT_SEEDS = [
  {
    rollNumber: '2024CS1001',
    title: 'Ceiling fan making rattling noise',
    description: 'The ceiling fan in A-101 rattles loudly at speed 3 and above, especially at night.',
    block: 'Block A',
    roomNumber: 'A-101',
    category: 'Electrical',
    priority: 'High',
    status: 'In Progress',
    createdAt: daysAgo(3),
    staffIdx: 0,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 3, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'In Progress', remark: 'Electrician inspected bearing; replacement scheduled', daysAgo: 2, actor: 'staff' },
    ],
  },
  {
    rollNumber: '2024CS1002',
    title: 'Study table lamp socket loose',
    description: 'Wall power outlet near the left study table in A-101 does not hold plugs firmly.',
    block: 'Block A',
    roomNumber: 'A-101',
    category: 'Electrical',
    priority: 'Medium',
    status: 'Open',
    createdAt: daysAgo(1),
    staffIdx: 0,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 1, actor: 'resident' },
    ],
  },
  {
    rollNumber: '2024EC1004',
    title: 'Washbasin tap dripping continuously',
    description: 'The cold-water tap inside the B-201 attached washroom leaks steadily even when closed.',
    block: 'Block B',
    roomNumber: 'B-201',
    category: 'Plumbing',
    priority: 'Medium',
    status: 'Resolved',
    createdAt: daysAgo(7),
    staffIdx: 1,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 7, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'In Progress', remark: 'Plumber dispatched with new washer kit', daysAgo: 6, actor: 'staff' },
      { oldStatus: 'In Progress', newStatus: 'Resolved', remark: 'Washer replaced and leak stopped', daysAgo: 5, actor: 'staff' },
    ],
  },
  {
    rollNumber: '2024CS1003',
    title: 'Wi-Fi router disconnecting frequently',
    description: 'Access point outside C-301 drops connection every 20 minutes during evening peak hours.',
    block: 'Block C',
    roomNumber: 'C-301',
    category: 'Internet',
    priority: 'Urgent',
    status: 'In Progress',
    createdAt: daysAgo(2),
    staffIdx: 2,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 2, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'In Progress', remark: 'Network team testing uplink switch port', daysAgo: 1, actor: 'staff' },
    ],
  },
  {
    rollNumber: '2024EC1005',
    title: 'Wardrobe door hinge broken',
    description: 'Left door of the steel wardrobe in A-102 is hanging off its bottom hinge.',
    block: 'Block A',
    roomNumber: 'A-102',
    category: 'Furniture',
    priority: 'Low',
    status: 'Closed',
    createdAt: daysAgo(12),
    staffIdx: 2,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 12, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'Resolved', remark: 'Carpenter welded and aligned new hinge', daysAgo: 10, actor: 'staff' },
      { oldStatus: 'Resolved', newStatus: 'Closed', remark: 'Verified with resident and closed', daysAgo: 9, actor: 'warden' },
    ],
  },
  {
    rollNumber: '2024ME1006',
    title: 'Corridor needs deep cleaning',
    description: 'Dust and mud footprints accumulated along the D-401 corridor after morning rain.',
    block: 'Block D',
    roomNumber: 'D-401',
    category: 'Cleaning',
    priority: 'Low',
    status: 'Resolved',
    createdAt: daysAgo(5),
    staffIdx: 2,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 5, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'Resolved', remark: 'Housekeeping mopped and sanitized corridor', daysAgo: 4, actor: 'staff' },
    ],
  },
  {
    rollNumber: '2024CS1007',
    title: 'AC cooling not working properly',
    description: 'Split AC in C-302 blows only ambient air even when set to 20 degrees Celsius.',
    block: 'Block C',
    roomNumber: 'C-302',
    category: 'Electrical',
    priority: 'Urgent',
    status: 'Open',
    createdAt: daysAgo(1),
    staffIdx: 0,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 1, actor: 'resident' },
    ],
  },
  {
    rollNumber: '2024EE1008',
    title: 'Wooden study chair leg wobbly',
    description: 'Front right leg of the study chair in B-203 is loose and unsafe to sit on.',
    block: 'Block B',
    roomNumber: 'B-203',
    category: 'Furniture',
    priority: 'Medium',
    status: 'Open',
    createdAt: daysAgo(4),
    staffIdx: 2,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 4, actor: 'resident' },
    ],
  },
  {
    rollNumber: '2024CS1010',
    title: 'Shower head low water pressure',
    description: 'Water pressure from the shower in B-201 bathroom dropped sharply since yesterday.',
    block: 'Block B',
    roomNumber: 'B-201',
    category: 'Plumbing',
    priority: 'High',
    status: 'In Progress',
    createdAt: daysAgo(2),
    staffIdx: 1,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 2, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'In Progress', remark: 'Checking overhead tank valve and shower filter', daysAgo: 1, actor: 'staff' },
    ],
  },
  {
    rollNumber: '2024CE1011',
    title: 'Room dustbin not emptied',
    description: 'Common waste bin outside D-401 has not been cleared for two days.',
    block: 'Block D',
    roomNumber: 'D-401',
    category: 'Cleaning',
    priority: 'Medium',
    status: 'Closed',
    createdAt: daysAgo(10),
    staffIdx: 2,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 10, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'Resolved', remark: 'Bin emptied and liner replaced', daysAgo: 9, actor: 'staff' },
      { oldStatus: 'Resolved', newStatus: 'Closed', remark: 'Confirmed clean during warden round', daysAgo: 8, actor: 'warden' },
    ],
  },
  {
    rollNumber: '2024EC1012',
    title: 'LAN wall port not detecting cable',
    description: 'Ethernet port in B-202 shows no link light when connected to laptop.',
    block: 'Block B',
    roomNumber: 'B-202',
    category: 'Internet',
    priority: 'High',
    status: 'Open',
    createdAt: daysAgo(2),
    staffIdx: 2,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 2, actor: 'resident' },
    ],
  },
  {
    rollNumber: '2024CS1013',
    title: 'LED tubelight flickering',
    description: 'Primary tube light in A-104 flickers continuously after being switched on.',
    block: 'Block A',
    roomNumber: 'A-104',
    category: 'Electrical',
    priority: 'Low',
    status: 'Resolved',
    createdAt: daysAgo(8),
    staffIdx: 0,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 8, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'Resolved', remark: 'Replaced 20W LED batten', daysAgo: 6, actor: 'staff' },
    ],
  },
  {
    rollNumber: '2024IT1014',
    title: 'Drainage smell in bathroom',
    description: 'Floor drain in C-303 bathroom emits a foul odor in the morning.',
    block: 'Block C',
    roomNumber: 'C-303',
    category: 'Cleaning',
    priority: 'High',
    status: 'In Progress',
    createdAt: daysAgo(3),
    staffIdx: 1,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 3, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'In Progress', remark: 'Trap cleaning and disinfectant treatment underway', daysAgo: 1, actor: 'staff' },
    ],
  },
  {
    rollNumber: '2024ME1015',
    title: 'Mattress frame slat cracked',
    description: 'One wooden support slat under the cot in A-105 is cracked.',
    block: 'Block A',
    roomNumber: 'A-105',
    category: 'Furniture',
    priority: 'Medium',
    status: 'Closed',
    createdAt: daysAgo(15),
    staffIdx: 2,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 15, actor: 'resident' },
      { oldStatus: 'Open', newStatus: 'In Progress', remark: 'Replacement timber slat ordered', daysAgo: 13, actor: 'staff' },
      { oldStatus: 'In Progress', newStatus: 'Resolved', remark: 'Broken slat replaced with reinforced beam', daysAgo: 12, actor: 'staff' },
      { oldStatus: 'Resolved', newStatus: 'Closed', remark: 'Resident confirmed sturdy repair', daysAgo: 11, actor: 'warden' },
    ],
  },
  {
    rollNumber: '2024ME1009',
    title: 'Blocked sink drain pipe',
    description: 'Water drains very slowly from the utility sink near D-403.',
    block: 'Block D',
    roomNumber: 'D-403',
    category: 'Plumbing',
    priority: 'Urgent',
    status: 'Open',
    createdAt: daysAgo(1),
    staffIdx: 1,
    updates: [
      { oldStatus: null, newStatus: 'Open', remark: 'Complaint registered', daysAgo: 1, actor: 'resident' },
    ],
  },
];

async function upsertUser({ name, email, rollNumber, role }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return existing;
  return User.create({
    name,
    email: email.toLowerCase(),
    password: SEED_PASSWORD,
    rollNumber,
    role,
  });
}

async function seed() {
  await connectDB();
  if (mongoose.connection.readyState !== 1) {
    console.error('Cannot run seed script: MongoDB is not connected.');
    process.exit(1);
  }

  console.log('Seeding LG 4 Hostel Management data (idempotent mode)...');

  // 1. Seed Users (2 Wardens, 3 Maintenance Staff, 20 Residents)
  const wardenDocs = [];
  for (const w of WARDENS) {
    wardenDocs.push(await upsertUser(w));
  }

  const staffDocs = [];
  for (const s of MAINTENANCE_STAFF) {
    staffDocs.push(await upsertUser(s));
  }

  const residentUserByRoll = {};
  const residentByRoll = {};

  for (const r of RESIDENT_USERS) {
    const userDoc = await upsertUser({
      name: r.name,
      email: r.email,
      rollNumber: r.rollNumber,
      role: 'resident',
    });
    residentUserByRoll[r.rollNumber] = userDoc;

    let resDoc = await Resident.findOne({
      $or: [{ rollNumber: r.rollNumber }, { email: r.email.toLowerCase() }],
    });

    if (!resDoc) {
      resDoc = await Resident.create({
        user: userDoc._id,
        name: r.name,
        email: r.email.toLowerCase(),
        rollNumber: r.rollNumber,
        roomPreference: r.roomPreference,
        preferredBlock: r.preferredBlock,
        notes: 'Seeded resident profile',
        isAllocated: false,
      });
    } else if (!resDoc.user) {
      resDoc.user = userDoc._id;
      await resDoc.save();
    }

    residentByRoll[r.rollNumber] = resDoc;
  }

  // 2. Seed Blocks (4 blocks)
  for (const b of BLOCKS) {
    const existing = await Block.findOne({ name: b.name });
    if (!existing) {
      await Block.create(b);
    }
  }

  // 3. Seed Rooms (40 rooms across 4 blocks)
  const roomByKey = {};
  for (const [blockName, templates] of Object.entries(ROOM_TEMPLATES)) {
    const prefix = blockName.split(' ')[1];
    for (const t of templates) {
      const roomNumber = `${prefix}-${t.suffix}`;
      let roomDoc = await Room.findOne({ block: blockName, roomNumber });
      if (!roomDoc) {
        roomDoc = await Room.create({
          block: blockName,
          roomNumber,
          type: t.type,
          capacity: t.capacity,
          occupancy: 0,
        });
      }
      roomByKey[`${blockName}|${roomNumber}`] = roomDoc;
    }
  }

  // 4. Seed Allocations (15 active allocations)
  const primaryWarden = wardenDocs[0];
  for (const plan of ALLOCATION_PLAN) {
    const residentDoc = residentByRoll[plan.rollNumber];
    const roomDoc = roomByKey[`${plan.block}|${plan.roomNumber}`];
    if (!residentDoc || !roomDoc) continue;

    const existingActive = await Allocation.findOne({
      resident: residentDoc._id,
      status: 'Active',
    });
    if (existingActive) continue;

    const activeInRoom = await Allocation.countDocuments({
      room: roomDoc._id,
      status: 'Active',
    });
    if (activeInRoom >= roomDoc.capacity) continue;

    await Allocation.create({
      resident: residentDoc._id,
      room: roomDoc._id,
      allocatedBy: primaryWarden._id,
      note: plan.note,
      status: 'Active',
      allocatedAt: daysAgo(Math.floor(Math.random() * 20) + 5),
    });
  }

  // 5. Recalculate Room Occupancy, Room Status & Resident isAllocated strictly from active allocations
  const allRooms = await Room.find({});
  for (const room of allRooms) {
    const activeCount = await Allocation.countDocuments({
      room: room._id,
      status: 'Active',
    });
    room.occupancy = Math.min(activeCount, room.capacity);
    await room.save(); // pre-save hook keeps status accurate ('Full' vs 'Available')
  }

  const activeAllocations = await Allocation.find({ status: 'Active' }).select('resident');
  const allocatedResidentIds = new Set(activeAllocations.map((a) => a.resident.toString()));
  const allResidents = await Resident.find({});
  for (const resident of allResidents) {
    const shouldBeAllocated = allocatedResidentIds.has(resident._id.toString());
    if (resident.isAllocated !== shouldBeAllocated) {
      resident.isAllocated = shouldBeAllocated;
      await resident.save();
    }
  }

  // 6. Seed Complaints (15) & ComplaintUpdates
  for (const c of COMPLAINT_SEEDS) {
    const residentUser = residentUserByRoll[c.rollNumber];
    if (!residentUser) continue;

    let complaintDoc = await Complaint.findOne({
      title: c.title,
      block: c.block,
      roomNumber: c.roomNumber,
      reportedBy: residentUser._id,
    });

    if (!complaintDoc) {
      complaintDoc = await Complaint.create({
        title: c.title,
        description: c.description,
        block: c.block,
        roomNumber: c.roomNumber,
        category: c.category,
        priority: c.priority,
        status: c.status,
        reportedBy: residentUser._id,
      });

      await Complaint.collection.updateOne(
        { _id: complaintDoc._id },
        { $set: { createdAt: c.createdAt, updatedAt: c.createdAt } }
      );
    }

    const existingUpdateCount = await ComplaintUpdate.countDocuments({
      complaint: complaintDoc._id,
    });
    if (existingUpdateCount === 0) {
      for (const upd of c.updates) {
        let actorDoc = residentUser;
        if (upd.actor === 'staff') {
          actorDoc = staffDocs[c.staffIdx % staffDocs.length];
        } else if (upd.actor === 'warden') {
          actorDoc = primaryWarden;
        }

        const ts = daysAgo(upd.daysAgo);
        const updDoc = await ComplaintUpdate.create({
          complaint: complaintDoc._id,
          updatedBy: actorDoc._id,
          oldStatus: upd.oldStatus,
          newStatus: upd.newStatus,
          remark: upd.remark,
        });

        await ComplaintUpdate.collection.updateOne(
          { _id: updDoc._id },
          { $set: { createdAt: ts, updatedAt: ts } }
        );
      }
    }
  }

  // 7. Print Final Collection Counts
  const counts = {
    users: await User.countDocuments(),
    blocks: await Block.countDocuments(),
    rooms: await Room.countDocuments(),
    residents: await Resident.countDocuments(),
    allocations: await Allocation.countDocuments({ status: 'Active' }),
    complaints: await Complaint.countDocuments(),
    complaintupdates: await ComplaintUpdate.countDocuments(),
  };

  console.log('Seed completed! Collection counts:', JSON.stringify(counts, null, 2));
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
