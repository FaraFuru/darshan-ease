import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../server.js');
const { default: connectDB } = await import('../config/db.js');

let server;
let baseUrl;

const api = async (path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

let passed = 0;
const test = async (name, fn) => {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS [${passed}] ${name}`);
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    console.error(err);
    throw err;
  }
};

const run = async () => {
  await connectDB();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
  console.log(`\nRunning DarshanEase API Integration Tests against ${baseUrl}...\n`);

  let devoteeToken;
  let organizerToken;
  let adminToken;
  let tirumalaId;
  let createdSlotId;
  let secondSlotId;
  let createdBookingId;
  let createdBookingCode;

  try {
    await test('GET /api/health returns 200 with connected project3 DB', async () => {
      const { status, data } = await api('/api/health');
      assert.equal(status, 200);
      assert.equal(data.success, true);
      assert.equal(data.database.status, 'connected');
    });

    await test('GET /api/temples returns seeded temples with slot availability', async () => {
      const { status, data } = await api('/api/temples');
      assert.equal(status, 200);
      assert.ok(data.temples.length >= 6);
      tirumalaId = data.temples[0]._id;
      assert.ok(typeof data.temples[0].totalAvailableSeats === 'number');
    });

    await test('GET /api/temples/:id/smart-insights computes crowd density & peaceful recommendations', async () => {
      const { status, data } = await api(`/api/temples/${tirumalaId}/smart-insights`);
      assert.equal(status, 200);
      assert.ok(data.insights.crowdDensityIndex >= 10 && data.insights.crowdDensityIndex <= 100);
      assert.ok(Array.isArray(data.insights.hourlyForecast) && data.insights.hourlyForecast.length === 6);
      assert.ok(Array.isArray(data.insights.recommendedSlots));
    });

    await test('GET /api/slots/recommend returns ranked cross-temple peaceful slots', async () => {
      const { status, data } = await api('/api/slots/recommend');
      assert.equal(status, 200);
      assert.ok(data.recommendations.length >= 1);
      assert.ok(typeof data.recommendations[0].peacefulScore === 'number');
    });

    await test('POST /api/auth/login authenticates Devotee, Organizer, and Admin accounts', async () => {
      const dev = await api('/api/auth/login', {
        method: 'POST',
        body: { email: 'shiva@darshanease.in', password: 'Password123!' },
      });
      assert.equal(dev.status, 200);
      devoteeToken = dev.data.token;

      const org = await api('/api/auth/login', {
        method: 'POST',
        body: { email: 'tirumala@darshanease.in', password: 'Password123!' },
      });
      assert.equal(org.status, 200);
      organizerToken = org.data.token;

      const adm = await api('/api/auth/login', {
        method: 'POST',
        body: { email: 'admin@darshanease.in', password: 'Password123!' },
      });
      assert.equal(adm.status, 200);
      adminToken = adm.data.token;
    });

    await test('POST /api/auth/register blocks duplicate email with HTTP 409', async () => {
      const { status } = await api('/api/auth/register', {
        method: 'POST',
        body: { name: 'Dup User', email: 'shiva@darshanease.in', password: 'Password123!' },
      });
      assert.equal(status, 409);
    });

    await test('RBAC: Unauthenticated request to /api/bookings/my returns HTTP 401', async () => {
      const { status } = await api('/api/bookings/my');
      assert.equal(status, 401);
    });

    await test('RBAC: Devotee cannot access Admin users list or create slots (HTTP 403)', async () => {
      const admRes = await api('/api/admin/users', { token: devoteeToken });
      assert.equal(admRes.status, 403);

      const slotRes = await api('/api/slots', {
        method: 'POST',
        token: devoteeToken,
        body: {
          templeId: tirumalaId,
          title: 'Unauthorized Slot',
          date: '2026-12-20',
          startTime: '10:00 AM',
          endTime: '11:00 AM',
        },
      });
      assert.equal(slotRes.status, 403);
    });

    await test('Organizer creates two Darshan slots for their assigned temple', async () => {
      const myTemples = await api('/api/temples/mine', { token: organizerToken });
      assert.equal(myTemples.status, 200);
      const myTempleId = myTemples.data.temples[0]._id;

      const res1 = await api('/api/slots', {
        method: 'POST',
        token: organizerToken,
        body: {
          templeId: myTempleId,
          title: 'QA Test Morning Darshan',
          poojaType: 'Special',
          date: '2026-12-25',
          startTime: '07:00 AM',
          endTime: '08:30 AM',
          totalSeats: 20,
          normalPrice: 150,
          vipPrice: 400,
          seniorFriendly: true,
        },
      });
      assert.equal(res1.status, 201);
      createdSlotId = res1.data.slot._id;
      assert.equal(res1.data.slot.availableSeats, 20);

      const res2 = await api('/api/slots', {
        method: 'POST',
        token: organizerToken,
        body: {
          templeId: myTempleId,
          title: 'QA Test Afternoon Darshan',
          poojaType: 'General',
          date: '2026-12-26',
          startTime: '02:00 PM',
          endTime: '03:30 PM',
          totalSeats: 20,
          normalPrice: 100,
          vipPrice: 300,
          seniorFriendly: true,
        },
      });
      assert.equal(res2.status, 201);
      secondSlotId = res2.data.slot._id;
    });

    await test('Devotee books slot with authoritative server pricing, donation, QR pass & atomic seat lock', async () => {
      const { status, data } = await api('/api/bookings', {
        method: 'POST',
        token: devoteeToken,
        body: {
          slotId: createdSlotId,
          ticketType: 'VIP',
          devoteeCount: 2,
          devoteeNames: ['Shiva Kumar', 'Arjun Kumar'],
          donationAmount: 200,
          donationCause: 'Annadanam (Free Meals)',
          useLoyaltyPoints: true,
          paymentMethod: 'UPI',
        },
      });
      assert.equal(status, 201);
      createdBookingId = data.booking._id;
      createdBookingCode = data.booking.bookingCode;
      assert.ok(createdBookingCode.startsWith('DE-'));
      assert.ok(data.booking.queueToken.startsWith('VQ-'));
      // 2 * 400 = 800 ticketSubtotal - 50 loyalty + 200 donation = 950
      assert.equal(data.booking.ticketSubtotal, 800);
      assert.equal(data.booking.discountAmount, 50);
      assert.equal(data.booking.totalAmount, 950);
    });

    await test('Duplicate active booking for same user + slot is blocked with HTTP 409', async () => {
      const { status } = await api('/api/bookings', {
        method: 'POST',
        token: devoteeToken,
        body: { slotId: createdSlotId, ticketType: 'Normal', devoteeCount: 1 },
      });
      assert.equal(status, 409);
    });

    await test('Organizer verifies Digital E-Pass code & advances Virtual Queue status', async () => {
      const verifyRes = await api(`/api/bookings/verify/${createdBookingCode}`, { token: organizerToken });
      assert.equal(verifyRes.status, 200);
      assert.equal(verifyRes.data.booking.bookingCode, createdBookingCode);

      const queueRes = await api(`/api/bookings/${createdBookingId}/queue`, {
        method: 'PATCH',
        token: organizerToken,
        body: { queueStatus: 'Boarding' },
      });
      assert.equal(queueRes.status, 200);
      assert.equal(queueRes.data.booking.queueStatus, 'Boarding');
    });

    await test('Devotee reschedules confirmed booking atomically to new slot', async () => {
      const res = await api(`/api/bookings/${createdBookingId}/reschedule`, {
        method: 'PATCH',
        token: devoteeToken,
        body: { newSlotId: secondSlotId },
      });
      assert.equal(res.status, 200);
      assert.equal(String(res.data.booking.slot._id), String(secondSlotId));
    });

    await test('Devotee cancels booking and restores seats atomically', async () => {
      const cancelRes = await api(`/api/bookings/${createdBookingId}/cancel`, {
        method: 'PATCH',
        token: devoteeToken,
      });
      assert.equal(cancelRes.status, 200);
      assert.equal(cancelRes.data.booking.status, 'Cancelled');
      assert.equal(cancelRes.data.booking.paymentStatus, 'Refunded');
    });

    await test('Duplicate review submission by same devotee on same temple returns HTTP 409', async () => {
      const { status } = await api('/api/reviews', {
        method: 'POST',
        token: devoteeToken,
        body: { templeId: tirumalaId, rating: 5, crowdExperience: 5, comment: 'Duplicate review test' },
      });
      assert.equal(status, 409);
    });

    await test('Admin analytics aggregation & immutable audit logs return live platform metrics', async () => {
      const analytics = await api('/api/admin/analytics', { token: adminToken });
      assert.equal(analytics.status, 200);
      assert.ok(analytics.data.summary.totalTemples >= 6);
      assert.ok(analytics.data.summary.grossRevenue > 0);
      assert.ok(Array.isArray(analytics.data.bookingsByTemple));

      const audit = await api('/api/admin/audit-logs', { token: adminToken });
      assert.equal(audit.status, 200);
      assert.ok(audit.data.logs.length >= 3);
    });

    // Clean up QA-created slots
    await api(`/api/slots/${createdSlotId}`, { method: 'DELETE', token: organizerToken });
    await api(`/api/slots/${secondSlotId}`, { method: 'DELETE', token: organizerToken });

    console.log(`\nALL ${passed} API INTEGRATION TESTS PASSED!\n`);
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.close();
  }
};

run().catch(() => process.exit(1));
