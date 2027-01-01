const Block = require('../models/Block');
const Room = require('../models/Room');
const Allocation = require('../models/Allocation');

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getBlocks = async (req, res, next) => {
  try {
    const blocks = await Block.find({}).sort({ name: 1 }).select('_id name description createdAt');
    return res.status(200).json({ blocks });
  } catch (err) {
    next(err);
  }
};

const getRooms = async (req, res, next) => {
  try {
    const { block, status, search } = req.query;
    const filter = {};

    if (block && typeof block === 'string' && block.trim()) {
      filter.block = block.trim();
    }

    if (status && typeof status === 'string' && status.trim()) {
      filter.status = status.trim();
    }

    if (search && typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ roomNumber: regex }, { type: regex }];
    }

    const rooms = await Room.find(filter)
      .sort({ block: 1, roomNumber: 1 })
      .select('_id block roomNumber type capacity occupancy status');

    return res.status(200).json({ rooms });
  } catch (err) {
    next(err);
  }
};

const createBlock = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Block name is required' });
    }

    const cleanName = name.trim();
    const existing = await Block.findOne({ name: cleanName });
    if (existing) {
      return res.status(409).json({ message: 'Block already exists' });
    }

    const block = await Block.create({
      name: cleanName,
      description: description ? String(description).trim() : '',
    });

    return res.status(201).json({ block });
  } catch (err) {
    next(err);
  }
};

const createRoom = async (req, res, next) => {
  try {
    const { block, roomNumber, type, capacity } = req.body;

    if (!block || typeof block !== 'string' || !block.trim()) {
      return res.status(400).json({ message: 'Block is required' });
    }
    if (!roomNumber || typeof roomNumber !== 'string' || !roomNumber.trim()) {
      return res.status(400).json({ message: 'Room number is required' });
    }
    if (!type || typeof type !== 'string' || !type.trim()) {
      return res.status(400).json({ message: 'Room type is required' });
    }

    const parsedCapacity = Number(capacity);
    if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).json({ message: 'Capacity must be an integer of at least 1' });
    }

    const cleanBlock = block.trim();
    const cleanRoomNumber = roomNumber.trim();
    const cleanType = type.trim();

    let blockDoc = await Block.findOne({ name: cleanBlock });
    if (!blockDoc) {
      blockDoc = await Block.create({ name: cleanBlock });
    }

    const existingRoom = await Room.findOne({
      block: cleanBlock,
      roomNumber: cleanRoomNumber,
    });
    if (existingRoom) {
      return res.status(409).json({ message: 'Room already exists in this block' });
    }

    const room = await Room.create({
      block: cleanBlock,
      roomNumber: cleanRoomNumber,
      type: cleanType,
      capacity: parsedCapacity,
    });

    return res.status(201).json({ room });
  } catch (err) {
    next(err);
  }
};

const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { block, roomNumber, type, capacity } = req.body;

    const room = await Room.findById(id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (block !== undefined) {
      if (typeof block !== 'string' || !block.trim()) {
        return res.status(400).json({ message: 'Block must be a non-empty string' });
      }
      const cleanBlock = block.trim();
      let blockDoc = await Block.findOne({ name: cleanBlock });
      if (!blockDoc) {
        blockDoc = await Block.create({ name: cleanBlock });
      }
      room.block = cleanBlock;
    }

    if (roomNumber !== undefined) {
      if (typeof roomNumber !== 'string' || !roomNumber.trim()) {
        return res.status(400).json({ message: 'Room number must be a non-empty string' });
      }
      room.roomNumber = roomNumber.trim();
    }

    if (type !== undefined) {
      if (typeof type !== 'string' || !type.trim()) {
        return res.status(400).json({ message: 'Room type must be a non-empty string' });
      }
      room.type = type.trim();
    }

    if (capacity !== undefined) {
      const parsedCapacity = Number(capacity);
      if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
        return res.status(400).json({ message: 'Capacity must be an integer of at least 1' });
      }
      if (parsedCapacity < room.occupancy) {
        return res.status(400).json({
          message: `Capacity cannot be less than current occupancy (${room.occupancy})`,
        });
      }
      room.capacity = parsedCapacity;
    }

    await room.save();
    return res.status(200).json({ room });
  } catch (err) {
    next(err);
  }
};

const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const room = await Room.findById(id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const activeCount = await Allocation.countDocuments({ room: room._id, status: 'Active' });
    if (activeCount > 0 || room.occupancy > 0) {
      return res.status(400).json({
        message: 'Cannot delete a room with active allocations',
      });
    }

    await room.deleteOne();
    return res.status(200).json({ message: 'Room deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getBlocks, getRooms, createBlock, createRoom, updateRoom, deleteRoom };
