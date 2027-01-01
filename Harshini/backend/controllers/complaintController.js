const Complaint = require('../models/Complaint');
const ComplaintUpdate = require('../models/ComplaintUpdate');
const User = require('../models/User');
const { appendLog } = require('../utils/logHelper');

const ALLOWED_CATEGORIES = ['Electrical', 'Plumbing', 'Furniture', 'Cleaning', 'Internet'];
const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const ALLOWED_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createComplaint = async (req, res, next) => {
  try {
    const { title, description, block, roomNumber, category, priority } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!description || typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }
    if (!block || typeof block !== 'string' || !block.trim()) {
      return res.status(400).json({ message: 'Block is required' });
    }
    if (!roomNumber || typeof roomNumber !== 'string' || !roomNumber.trim()) {
      return res.status(400).json({ message: 'Room number is required' });
    }
    if (!category || !ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`,
      });
    }

    const chosenPriority = priority || 'Medium';
    if (!ALLOWED_PRIORITIES.includes(chosenPriority)) {
      return res.status(400).json({
        message: `Priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}`,
      });
    }

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      block: block.trim(),
      roomNumber: roomNumber.trim(),
      category,
      priority: chosenPriority,
      status: 'Open',
      reportedBy: req.user.id,
    });

    await ComplaintUpdate.create({
      complaint: complaint._id,
      updatedBy: req.user.id,
      oldStatus: null,
      newStatus: 'Open',
      remark: 'Complaint registered',
    });

    const logLine = `[${new Date().toISOString()}] CREATED Complaint ${complaint._id} ("${complaint.title}") | null -> Open | By: ${req.user.id}`;
    appendLog('complaint_status.log', logLine).catch((err) => {
      console.error('Failed to write complaint log:', err.message);
    });

    return res.status(201).json({ complaint });
  } catch (err) {
    next(err);
  }
};

const getComplaints = async (req, res, next) => {
  try {
    const { search, block, category, status, sortBy } = req.query;
    const filter = {};

    if (req.user.role === 'resident') {
      filter.reportedBy = req.user.id;
    }

    if (block && typeof block === 'string' && block.trim()) {
      filter.block = block.trim();
    }

    if (category && typeof category === 'string' && category.trim()) {
      filter.category = category.trim();
    }

    if (status && typeof status === 'string' && status.trim()) {
      filter.status = status.trim();
    }

    if (search && typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { roomNumber: regex }];
    }

    const sortOrder =
      sortBy === 'priority' ? { priorityScore: -1, createdAt: -1 } : { createdAt: -1 };

    const total = await Complaint.countDocuments(filter);
    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

    let query = Complaint.find(filter)
      .populate('reportedBy', 'name email rollNumber')
      .sort(sortOrder);

    if (hasPagination) {
      query = query.skip((page - 1) * limit).limit(limit);
    }

    const complaints = await query;

    return res.status(200).json({
      complaints,
      pagination: {
        total,
        page: hasPagination ? page : 1,
        limit: hasPagination ? limit : total || 1,
        pages: hasPagination ? Math.max(1, Math.ceil(total / limit)) : 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate(
      'reportedBy',
      'name email rollNumber'
    );

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (
      req.user.role === 'resident' &&
      complaint.reportedBy &&
      complaint.reportedBy._id.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: 'Forbidden: you can only view your own complaints' });
    }

    return res.status(200).json({ complaint });
  } catch (err) {
    next(err);
  }
};

const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, remark } = req.body;

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const oldStatus = complaint.status;
    complaint.status = status;
    await complaint.save();

    const cleanRemark = remark ? String(remark).trim() : '';

    const update = await ComplaintUpdate.create({
      complaint: complaint._id,
      updatedBy: req.user.id,
      oldStatus,
      newStatus: status,
      remark: cleanRemark,
    });

    const actor = await User.findById(req.user.id).select('name role');
    const actorName = actor ? actor.name : req.user.id;
    const actorRole = actor ? actor.role : req.user.role;

    const logLine = `[${new Date().toISOString()}] Complaint #${complaint._id} ("${complaint.title}") | ${oldStatus} -> ${status} | By: ${actorName} (${actorRole}) | Remark: ${cleanRemark || 'None'}`;
    appendLog('complaint_status.log', logLine).catch((err) => {
      console.error('Failed to write complaint log:', err.message);
    });

    return res.status(200).json({ complaint, update });
  } catch (err) {
    next(err);
  }
};

const getComplaintUpdates = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (
      req.user.role === 'resident' &&
      complaint.reportedBy.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: 'Forbidden: you can only view your own complaints' });
    }

    const updates = await ComplaintUpdate.find({ complaint: complaint._id })
      .sort({ createdAt: 1 })
      .populate('updatedBy', 'name role');

    return res.status(200).json({ updates });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintUpdates,
};
