import mongoose from 'mongoose';

const templeEventSchema = new mongoose.Schema(
  {
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    eventDate: {
      type: String,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      default: '05:00 AM',
    },
    endTime: {
      type: String,
      required: true,
      default: '10:00 PM',
    },
    expectedCrowdMultiplier: {
      type: Number,
      default: 1.5,
      min: 1,
      max: 3.5,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Completed'],
      default: 'Upcoming',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

const TempleEvent = mongoose.models.TempleEvent || mongoose.model('TempleEvent', templeEventSchema);
export default TempleEvent;
