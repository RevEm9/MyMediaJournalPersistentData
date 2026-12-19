const express = require("express");
const router = express.Router();
const Entry = require("../models/Entry");

// CREATE: Add a journal entry
router.post("/", async (req, res) => {
    try {
        const newEntry = new Entry(req.body);
        const savedEntry = await newEntry.save();
        res.status(201).json(savedEntry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// READ: Get all journal entries
router.get("/", async (req, res) => {
    try {
        const entries = await Entry.find().sort({ createdAt: -1 });
        res.status(200).json(entries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// READ: Get one journal entry
router.get("/:id", async (req, res) => {
    try {
        if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
            return res.status(400).json({ message: "Invalid entry ID" });
        }

        const entry = await Entry.findById(req.params.id);

        if (!entry) {
            return res.status(404).json({ message: "Entry not found" });
        }

        res.status(200).json(entry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE: Edit a journal entry
router.put("/:id", async (req, res) => {
    try {
        if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
            return res.status(400).json({ message: "Invalid entry ID" });
        }

        const updatedEntry = await Entry.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedEntry) {
            return res.status(404).json({ message: "Entry not found" });
        }

        res.status(200).json(updatedEntry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE: Remove a journal entry
router.delete("/:id", async (req, res) => {
    try {
        if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
            return res.status(400).json({ message: "Invalid entry ID" });
        }

        const deletedEntry = await Entry.findByIdAndDelete(req.params.id);

        if (!deletedEntry) {
            return res.status(404).json({ message: "Entry not found" });
        }

        res.status(200).json({ message: "Entry deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
