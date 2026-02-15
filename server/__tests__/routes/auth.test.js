const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../index');

// Mock MongoDB connection for tests
let server;

beforeAll(async () => {
    // Wait for app to be ready
    await new Promise(resolve => setTimeout(resolve, 2000));
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe('Auth Routes', () => {
    describe('POST /auth/register', () => {
        it('should register a new user with valid data', async () => {
            const userData = {
                email: `test${Date.now()}@example.com`,
                password: 'TestPassword123',
                name: 'Test User',
                role: 'student',
                rollNumber: `TEST${Date.now()}`
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.accessToken).toBeDefined();
            expect(response.body.data.refreshToken).toBeDefined();
            expect(response.body.data.user.email).toBe(userData.email);
            expect(response.body.data.user.password).toBeUndefined(); // Password should not be returned
        });

        it('should reject registration with invalid email', async () => {
            const userData = {
                email: 'invalid-email',
                password: 'TestPassword123',
                name: 'Test User',
                role: 'student'
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });

        it('should reject registration with weak password', async () => {
            const userData = {
                email: 'test@example.com',
                password: 'weak',
                name: 'Test User',
                role: 'student'
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });
    });

    describe('POST /auth/login', () => {
        const testUser = {
            email: `login_test${Date.now()}@example.com`,
            password: 'TestPassword123',
            name: 'Login Test User',
            role: 'student'
        };

        beforeAll(async () => {
            await request(app)
                .post('/auth/register')
                .send(testUser);
        });

        it('should login with valid credentials', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    email: testUser.email,
                    password: testUser.password
                });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.accessToken).toBeDefined();
        });

        it('should reject login with wrong password', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    email: testUser.email,
                    password: 'WrongPassword123'
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

        it('should reject login with non-existent email', async () => {
            const response = await request(app)
                .post('/auth/login')
                .send({
                    email: 'nonexistent@example.com',
                    password: 'TestPassword123'
                });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });
    });

    describe('GET /auth/profile', () => {
        let accessToken;
        const testUser = {
            email: `profile_test${Date.now()}@example.com`,
            password: 'TestPassword123',
            name: 'Profile Test User',
            role: 'student'
        };

        beforeAll(async () => {
            const response = await request(app)
                .post('/auth/register')
                .send(testUser);
            accessToken = response.body.data.accessToken;
        });

        it('should return user profile with valid token', async () => {
            const response = await request(app)
                .get('/auth/profile')
                .set('Authorization', `Bearer ${accessToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.email).toBe(testUser.email);
        });

        it('should reject request without token', async () => {
            const response = await request(app)
                .get('/auth/profile');

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

        it('should reject request with invalid token', async () => {
            const response = await request(app)
                .get('/auth/profile')
                .set('Authorization', 'Bearer invalid_token');

            expect(response.status).toBe(403);
            expect(response.body.success).toBe(false);
        });
    });

    describe('POST /auth/refresh', () => {
        let refreshToken;
        const testUser = {
            email: `refresh_test${Date.now()}@example.com`,
            password: 'TestPassword123',
            name: 'Refresh Test User',
            role: 'student'
        };

        beforeAll(async () => {
            const response = await request(app)
                .post('/auth/register')
                .send(testUser);
            refreshToken = response.body.data.refreshToken;
        });

        it('should return new access token with valid refresh token', async () => {
            const response = await request(app)
                .post('/auth/refresh')
                .send({ refreshToken });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.accessToken).toBeDefined();
        });

        it('should reject with invalid refresh token', async () => {
            const response = await request(app)
                .post('/auth/refresh')
                .send({ refreshToken: 'invalid_token' });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });
    });
});

describe('Health Check', () => {
    it('should return health status', async () => {
        const response = await request(app).get('/health');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Server is running');
    });
});
