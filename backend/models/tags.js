
const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    description: {
      type: String,
      default: ""
    },
    category: {
      type: String,
      enum: [
        "Beginner",
        "Intermediate",
        "Advanced",
        //"gardening",
        //"diy",
        //"painting",
        //"fitness",
        //"music",
        //"other" // beginner advanced etc. (post controller)
      ],
      default: "Beginner"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Tag", tagSchema);
