const request = require('supertest');
const app = require('../index');

describe('Sample API', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('env');
  });

  test('GET /api/health returns correct environment', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.env).toBeDefined();
    expect(typeof res.body.env).toBe('string');
  });

  test('GET /api/hello returns greeting message', async () => {
    const res = await request(app).get('/api/hello');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('msg');
    expect(res.body.msg).toBe('Hello from backend!');
  });

  test('GET /api/sample returns array', async () => {
    const res = await request(app).get('/api/sample');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('GET /api/sample returns expected data structure', async () => {
    const res = await request(app).get('/api/sample');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('info');
    expect(res.body.info).toBe('sample');
    expect(res.body.data).toEqual([1, 2, 3]);
  });

  test('GET /api/sample info field is correct', async () => {
    const res = await request(app).get('/api/sample');
    expect(res.statusCode).toBe(200);
    expect(res.body.info).toBe('sample');
    expect(typeof res.body.info).toBe('string');
  });

  test('API handles invalid routes with 404', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.statusCode).toBe(404);
  });

  test('API returns JSON content type', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/json/);
  });

  test('Multiple API calls work correctly', async () => {
    const res1 = await request(app).get('/api/health');
    const res2 = await request(app).get('/api/sample');
    const res3 = await request(app).get('/api/hello');
    
    expect(res1.statusCode).toBe(200);
    expect(res2.statusCode).toBe(200);
    expect(res3.statusCode).toBe(200);
  });

  test('App middleware processes JSON correctly', async () => {
    // Test that express.json() middleware is working
    const res = await request(app)
      .post('/api/nonexistent')
      .send({ test: 'data' })
      .set('Content-Type', 'application/json');
    
    // Should return 404, but middleware should process the JSON
    expect(res.statusCode).toBe(404);
  });

  test('Environment variable handling', async () => {
    // Set test environment
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'test';
    
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.env).toBe('test');
    
    // Restore original environment
    if (originalEnv) {
      process.env.NODE_ENV = originalEnv;
    } else {
      delete process.env.NODE_ENV;
    }
  });

  test('Default environment when NODE_ENV not set', async () => {
    const originalEnv = process.env.NODE_ENV;
    delete process.env.NODE_ENV;
    
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.env).toBe('dev');
    
    // Restore original environment
    if (originalEnv) {
      process.env.NODE_ENV = originalEnv;
    }
  });
});
