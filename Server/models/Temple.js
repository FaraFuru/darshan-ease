import mongoose from 'mongoose';

const templeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Temple name is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    deity: {
      type: String,
      required: [true, 'Primary deity is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      index: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    openTime: {
      type: String,
      required: true,
      default: '06:00 AM',
    },
    closeTime: {
      type: String,
      required: true,
      default: '09:00 PM',
    },
    imageUrl: {
      type: String,
      required: true,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    facilities: {
      type: [String],
      default: ['Prasadam Counter', 'Wheelchair Access', 'Cloakroom', 'Drinking Water'],
    },
    dressCode: {
      type: String,
      default: 'Traditional or modest attire recommended',
    },
    crowdLevel: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Peak'],
      default: 'Moderate',
    },
    baseWaitMinutes: {
      type: Number,
      default: 25,
      min: 5,
    },
    ratingAvg: {
      type: Number,
      default: 4.7,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    activeAlert: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

templeSchema.pre('save', function (next) {
  if (!this.slug && this.name) {
    this.slug =
      this.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(1000 + Math.random() * 9000);
  }
  next();
});

const Temple = mongoose.models.Temple || mongoose.model('Temple', templeSchema);
export default Temple;
