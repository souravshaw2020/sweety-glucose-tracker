import asyncHandler from "../utils/asyncHandler.js";

import {
  createReading,
  getAllReadings,
  getReadingById,
  updateReading,
  deleteReading,
} from "../services/reading.service.js";

// POST /api/readings
export const addReading = asyncHandler(async (req, res) => {
  const reading = await createReading(req.user.id, req.body);

  return res.status(201).json({
    success: true,
    message: "Reading added successfully.",
    data: {
      reading,
    },
  });
});

// GET /api/readings
export const fetchReadings = asyncHandler(async (req, res) => {
  const result = await getAllReadings(req.user.id, req.validated.query);

  return res.status(200).json({
    success: true,
    message: result.readings.length
      ? "Readings fetched successfully."
      : "No readings found.",

    data: result,
  });
});

// GET /api/readings/:id
export const fetchReading = asyncHandler(async (req, res) => {
  const reading = await getReadingById(req.user.id, req.validated.params.id);

  return res.status(200).json({
    success: true,
    message: "Reading fetched successfully.",

    data: {
      reading,
    },
  });
});

// PUT /api/readings/:id
export const editReading = asyncHandler(async (req, res) => {
  const reading = await updateReading(
    req.user.id,
    req.validated.params.id,
    req.body,
  );

  return res.status(200).json({
    success: true,
    message: "Reading updated successfully.",

    data: {
      reading,
    },
  });
});

// DELETE /api/readings/:id
export const removeReading = asyncHandler(async (req, res) => {
  const result = await deleteReading(req.user.id, req.validated.params.id);

  return res.status(200).json({
    success: true,
    message: "Reading deleted successfully.",

    data: result,
  });
});
