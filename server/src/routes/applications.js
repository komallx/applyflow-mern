import { Router } from "express";
import mongoose from "mongoose";
import Application from "../models/Application.js";

const router = Router();
const statuses = ["Applied", "Interview", "Assessment", "Selected", "Rejected"];

function validatePayload(body, partial = false) {
  const errors = [];
  if (!partial || body.company !== undefined) {
    if (typeof body.company !== "string" || !body.company.trim()) errors.push("Company is required.");
    else if (body.company.trim().length > 100) errors.push("Company must be 100 characters or fewer.");
  }
  if (!partial || body.role !== undefined) {
    if (typeof body.role !== "string" || !body.role.trim()) errors.push("Role is required.");
    else if (body.role.trim().length > 100) errors.push("Role must be 100 characters or fewer.");
  }
  if (body.status !== undefined && !statuses.includes(body.status)) errors.push("Invalid application status.");
  if (body.jobUrl && !/^https?:\/\/.+/i.test(body.jobUrl)) errors.push("Job URL must start with http:// or https://.");
  if (body.notes && body.notes.length > 1000) errors.push("Notes must be 1000 characters or fewer.");
  return errors;
}

router.get("/", async (req, res, next) => {
  try {
    const { search = "", status } = req.query;
    const filter = {};
    if (status && statuses.includes(status)) filter.status = status;
    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ company: new RegExp(escaped, "i") }, { role: new RegExp(escaped, "i") }, { location: new RegExp(escaped, "i") }];
    }
    const applications = await Application.find(filter).sort({ appliedDate: -1, createdAt: -1 });
    res.json({ success: true, count: applications.length, data: applications });
  } catch (error) { next(error); }
});

router.get("/stats", async (_req, res, next) => {
  try {
    const grouped = await Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
    const stats = Object.fromEntries(statuses.map(s => [s, 0]));
    grouped.forEach(item => { stats[item._id] = item.count; });
    res.json({ success: true, data: { total: Object.values(stats).reduce((a,b) => a+b, 0), statuses: stats } });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const errors = validatePayload(req.body);
    if (errors.length) return res.status(400).json({ success: false, errors });
    const created = await Application.create(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid application ID." });
    const errors = validatePayload(req.body, true);
    if (errors.length) return res.status(400).json({ success: false, errors });
    const updated = await Application.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, message: "Application not found." });
    res.json({ success: true, data: updated });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid application ID." });
    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Application not found." });
    res.json({ success: true, message: "Application deleted." });
  } catch (error) { next(error); }
});

export default router;
