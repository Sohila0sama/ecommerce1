const mongoose = require("mongoose");

const pageContentSchema = new mongoose.Schema(
  {
    page: {
      type: String,
      enum: ["home", "about", "contact", "faq", "testimonials", "terms", "privacy", "copyrights", "social", "settings"],
      required: true,
      unique: true,
    },
    content: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

module.exports = mongoose.model("PageContent", pageContentSchema);
