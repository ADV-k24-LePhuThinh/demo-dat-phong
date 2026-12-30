import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

test('đặt chồng giờ cùng phòng bị từ chối, lịch cũ còn nguyên', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '09:00', '10:00')).status, 201);
  assert.equal((await app.book('2030-01-16', '09:30', '10:30')).status, 409);
  assert.equal((await app.list()).length, 1);
});

test('hai lịch liền kề được nhận', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '09:00', '10:00')).status, 201);
  assert.equal((await app.book('2030-01-16', '10:00', '11:00')).status, 201);
});

test('hủy lịch chưa bắt đầu được nhận', async (t) => {
  const app = await startApp(t); // đồng hồ: 2030-01-15T10:00
  const { body: booking } = await app.book('2030-01-15', '10:30', '11:30');
  const res = await app.cancel(booking.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');
  assert.equal((await app.list())[0].status, 'Đã hủy');
});

test('hủy lịch đã qua bị từ chối', async (t) => {
  const app = await startApp(t);
  const { body: booking } = await app.book('2030-01-15', '09:00', '10:00');
  const res = await app.cancel(booking.id);
  assert.equal(res.status, 409);
  assert.equal((await app.list())[0].status, 'Đã đặt');
});

test('hủy lịch bắt đầu đúng lúc này bị từ chối', async (t) => {
  const app = await startApp(t);
  const { body: booking } = await app.book('2030-01-15', '10:00', '11:00');
  const res = await app.cancel(booking.id);
  assert.equal(res.status, 409);
  assert.equal((await app.list())[0].status, 'Đã đặt');
});
