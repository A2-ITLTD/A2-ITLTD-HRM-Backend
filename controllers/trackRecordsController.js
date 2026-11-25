const TrackRecord = require("../models/TrackRecord");

const editableFields = [
  "key",
  "label",
  "labelOverrides",
  "value",
  "suffix",
  "order",
  "isActive",
  "countUp",
  "duration",
  "placements",
];

const applyFields = (record, body) => {
  editableFields.forEach((field) => {
    if (body[field] !== undefined) {
      record[field] = body[field];
    }
  });
};

const getTrackRecords = async (req, res) => {
  try {
    const records = await TrackRecord.find({ isActive: true }).sort({
      order: 1,
      createdAt: 1,
    });

    return res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch track records",
      error: error.message,
    });
  }
};

const getAdminTrackRecords = async (req, res) => {
  try {
    const records = await TrackRecord.find().sort({ order: 1, createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch track records",
      error: error.message,
    });
  }
};

const createTrackRecord = async (req, res) => {
  try {
    if (!req.body.key || !req.body.label) {
      return res.status(400).json({
        success: false,
        message: "Please provide a record key and label",
      });
    }

    const record = new TrackRecord(req.body);
    await record.save();

    return res.status(201).json({
      success: true,
      message: "Track record created successfully",
      record,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create track record",
      error: error.message,
    });
  }
};

const updateTrackRecord = async (req, res) => {
  try {
    const record = await TrackRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Track record not found",
      });
    }

    applyFields(record, req.body);
    await record.save();

    return res.status(200).json({
      success: true,
      message: "Track record updated successfully",
      record,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update track record",
      error: error.message,
    });
  }
};

const deleteTrackRecord = async (req, res) => {
  try {
    const record = await TrackRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Track record not found",
      });
    }

    await TrackRecord.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Track record deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete track record",
      error: error.message,
    });
  }
};

module.exports = {
  getTrackRecords,
  getAdminTrackRecords,
  createTrackRecord,
  updateTrackRecord,
  deleteTrackRecord,
};
