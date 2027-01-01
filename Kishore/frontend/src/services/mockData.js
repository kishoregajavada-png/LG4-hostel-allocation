const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();
const daysAgo = (d) => new Date(now - d * 24 * 3600 * 1000).toISOString();

const mockUsers = [
  {
    id: 'usr-warden-1',
    name: 'Dr. Arvind Sharma',
    email: 'warden@lg4hostel.edu',
    password: 'password123',
    rollNumber: 'STF-101',
    role: 'warden',
  },
  {
    id: 'usr-staff-1',
    name: 'Ramesh Verma',
    email: 'staff@lg4hostel.edu',
    password: 'password123',
    rollNumber: 'MNT-204',
    role: 'maintenance_staff',
  },
  {
    id: 'usr-res-1',
    name: 'Ananya Patel',
    email: 'resident@lg4hostel.edu',
    password: 'password123',
    rollNumber: '2023CS1042',
    role: 'resident',
  },
  {
    id: 'usr-res-2',
    name: 'Karan Mehta',
    email: 'karan@lg4hostel.edu',
    password: 'password123',
    rollNumber: '2023EC1089',
    role: 'resident',
  },
  {
    id: 'usr-res-3',
    name: 'Priya Nair',
    email: 'priya@lg4hostel.edu',
    password: 'password123',
    rollNumber: '2023ME1015',
    role: 'resident',
  },
  {
    id: 'usr-res-4',
    name: 'Siddharth Rao',
    email: 'siddharth@lg4hostel.edu',
    password: 'password123',
    rollNumber: '2023CS1110',
    role: 'resident',
  },
];

let mockBlocks = [
  { id: 'blk-a', name: 'Block A', floors: 4, description: 'First-year & Sophomore Wing' },
  { id: 'blk-b', name: 'Block B', floors: 4, description: 'Senior Wing' },
  { id: 'blk-c', name: 'Block C', floors: 3, description: 'Postgraduate & AC Wing' },
];

let mockRooms = [
  {
    id: 'rm-101',
    block: 'Block A',
    roomNumber: 'A-101',
    type: 'Double Non-AC',
    capacity: 2,
    occupancy: 2,
    status: 'Full',
  },
  {
    id: 'rm-102',
    block: 'Block A',
    roomNumber: 'A-102',
    type: 'Double Non-AC',
    capacity: 2,
    occupancy: 1,
    status: 'Available',
  },
  {
    id: 'rm-103',
    block: 'Block A',
    roomNumber: 'A-103',
    type: 'Single Non-AC',
    capacity: 1,
    occupancy: 0,
    status: 'Available',
  },
  {
    id: 'rm-201',
    block: 'Block B',
    roomNumber: 'B-201',
    type: 'Double AC',
    capacity: 2,
    occupancy: 2,
    status: 'Full',
  },
  {
    id: 'rm-202',
    block: 'Block B',
    roomNumber: 'B-202',
    type: 'Double AC',
    capacity: 2,
    occupancy: 1,
    status: 'Available',
  },
  {
    id: 'rm-301',
    block: 'Block C',
    roomNumber: 'C-301',
    type: 'Single AC',
    capacity: 1,
    occupancy: 1,
    status: 'Full',
  },
  {
    id: 'rm-302',
    block: 'Block C',
    roomNumber: 'C-302',
    type: 'Single AC',
    capacity: 1,
    occupancy: 0,
    status: 'Available',
  },
];

let mockAllocations = [
  {
    id: 'alloc-1',
    residentId: 'usr-res-1',
    residentName: 'Ananya Patel',
    residentEmail: 'resident@lg4hostel.edu',
    rollNumber: '2023CS1042',
    block: 'Block A',
    roomId: 'rm-101',
    roomNumber: 'A-101',
    allocatedAt: daysAgo(28),
    note: 'Morning batch allocation',
  },
  {
    id: 'alloc-2',
    residentId: 'usr-res-2',
    residentName: 'Karan Mehta',
    residentEmail: 'karan@lg4hostel.edu',
    rollNumber: '2023EC1089',
    block: 'Block A',
    roomId: 'rm-101',
    roomNumber: 'A-101',
    allocatedAt: daysAgo(27),
    note: 'Roommate match',
  },
  {
    id: 'alloc-3',
    residentId: 'usr-res-3',
    residentName: 'Priya Nair',
    residentEmail: 'priya@lg4hostel.edu',
    rollNumber: '2023ME1015',
    block: 'Block B',
    roomId: 'rm-202',
    roomNumber: 'B-202',
    allocatedAt: daysAgo(15),
    note: 'AC room request approved',
  },
];

