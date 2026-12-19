const mongoose = require("mongoose");

// Create journal entry schema
const entrySchema = new mongoose.Schema({

    // Media title
    title: {
        type: String,
        required: true,
        trim: true
    },

    // Type of media
    mediaType: {
        type: String,
        required: true,
        enum: ["Movie", "TV Show", "Book", "Video Game"]
    },

    // User rating out of 5
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    // Personal review
    review: {
        type: String,
        trim: true,
        default: ""
    },

    // Date the user experienced the media
    dateExperienced: {
        type: Date,
        required: true
    },

    // Cloudinary image information
    imageUrl: {
        type: String,
        default: ""
    },

    imagePublicId: {
        type: String,
        default: ""
    }

}, {
    timestamps: true
});

// Create and export the model
const Entry = mongoose.model("Entry", entrySchema);

module.exports = Entry;