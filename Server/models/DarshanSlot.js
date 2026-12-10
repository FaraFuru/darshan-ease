import mongoose from 'mongoose';

const darshanSlotSchema = new mongoose.Schema(
  {
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: true,
      index: true,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Darshan slot title is required'],
      trim: true,
    },
    poojaType: {
      type: String,
      enum: ['General', 'Special', 'VIP', 'Abhishekam', 'Aarti'],
      default: 'General',
    },
    date: {
      type: String,
      required: [true, 'Darshan date (YYYY-MM-DD) is required'],
      index: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
      default: 100,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
      default: 100,
    },
    normalPrice: {
      type: Number,
      required: true,
      min: 0,
      default: 50,
    },
    vipPrice: {
      type: Number,
      required: true,
      min: 0,
      default: 300,
    },
    isSpecialSlot: {
      type: Boolean,
      default: false,
    },
    seniorFriendly: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      trim: true,
      default: 'Standard guided temple darshan slot with digital queue entry.',
    },
    status: {
      type: String,
      enum: ['Active', 'Full', 'Cancelled'],
      default: 'Active',
    },
  },
  { timestamps: true }
);

darshanSlotSchema.index({ temple: 1, date: 1 });

const DarshanSlot = mongoose.models.DarshanSlot || mongoose.model('DarshanSlot', darshanSlotSchema);
export default DarshanSlot;