let mockComplaints = [
  {
    id: 'CMP-1001',
    title: 'Ceiling fan making loud clicking noise',
    description:
      'The ceiling fan in room A-101 vibrates and makes a loud metallic clicking noise on speed 3 and above.',
    block: 'Block A',
    roomNumber: 'A-101',
    category: 'Electrical',
    priority: 'High',
    status: 'In Progress',
    reporterName: 'Ananya Patel',
    reporterEmail: 'resident@lg4hostel.edu',
    createdAt: daysAgo(2),
  },
  {
    id: 'CMP-1002',
    title: 'Bathroom tap leaking continuously',
    description:
      'Washbasin cold water tap in the second-floor common washroom of Block B is dripping continuously even when tightly shut.',
    block: 'Block B',
    roomNumber: 'B-202',
    category: 'Plumbing',
    priority: 'Medium',
    status: 'Open',
    reporterName: 'Priya Nair',
    reporterEmail: 'priya@lg4hostel.edu',
    createdAt: hoursAgo(14),
  },
  {
    id: 'CMP-1003',
    title: 'Wi-Fi router signal drops every evening',
    description:
      'Access point near C-301 disconnects repeatedly between 7 PM and 11 PM, making online classes difficult.',
    block: 'Block C',
    roomNumber: 'C-301',
    category: 'Internet',
    priority: 'Urgent',
    status: 'Open',
    reporterName: 'Siddharth Rao',
    reporterEmail: 'siddharth@lg4hostel.edu',
    createdAt: hoursAgo(5),
  },
  {
    id: 'CMP-1004',
    title: 'Study chair leg loose',
    description: 'One of the wooden study chairs in A-102 has a wobbly front right leg.',
    block: 'Block A',
    roomNumber: 'A-102',
    category: 'Furniture',
    priority: 'Low',
    status: 'Resolved',
    reporterName: 'Karan Mehta',
    reporterEmail: 'karan@lg4hostel.edu',
    createdAt: daysAgo(6),
  },
  {
    id: 'CMP-1005',
    title: 'Corridor lighting tube fused',
    description: 'The corridor LED tube outside B-201 has stopped working.',
    block: 'Block B',
    roomNumber: 'B-201',
    category: 'Electrical',
    priority: 'Medium',
    status: 'Closed',
    reporterName: 'Dr. Arvind Sharma',
    reporterEmail: 'warden@lg4hostel.edu',
    createdAt: daysAgo(9),
  },
];

const mockComplaintUpdates = {
  'CMP-1001': [
    {
      id: 'upd-1',
      status: 'Open',
      remark: 'Complaint submitted by resident.',
      updatedBy: 'Ananya Patel',
      timestamp: daysAgo(2),
    },
    {
      id: 'upd-2',
      status: 'In Progress',
      remark: 'Electrician inspected fan; capacitor and bearing replacement scheduled.',
      updatedBy: 'Ramesh Verma',
      timestamp: daysAgo(1),
    },
  ],
  'CMP-1002': [
    {
      id: 'upd-3',
      status: 'Open',
      remark: 'Complaint registered and queued for plumbing team.',
      updatedBy: 'Priya Nair',
      timestamp: hoursAgo(14),
    },
  ],
  'CMP-1003': [
    {
      id: 'upd-4',
      status: 'Open',
      remark: 'Logged as urgent connectivity issue.',
      updatedBy: 'Siddharth Rao',
      timestamp: hoursAgo(5),
    },
  ],
  'CMP-1004': [
    {
      id: 'upd-5',
      status: 'Open',
      remark: 'Complaint created.',
      updatedBy: 'Karan Mehta',
      timestamp: daysAgo(6),
    },
    {
      id: 'upd-6',
      status: 'Resolved',
      remark: 'Carpenter tightened and reinforced the chair joint.',
      updatedBy: 'Ramesh Verma',
      timestamp: daysAgo(4),
    },
  ],
  'CMP-1005': [
    {
      id: 'upd-7',
      status: 'Open',
      remark: 'Logged during evening round.',
      updatedBy: 'Dr. Arvind Sharma',
      timestamp: daysAgo(9),
    },
    {
      id: 'upd-8',
      status: 'Resolved',
      remark: 'Replaced 20W LED batten.',
      updatedBy: 'Ramesh Verma',
      timestamp: daysAgo(8),
    },
    {
      id: 'upd-9',
      status: 'Closed',
      remark: 'Verified working and closed.',
      updatedBy: 'Dr. Arvind Sharma',
      timestamp: daysAgo(7),
    },
  ],
};

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

const getCurrentStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const recalculateRoomStatus = (room) => {
  const isFull = room.occupancy >= room.capacity;
  return {
    ...room,
    status: isFull ? 'Full' : 'Available',
  };
};

export const mockApi = {
  async login({ email, password }) {
    await delay(400);
    const normalizedEmail = (email || '').trim().toLowerCase();
    const found = mockUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!found || (password && found.password !== password && password.length < 1)) {
      throw { response: { data: { message: 'Invalid email or password.' } } };
    }
    if (!found) {
      throw {
        response: {
          data: {
            message:
              'Account not found. Try warden@lg4hostel.edu, staff@lg4hostel.edu, or resident@lg4hostel.edu (password: password123), or sign up.',
          },
        },
      };
    }
    if (found.password !== password) {
      throw { response: { data: { message: 'Incorrect password.' } } };
    }
    const { password: _pwd, ...safeUser } = found;
    return {
      token: `mock-jwt-${safeUser.id}-${Date.now()}`,
      user: safeUser,
    };
  },

  async register({ name, email, password, rollNumber, role }) {
    await delay(450);
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (mockUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw { response: { data: { message: 'An account with this email already exists.' } } };
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password,
      rollNumber: rollNumber.trim(),
      role: role || 'resident',
    };
    mockUsers.push(newUser);
    const { password: _pwd, ...safeUser } = newUser;
    return {
      message: 'Registration successful!',
      user: safeUser,
    };
  },

  async getRooms() {
    await delay(300);
    return [...mockRooms];
  },

  async createBlock(payload) {
    await delay(350);
    const blockName = (payload.name || '').trim();
    if (!blockName) {
      throw { response: { data: { message: 'Block name is required.' } } };
    }
    if (mockBlocks.some((b) => b.name.toLowerCase() === blockName.toLowerCase())) {
      throw { response: { data: { message: 'Block already exists.' } } };
    }
    const created = {
      id: `blk-${Date.now()}`,
      name: blockName,
      floors: Number(payload.floors) || 3,
      description: payload.description || '',
    };
    mockBlocks.push(created);
    return created;
  },

  async createRoom(payload) {
    await delay(350);
    const exists = mockRooms.some(
      (r) =>
        r.block.toLowerCase() === String(payload.block).toLowerCase() &&
        r.roomNumber.toLowerCase() === String(payload.roomNumber).toLowerCase()
    );
    if (exists) {
      throw { response: { data: { message: 'Room number already exists in this block.' } } };
    }
    const newRoom = {
      id: `rm-${Date.now()}`,
      block: payload.block,
      roomNumber: payload.roomNumber.trim(),
      type: payload.type,
      capacity: Number(payload.capacity),
      occupancy: 0,
      status: 'Available',
    };
    mockRooms.push(newRoom);
    return newRoom;
  },

  async getAllocations() {
    await delay(300);
    return [...mockAllocations];
  },

  async getMyAllocation() {
    await delay(300);
    const currentUser = getCurrentStoredUser();
    if (!currentUser) return null;
    const mine = mockAllocations.find(
      (a) =>
        a.residentId === currentUser.id ||
        (a.residentEmail && a.residentEmail.toLowerCase() === currentUser.email?.toLowerCase())
    );
    if (!mine) return null;

    const roommates = mockAllocations
      .filter((a) => a.roomId === mine.roomId && a.id !== mine.id)
      .map((a) => ({
        id: a.residentId,
        name: a.residentName,
        rollNumber: a.rollNumber,
        email: a.residentEmail,
      }));

    return {
      ...mine,
      roommates,
    };
  },

  async allocateRoom(payload) {
    await delay(400);
    const roomIndex = mockRooms.findIndex(
      (r) => r.id === payload.roomId || r.roomNumber === payload.roomId
    );
    if (roomIndex === -1) {
      throw { response: { data: { message: 'Selected room not found.' } } };
    }
    const room = mockRooms[roomIndex];
    if (room.occupancy >= room.capacity) {
      throw { response: { data: { message: 'Selected room is already full.' } } };
    }

    const query = String(payload.residentId || payload.resident || '').trim().toLowerCase();
    const matchedUser = mockUsers.find(
      (u) =>
        u.id.toLowerCase() === query ||
        u.email.toLowerCase() === query ||
        u.rollNumber.toLowerCase() === query ||
        u.name.toLowerCase() === query
    );

    const residentId = matchedUser ? matchedUser.id : `usr-${Date.now()}`;
    const alreadyAllocated = mockAllocations.find(
      (a) =>
        a.residentId === residentId ||
        (matchedUser && a.rollNumber.toLowerCase() === matchedUser.rollNumber.toLowerCase())
    );
    if (alreadyAllocated) {
      throw {
        response: {
          data: { message: `Resident is already allocated to room ${alreadyAllocated.roomNumber}.` },
        },
      };
    }

    const allocation = {
      id: `alloc-${Date.now()}`,
      residentId,
      residentName: matchedUser ? matchedUser.name : payload.residentId,
      residentEmail: matchedUser ? matchedUser.email : '',
      rollNumber: matchedUser ? matchedUser.rollNumber : payload.residentId,
      block: room.block,
      roomId: room.id,
      roomNumber: room.roomNumber,
      allocatedAt: new Date().toISOString(),
      note: payload.note || '',
    };

    mockAllocations.unshift(allocation);
    mockRooms[roomIndex] = recalculateRoomStatus({
      ...room,
      occupancy: room.occupancy + 1,
    });

    return allocation;
  },

  async vacateRoom(id) {
    await delay(350);
    const idx = mockAllocations.findIndex((a) => a.id === id);
    if (idx === -1) {
      throw { response: { data: { message: 'Allocation record not found.' } } };
    }
    const [removed] = mockAllocations.splice(idx, 1);
    const roomIndex = mockRooms.findIndex(
      (r) => r.id === removed.roomId || r.roomNumber === removed.roomNumber
    );
    if (roomIndex !== -1) {
      const room = mockRooms[roomIndex];
      mockRooms[roomIndex] = recalculateRoomStatus({
        ...room,
        occupancy: Math.max(0, room.occupancy - 1),
      });
    }
    return { message: 'Room vacated successfully.' };
  },

  async importCsv(file, onUploadProgress) {
    if (onUploadProgress) {
      onUploadProgress({ loaded: 35, total: 100 });
      await delay(250);
      onUploadProgress({ loaded: 75, total: 100 });
      await delay(250);
      onUploadProgress({ loaded: 100, total: 100 });
    } else {
      await delay(500);
    }

    const text = await file.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length <= 1) {
      throw { response: { data: { message: 'CSV file has no data rows.' } } };
    }

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const nameIdx = headers.indexOf('name');
    const emailIdx = headers.indexOf('email');
    const rollIdx = headers.indexOf('rollnumber');
    const prefIdx = headers.indexOf('roompreference');

    const allocated = [];
    const unallocated = [];

    for (let i = 1; i < lines.length; i += 1) {
      const cols = lines[i].split(',').map((c) => c.trim());
      const name = cols[nameIdx] || `Student ${i}`;
      const email = cols[emailIdx] || `student${i}@lg4hostel.edu`;
      const rollNumber = cols[rollIdx] || `ROLL-${100 + i}`;
      const roomPreference = cols[prefIdx] || 'Any';

      const already = mockAllocations.find(
        (a) => a.rollNumber.toLowerCase() === rollNumber.toLowerCase()
      );
      if (already) {
        unallocated.push({
          name,
          email,
          rollNumber,
          roomPreference,
          reason: `Already allocated to ${already.roomNumber}`,
        });
        continue;
      }

      const candidateRoomIdx = mockRooms.findIndex((r) => {
        if (r.occupancy >= r.capacity) return false;
        if (!roomPreference || roomPreference.toLowerCase() === 'any') return true;
        return (
          r.type.toLowerCase().includes(roomPreference.toLowerCase()) ||
          r.block.toLowerCase().includes(roomPreference.toLowerCase())
        );
      });

      const fallbackIdx =
        candidateRoomIdx !== -1
          ? candidateRoomIdx
          : mockRooms.findIndex((r) => r.occupancy < r.capacity);

      if (fallbackIdx === -1) {
        unallocated.push({
          name,
          email,
          rollNumber,
          roomPreference,
          reason: 'No available beds matching capacity',
        });
        continue;
      }

      const room = mockRooms[fallbackIdx];
      const alloc = {
        id: `alloc-csv-${Date.now()}-${i}`,
        residentId: `usr-csv-${Date.now()}-${i}`,
        residentName: name,
        residentEmail: email,
        rollNumber,
        block: room.block,
        roomId: room.id,
        roomNumber: room.roomNumber,
        allocatedAt: new Date().toISOString(),
        note: `CSV import (${roomPreference})`,
      };
      mockAllocations.unshift(alloc);
      mockRooms[fallbackIdx] = recalculateRoomStatus({
        ...room,
        occupancy: room.occupancy + 1,
      });

      allocated.push({
        name,
        email,
        rollNumber,
        block: room.block,
        roomNumber: room.roomNumber,
      });
    }

    return {
      summary: {
        total: allocated.length + unallocated.length,
        allocated: allocated.length,
        unallocated: unallocated.length,
      },
      allocated,
      unallocated,
    };
  },

  async getComplaints(params = {}) {
    await delay(300);
    const currentUser = getCurrentStoredUser();
    let list = [...mockComplaints];

    if (currentUser?.role === 'resident') {
      list = list.filter(
        (c) =>
          c.reporterEmail?.toLowerCase() === currentUser.email?.toLowerCase() ||
          c.reporterName === currentUser.name
      );
    }

    if (params.search) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.roomNumber.toLowerCase().includes(q)
      );
    }
    if (params.block) {
      list = list.filter((c) => c.block === params.block);
    }
    if (params.category) {
      list = list.filter((c) => c.category === params.category);
    }
    if (params.status) {
      list = list.filter((c) => c.status === params.status);
    }

    if (params.sortBy === 'priority') {
      const rank = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
      list.sort((a, b) => (rank[b.priority] || 0) - (rank[a.priority] || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  },

  async createComplaint(payload) {
    await delay(350);
    const currentUser = getCurrentStoredUser();
    const id = `CMP-${1000 + mockComplaints.length + 1}`;
    const newComplaint = {
      id,
      title: payload.title.trim(),
      description: payload.description.trim(),
      block: payload.block,
      roomNumber: payload.roomNumber.trim(),
      category: payload.category,
      priority: payload.priority,
      status: 'Open',
      reporterName: currentUser?.name || 'Resident',
      reporterEmail: currentUser?.email || '',
      createdAt: new Date().toISOString(),
    };
    mockComplaints.unshift(newComplaint);
    mockComplaintUpdates[id] = [
      {
        id: `upd-${Date.now()}`,
        status: 'Open',
        remark: 'Complaint submitted.',
        updatedBy: currentUser?.name || 'Resident',
        timestamp: new Date().toISOString(),
      },
    ];
    return newComplaint;
  },

  async getComplaintUpdates(id) {
    await delay(250);
    return [...(mockComplaintUpdates[id] || [])];
  },

  async updateComplaintStatus(id, { status, remark }) {
    await delay(350);
    const currentUser = getCurrentStoredUser();
    const idx = mockComplaints.findIndex((c) => c.id === id);
    if (idx === -1) {
      throw { response: { data: { message: 'Complaint not found.' } } };
    }
    mockComplaints[idx] = {
      ...mockComplaints[idx],
      status,
    };
    const updateEntry = {
      id: `upd-${Date.now()}`,
      status,
      remark: remark || `Status changed to ${status}`,
      updatedBy: currentUser?.name || 'Staff',
      timestamp: new Date().toISOString(),
    };
    if (!mockComplaintUpdates[id]) mockComplaintUpdates[id] = [];
    mockComplaintUpdates[id].push(updateEntry);
    return mockComplaints[idx];
  },

  getMockResidents() {
    return mockUsers
      .filter((u) => u.role === 'resident')
      .map(({ password: _p, ...u }) => u);
  },
};
