/**
 * Domain Innovation #1:
 * Smart Crowd Predictor & Peaceful Darshan Slot Recommender Engine
 *
 * Computes real-time Crowd Density Index (0-100%), Estimated Queue Wait Time (minutes),
 * Hourly Crowd Forecast Curve, and Peaceful Darshan Suitability Scores for devotees
 * (including senior-citizen & wheelchair accessibility weighting).
 */

const TIME_BAND_WEIGHTS = [
  { band: '05:00 - 07:00', label: 'Dawn Aarti', multiplier: 0.72 },
  { band: '07:00 - 10:00', label: 'Morning Rush', multiplier: 1.35 },
  { band: '10:00 - 13:00', label: 'Midday Peak', multiplier: 1.45 },
  { band: '13:00 - 16:00', label: 'Afternoon Lull', multiplier: 0.65 },
  { band: '16:00 - 19:00', label: 'Evening Sandhya', multiplier: 1.25 },
  { band: '19:00 - 21:00', label: 'Shayan Aarti', multiplier: 0.9 },
];

const parseHour24 = (timeStr = '08:00 AM') => {
  const match = String(timeStr).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 9;
  let hour = parseInt(match[1], 10);
  const meridian = (match[3] || '').toUpperCase();
  if (meridian === 'PM' && hour < 12) hour += 12;
  if (meridian === 'AM' && hour === 12) hour = 0;
  return hour;
};

const getTimeBandMultiplier = (startTime) => {
  const hr = parseHour24(startTime);
  if (hr < 7) return 0.72;
  if (hr < 10) return 1.35;
  if (hr < 13) return 1.45;
  if (hr < 16) return 0.65;
  if (hr < 19) return 1.25;
  return 0.9;
};

export const classifyCrowdLevel = (densityIndex) => {
  if (densityIndex < 35) return 'Low';
  if (densityIndex < 65) return 'Moderate';
  if (densityIndex < 85) return 'High';
  return 'Peak';
};

export const computeTempleSmartInsights = ({ temple, slots = [], events = [] }) => {
  const activeSlots = slots.filter((s) => s.status !== 'Cancelled');
  const totalSeats = activeSlots.reduce((sum, s) => sum + (s.totalSeats || 0), 0);
  const bookedSeats = activeSlots.reduce(
    (sum, s) => sum + Math.max(0, (s.totalSeats || 0) - (s.availableSeats || 0)),
    0
  );

  const occupancyRatio = totalSeats > 0 ? bookedSeats / totalSeats : 0.35;

  // Festival surge multiplier from upcoming/ongoing TempleEvents
  const activeEventMultiplier = events.reduce((maxMult, ev) => {
    if (ev.status === 'Ongoing' || ev.status === 'Upcoming') {
      return Math.max(maxMult, ev.expectedCrowdMultiplier || 1.2);
    }
    return maxMult;
  }, 1.0);

  const baseWait = temple?.baseWaitMinutes || 25;
  const rawDensity = Math.round(
    Math.min(100, Math.max(12, (occupancyRatio * 65 + 22) * Math.min(1.5, activeEventMultiplier)))
  );
  const crowdLevel = classifyCrowdLevel(rawDensity);
  const estimatedWaitMinutes = Math.round(baseWait * (0.55 + (rawDensity / 100) * 1.35));

  // Hourly forecast curve for Recharts AreaChart
  const hourlyForecast = TIME_BAND_WEIGHTS.map((slotBand) => {
    const projectedDensity = Math.min(
      100,
      Math.max(10, Math.round(rawDensity * slotBand.multiplier * 0.92))
    );
    const projectedWait = Math.round(baseWait * slotBand.multiplier * (0.65 + occupancyRatio * 0.7));
    return {
      timeBand: slotBand.band,
      label: slotBand.label,
      crowdIndex: projectedDensity,
      estimatedWaitMins: projectedWait,
      level: classifyCrowdLevel(projectedDensity),
    };
  });

  // Peaceful Darshan Slot Scoring (0-100)
  const scoredSlots = activeSlots
    .filter((s) => s.availableSeats > 0 && s.status === 'Active')
    .map((slot) => {
      const slotOccupancy =
        slot.totalSeats > 0 ? (slot.totalSeats - slot.availableSeats) / slot.totalSeats : 0.5;
      const bandMult = getTimeBandMultiplier(slot.startTime);
      const predictedWait = Math.max(
        5,
        Math.round(baseWait * bandMult * (0.5 + slotOccupancy * 0.9) * (slot.poojaType === 'VIP' ? 0.45 : 1))
      );

      // Higher score = more peaceful, more available, senior-friendly, shorter wait
      const availabilityScore = (1 - slotOccupancy) * 45;
      const calmTimeScore = Math.max(0, (1.6 - bandMult) * 30);
      const accessibilityBonus = slot.seniorFriendly ? 15 : 5;
      const specialBonus = slot.poojaType === 'VIP' || slot.poojaType === 'Special' ? 10 : 6;
      const peacefulScore = Math.min(
        99,
        Math.max(25, Math.round(availabilityScore + calmTimeScore + accessibilityBonus + specialBonus))
      );

      const recommendationReason =
        peacefulScore >= 80
          ? 'Optimal Peaceful Window — Low Queue Surge & High Seat Availability'
          : peacefulScore >= 65
          ? 'Balanced Window — Moderate Crowd with Reliable Boarding'
          : 'Popular Peak Window — Book Early or Choose VIP Express';

      return {
        slotId: slot._id,
        title: slot.title,
        poojaType: slot.poojaType,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        availableSeats: slot.availableSeats,
        totalSeats: slot.totalSeats,
        normalPrice: slot.normalPrice,
        vipPrice: slot.vipPrice,
        seniorFriendly: slot.seniorFriendly,
        predictedWaitMins: predictedWait,
        peacefulScore,
        recommendationReason,
      };
    })
    .sort((a, b) => b.peacefulScore - a.peacefulScore);

  return {
    templeId: temple._id,
    templeName: temple.name,
    crowdDensityIndex: rawDensity,
    crowdLevel,
    estimatedWaitMinutes,
    occupancyPercent: Math.round(occupancyRatio * 100),
    festivalSurgeActive: activeEventMultiplier > 1.05,
    festivalMultiplier: activeEventMultiplier,
    bestTimeToVisit:
      hourlyForecast.reduce((best, cur) => (cur.crowdIndex < best.crowdIndex ? cur : best), hourlyForecast[0])
        ?.timeBand || '13:00 - 16:00',
    hourlyForecast,
    recommendedSlots: scoredSlots.slice(0, 4),
    advisory:
      crowdLevel === 'Peak' || crowdLevel === 'High'
        ? 'High devotee inflow detected. Pre-book a Peace-Ranked afternoon/dawn slot or VIP Express lane to save 35+ minutes.'
        : 'Smooth darshan flow right now. Digital QR check-in ensures direct queue entry within your slot window.',
  };
};
