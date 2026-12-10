import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    temple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Temple',
      required: true,
      index: true,
    },
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DarshanSlot',
      required: true,
      index: true,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ticketType: {
      type: String,
      enum: ['Normal', 'VIP'],
      default: 'Normal',
    },
    devoteeCount: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    devoteeNames: {
      type: [String],
      default: [],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    ticketSubtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    donationAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    donationCause: {
      type: String,
      enum: ['None', 'Annadanam (Free Meals)', 'Temple Preservation', 'Vedic Pathashala', 'Goshala Seva'],
      default: 'None',
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    queueToken: {
      type: String,
      required: true,
    },
    queueStatus: {
      type: String,
      enum: ['Scheduled', 'Boarding', 'Checked-In', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Checked-In', 'Completed', 'Cancelled'],
      default: 'Confirmed',
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Card', 'NetBanking', 'Temple Wallet'],
      default: 'UPI',
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Refunded'],
      default: 'Paid',
    },
    specialAssistance: {
      type: Boolean,
      default: false,
    },
    bookingDate: {
      type: String,
      required: true,
    },
    rescheduledCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
export default Booking;
