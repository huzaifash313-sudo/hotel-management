import { Housekeeping } from "../models/Housekeeping.model.js";
import { Room } from "../models/Room.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";

export const createTask = asyncHandler(async (req, res) => {
  const taskData = req.validatedBody;
  const createdBy = req.user._id;

  const room = await Room.findById(taskData.roomId);
  if (!room) throw new ApiError(404, "Room not found");

  if (taskData.taskType === "cleaning" && room.cleanlinessStatus === "clean") {
    room.cleanlinessStatus = "dirty";
    await room.save();
  }

  const task = await Housekeeping.create({
    room: taskData.roomId, 
    assignedTo: taskData.staff,
    taskType: taskData.taskType,
    status: taskData.status || "pending",
    scheduledDate: taskData.scheduledDate,
    remarks: taskData.remarks,
    createdBy: createdBy, 
  });

  return res
    .status(201)
    .json(new ApiResponse(201, task, "Housekeeping task created and assigned."));
});

export const getAllTasks = asyncHandler(async (req, res) => {
  const tasks = await Housekeeping.find()
    .populate("room")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");
    
  return res
    .status(200)
    .json(new ApiResponse(200, tasks, "All housekeeping tasks fetched"));
});
export const getTaskById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid Task ID format");
  }
    
  const task = await Housekeeping.findById(req.params.id)
    .populate("room")
    .populate("assignedTo", "name email");
    
  if (!task) throw new ApiError(404, "Task not found");

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Housekeeping task details fetched"));
});

export const updateTask = asyncHandler(async (req, res) => {
  const taskData = req.validatedBody;

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid Task ID format");
  }

  const task = await Housekeeping.findByIdAndUpdate(req.params.id, taskData, {
    new: true,
    runValidators: true,
  });

  if (!task) throw new ApiError(404, "Task not found");

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Housekeeping task updated"));
});

export const deleteTask = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid Task ID format");
  }
    
  const task = await Housekeeping.findByIdAndDelete(req.params.id);
  if (!task) throw new ApiError(404, "Task not found");

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Housekeeping task deleted"));
});

export const markTaskInProgress = asyncHandler(async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw new ApiError(400, "Invalid Task ID format");
    }
    
    const task = await Housekeeping.findById(req.params.id);
    if (!task) throw new ApiError(404, "Task not found");
    
    if (task.status === "completed") {
        throw new ApiError(400, "Cannot mark a completed task as in progress.");
    }
    
    task.status = "in_progress";
    await task.save();

    return res
      .status(200)
      .json(new ApiResponse(200, task, "Task status updated to in progress."));
});


export const markTaskCompleted = asyncHandler(async (req, res) => {
  const { completedDate, remarks } = req.validatedBody; 
  const completedBy = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid Task ID format");
  }
    
  const task = await Housekeeping.findById(req.params.id);
  if (!task) throw new ApiError(404, "Task not found");

  if (task.status === "completed") {
      throw new ApiError(400, "Task is already completed.");
  }
    
  task.status = "completed";
  task.completedDate = completedDate || new Date();
  task.completedBy = completedBy;
  if (remarks) task.remarks = remarks;

  await task.save();
  
  if (task.taskType === "cleaning") {
    const room = await Room.findById(task.room);
    if (room) {
      room.cleanlinessStatus = "clean";
      await room.save();
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task marked as completed and Room status updated."));
});