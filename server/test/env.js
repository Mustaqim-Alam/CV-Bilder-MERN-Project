// Settings for the tests, set before the app reads them. Imported first by helpers.js.
// The tests need a running MongoDB and use their own database, deleted when each file finishes.
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/inkfolio_test";
process.env.JWT_SECRET = "a-secret-that-only-the-tests-use";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.NODE_ENV = "test";
delete process.env.GOOGLE_CLIENT_ID;
delete process.env.GOOGLE_CLIENT_SECRET;
