import mongoose from 'mongoose';

// start / end are inclusive calendar dates (YYYY-MM-DD) in the studio timezone
const blockedSchema = new mongoose.Schema(
  {
    start: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    end: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    reason: { type: String, default: '', maxlength: 200 },
  },
  { timestamps: true },
);

export const BlockedDate = mongoose.model('BlockedDate', blockedSchema);
