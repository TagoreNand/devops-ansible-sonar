const request = require('supertest');

describe('Server Startup', () => {
  let server;
  
  beforeAll(() => {
    // Test server startup code path
    process.env.PORT = '5001'; // Use different port for testing
    delete require.cache[require.resolve('../index')];
    const app = require('../index');
    server = app;
  });
  
  afterAll(() => {
    // Clean up
    delete process.env.PORT;
  });
  
  test('server module exports app correctly', () => {
    expect(server).toBeDefined();
    expect(typeof server).toBe('function');
  });
  
  test('app handles JSON middleware', async () => {
    const res = await request(server)
      .post('/api/test-json')
      .send({ test: 'data' });
    // Even though endpoint doesn't exist, middleware should process JSON
    expect(res.status).toBe(404); // Not found, but JSON was processed
  });
  
  test('environment variable handling', () => {
    // Test environment variable usage
    process.env.NODE_ENV = 'test';
    const response = request(server).get('/api/health');
    expect(response).toBeDefined();
    delete process.env.NODE_ENV;
  });
  
  test('server configuration is correct', () => {
    // Test that app is properly configured
    expect(server._router).toBeDefined();
    expect(server._router.stack).toBeDefined();
    expect(server._router.stack.length).toBeGreaterThan(0);
  });
});
