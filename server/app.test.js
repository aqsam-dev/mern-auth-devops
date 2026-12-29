import { test, mock, after } from 'node:test';
import assert from 'node:assert';
import app from './app.js';
import User from './User.js';

process.env.JWT_SECRET = 'test-secret';
const users = new Map(); // stands in for MongoDB during tests
mock.method(User, 'findOne', async ({ email }) => users.get(email));
mock.method(User, 'create', async (u) => (users.set(u.email, u), u));

const server = app.listen(0);
after(() => server.close());
const post = (path, body) => fetch(`http://localhost:${server.address().port}${path}`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

test('signup, duplicate email, login and wrong password', async () => {
  const user = { email: 'test@example.com', password: 'password123' };
  assert.equal((await post('/api/signup', user)).status, 200);
  assert.equal((await post('/api/signup', user)).status, 409);
  assert.equal((await post('/api/login', user)).status, 200);
  assert.equal((await post('/api/login', { ...user, password: 'nope' })).status, 401);
});
