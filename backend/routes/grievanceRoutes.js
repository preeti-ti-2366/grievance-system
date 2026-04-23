const express = require("express");
const router = express.Router();

const Grievance = require("../models/Grievance");
const authMiddleware = require("../middleware/authMiddleware");

// Test route
router.get("/", (req, res) => {
    res.send("Grievance route working");
});

// CREATE grievance
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { title, description, category } = req.body;

        const newGrievance = new Grievance({
            user: req.user.id,
            title,
            description,
            category
        });

        await newGrievance.save();

        res.status(201).json({
            message: "Grievance submitted successfully",
            grievance: newGrievance
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// GET all grievances (only logged-in user)
router.get("/all", authMiddleware, async (req, res) => {
    try {
        const grievances = await Grievance.find({ user: req.user.id });

        res.status(200).json(grievances);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// SEARCH grievance by title (IMPORTANT: before :id)
router.get("/search", authMiddleware, async (req, res) => {
    try {
        const { title } = req.query;

        const results = await Grievance.find({
            user: req.user.id,
            title: { $regex: title, $options: "i" }
        });

        res.status(200).json(results);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// GET grievance by ID
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const grievance = await Grievance.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!grievance) {
            return res.status(404).json({ message: "Grievance not found" });
        }

        res.status(200).json(grievance);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// UPDATE grievance
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const updatedGrievance = await Grievance.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            req.body,
            { new: true }
        );

        if (!updatedGrievance) {
            return res.status(404).json({ message: "Grievance not found" });
        }

        res.status(200).json({
            message: "Grievance updated successfully",
            grievance: updatedGrievance
        });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// DELETE grievance
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const deletedGrievance = await Grievance.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!deletedGrievance) {
            return res.status(404).json({ message: "Grievance not found" });
        }

        res.status(200).json({ message: "Grievance deleted successfully" });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;