
const express = require("express");
const router = express.Router();

const Entry = require("../models/Entry");
const multer = require("multer");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");


// ==========================================
// 1. MULTER CONFIGURATION
// ==========================================

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed."));
        }
    }
});


// ==========================================
// 2. CLOUDINARY UPLOAD FUNCTION
// ==========================================

const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "media-journal"
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        Readable.from(fileBuffer).pipe(uploadStream);
    });
};


// ==========================================
// 3. CREATE ENTRY
// ==========================================

router.post("/", async (req, res) => {
    try {
        const newEntry = new Entry(req.body);
        const savedEntry = await newEntry.save();

        res.status(201).json(savedEntry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// ==========================================
// 4. READ ALL ENTRIES
// ==========================================

router.get("/", async (req, res) => {
    try {
        const entries = await Entry.find().sort({ createdAt: -1 });

        res.status(200).json(entries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// ==========================================
// 5. READ ONE ENTRY
// ==========================================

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


// ==========================================
// 6. UPDATE ENTRY
// ==========================================

router.put("/:id", async (req, res) => {
    try {
        if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
            return res.status(400).json({ message: "Invalid entry ID" });
        }

        const updatedEntry = await Entry.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedEntry) {
            return res.status(404).json({ message: "Entry not found" });
        }

        res.status(200).json(updatedEntry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// ==========================================
// 7. DELETE ENTRY
// ==========================================

router.delete("/:id", async (req, res) => {
    try {
        if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
            return res.status(400).json({ message: "Invalid entry ID" });
        }

        const deletedEntry = await Entry.findByIdAndDelete(req.params.id);

        if (!deletedEntry) {
            return res.status(404).json({ message: "Entry not found" });
        }

        res.status(200).json({
            message: "Entry deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// ==========================================
// 8. UPLOAD ENTRY IMAGE
// ==========================================

router.post("/:id/image", upload.single("image"), async (req, res) => {
    try {
        if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
            return res.status(400).json({ message: "Invalid entry ID" });
        }

        const entry = await Entry.findById(req.params.id);

        if (!entry) {
            return res.status(404).json({ message: "Entry not found" });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image."
            });
        }

        const result = await uploadToCloudinary(req.file.buffer);

        if (entry.imagePublicId) {
            await cloudinary.uploader.destroy(entry.imagePublicId);
        }

        entry.imageUrl = result.secure_url;
        entry.imagePublicId = result.public_id;

        await entry.save();

        res.status(200).json({
            message: "Image uploaded successfully!",
            imageUrl: entry.imageUrl,
            entry: entry
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// ==========================================
// 9. EXPORT ROUTER
// ==========================================

module.exports = router;
