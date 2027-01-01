const fs = require('fs');
const mongoose = require('mongoose');
const Allocation = require('../models/Allocation');
const Resident = require('../models/Resident');
const Room = require('../models/Room');
const User = require('../models/User');
const CsvTransform = require('../utils/csvTransform');

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getAllocations = async (req, res, next) => {
  try {
    const allocations = await Allocation.find({ status: 'Active' })
      .populate('resident', 'name email rollNumber')
      .populate('room', 'block roomNumber type')
      .sort({ allocatedAt: -1 })
      .select('_id resident room allocatedAt note status');

    return res.status(200).json({ allocations });
  } catch (err) {
    next(err);
  }
};

const getMyAllocation = async (req, res, next) => {
  try {
    let resident = await Resident.findOne({ user: req.user.id });

    if (!resident) {
      const userDoc = await User.findById(req.user.id);
      if (userDoc) {
        resident = await Resident.findOne({ email: userDoc.email });
      }
    }

    if (!resident) {
      return res.status(200).json({ allocation: null });
    }

    const activeAlloc = await Allocation.findOne({
      resident: resident._id,
      status: 'Active',
    }).populate('room', 'block roomNumber type');

    if (!activeAlloc || !activeAlloc.room) {
      return res.status(200).json({ allocation: null });
    }

    const otherAllocations = await Allocation.find({
      room: activeAlloc.room._id,
      status: 'Active',
      resident: { $ne: resident._id },
    }).populate('resident', 'name rollNumber');

    const roommates = otherAllocations
      .filter((item) => item.resident)
      .map((item) => ({
        name: item.resident.name,
        rollNumber: item.resident.rollNumber,
      }));

    return res.status(200).json({
      allocation: {
        _id: activeAlloc._id,
        block: activeAlloc.room.block,
        roomNumber: activeAlloc.room.roomNumber,
        type: activeAlloc.room.type,
        allocatedAt: activeAlloc.allocatedAt,
        roommates,
      },
    });
  } catch (err) {
    next(err);
  }
};

const savePreferences = async (req, res, next) => {
  try {
    const { roomPreference, preferredBlock, notes } = req.body;

    if (roomPreference !== undefined && typeof roomPreference !== 'string') {
      return res.status(400).json({ message: 'Invalid roomPreference value' });
    }

    let resident = await Resident.findOne({ user: req.user.id });
    if (!resident) {
      const userDoc = await User.findById(req.user.id);
      if (!userDoc) {
        return res.status(404).json({ message: 'Resident profile not found' });
      }
      resident = await Resident.create({
        user: userDoc._id,
        name: userDoc.name,
        email: userDoc.email,
        rollNumber: userDoc.rollNumber,
      });
    }

    if (roomPreference !== undefined && roomPreference.trim()) {
      resident.roomPreference = roomPreference.trim();
    }
    if (preferredBlock !== undefined) {
      resident.preferredBlock = String(preferredBlock).trim();
    }
    if (notes !== undefined) {
      resident.notes = String(notes).trim();
    }

    await resident.save();
    return res.status(200).json({ resident });
  } catch (err) {
    next(err);
  }
};

const allocateRoom = async (req, res, next) => {
  try {
    const { residentId, roomId, note } = req.body;

    if (!residentId || !String(residentId).trim()) {
      return res.status(400).json({ message: 'residentId is required' });
    }
    if (!roomId || !String(roomId).trim()) {
      return res.status(400).json({ message: 'roomId is required' });
    }

    const cleanResidentKey = String(residentId).trim();
    let resident = null;

    if (mongoose.Types.ObjectId.isValid(cleanResidentKey)) {
      resident =
        (await Resident.findById(cleanResidentKey)) ||
        (await Resident.findOne({ user: cleanResidentKey }));
    } else {
      resident = await Resident.findOne({
        $or: [
          { rollNumber: cleanResidentKey },
          { email: cleanResidentKey.toLowerCase() },
        ],
      });
    }

    if (!resident) {
      return res.status(404).json({ message: 'Resident not found' });
    }

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const existingAllocation = await Allocation.findOne({
      resident: resident._id,
      status: 'Active',
    });
    if (existingAllocation) {
      return res.status(409).json({ message: 'Resident already has an active allocation' });
    }

    if (room.occupancy >= room.capacity) {
      return res.status(400).json({ message: 'Room is already full' });
    }

    const allocation = await Allocation.create({
      resident: resident._id,
      room: room._id,
      allocatedBy: req.user.id,
      note: note ? String(note).trim() : '',
    });

    room.occupancy += 1;
    await room.save();

    resident.isAllocated = true;
    await resident.save();

    return res.status(201).json({ allocation });
  } catch (err) {
    next(err);
  }
};

const vacateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;

    const allocation = await Allocation.findById(id);
    if (!allocation) {
      return res.status(404).json({ message: 'Allocation not found' });
    }

    if (allocation.status === 'Vacated') {
      return res.status(400).json({ message: 'Allocation is already vacated' });
    }

    allocation.status = 'Vacated';
    allocation.vacatedAt = new Date();
    await allocation.save();

    const room = await Room.findById(allocation.room);
    if (room) {
      room.occupancy = Math.max(0, room.occupancy - 1);
      await room.save();
    }

    const resident = await Resident.findById(allocation.resident);
    if (resident) {
      resident.isAllocated = false;
      await resident.save();
    }

    return res.status(200).json({ message: 'Allocation vacated' });
  } catch (err) {
    next(err);
  }
};

const importCsv = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a .csv file in the "file" field' });
  }

  const filePath = req.file.path;
  const allocated = [];
  const unallocated = [];
  let rowNumber = 0;

  try {
    const stream = fs
      .createReadStream(filePath, { encoding: 'utf8' })
      .pipe(new CsvTransform());

    for await (const rawRow of stream) {
      rowNumber += 1;

      const name = (rawRow.name || '').trim();
      const email = (rawRow.email || '').trim().toLowerCase();
      const rollNumber = (rawRow.rollNumber || rawRow.rollnumber || '').trim();
      const roomPreference = (
        rawRow.roomPreference ||
        rawRow.roompreference ||
        'Double Non-AC'
      ).trim();

      const row = {
        row: rowNumber,
        name,
        email,
        rollNumber,
        roomPreference,
      };

      if (!row.name || !row.email || !row.rollNumber) {
        unallocated.push({
          row: row.row,
          name: row.name,
          rollNumber: row.rollNumber,
          reason: 'Missing required fields',
        });
        continue;
      }

      const resident = await Resident.findOneAndUpdate(
        { rollNumber: row.rollNumber },
        {
          $set: {
            name: row.name,
            email: row.email,
            roomPreference: row.roomPreference || 'Double Non-AC',
          },
          $setOnInsert: {
            rollNumber: row.rollNumber,
            isAllocated: false,
          },
        },
        { new: true, upsert: true, runValidators: true }
      );

      const activeAllocation = await Allocation.findOne({
        resident: resident._id,
        status: 'Active',
      });

      if (activeAllocation) {
        unallocated.push({
          row: row.row,
          name: row.name,
          rollNumber: row.rollNumber,
          reason: 'Already allocated',
        });
        continue;
      }

      let room = null;
      if (row.roomPreference) {
        const prefRegex = new RegExp(escapeRegex(row.roomPreference), 'i');
        room = await Room.findOne({
          type: prefRegex,
          $expr: { $lt: ['$occupancy', '$capacity'] },
        }).sort({ block: 1, roomNumber: 1 });
      }

      if (!room) {
        room = await Room.findOne({
          $expr: { $lt: ['$occupancy', '$capacity'] },
        }).sort({ block: 1, roomNumber: 1 });
      }

      if (!room) {
        unallocated.push({
          row: row.row,
          name: row.name,
          rollNumber: row.rollNumber,
          reason: 'No available room matching preference / hostel full',
        });
        continue;
      }

      await Allocation.create({
        resident: resident._id,
        room: room._id,
        allocatedBy: req.user.id,
        note: `CSV import (${row.roomPreference})`,
      });

      room.occupancy += 1;
      await room.save();

      resident.isAllocated = true;
      await resident.save();

      allocated.push({
        row: row.row,
        name: row.name,
        rollNumber: row.rollNumber,
        block: room.block,
        roomNumber: room.roomNumber,
      });
    }

    return res.status(200).json({
      summary: {
        total: rowNumber,
        allocated: allocated.length,
        unallocated: unallocated.length,
      },
      allocated,
      unallocated,
    });
  } catch (err) {
    next(err);
  } finally {
    await fs.promises.unlink(filePath).catch((unlinkErr) => {
      if (unlinkErr.code !== 'ENOENT') {
        console.error('Failed to remove temp upload:', unlinkErr.message);
      }
    });
  }
};

module.exports = {
  getAllocations,
  getMyAllocation,
  savePreferences,
  allocateRoom,
  vacateRoom,
  importCsv,
};
