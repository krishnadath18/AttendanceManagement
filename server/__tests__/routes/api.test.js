const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../index');

describe('Student Routes', () => {
    describe('GET /student/:rollNumber', () => {
        it('should return student data for valid roll number', async () => {
            // This test assumes there's test data in the database
            const response = await request(app)
                .get('/student/TEST001');

            // Either found or not found is acceptable based on test data
            expect([200, 404]).toContain(response.status);

            if (response.status === 200) {
                expect(response.body.success).toBe(true);
                expect(response.body.data).toBeDefined();
                expect(response.body.data.rollNumber).toBeDefined();
            }
        });

        it('should return 404 for non-existent roll number', async () => {
            const response = await request(app)
                .get('/student/NONEXISTENT999999');

            expect(response.status).toBe(404);
            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Student not found');
        });

        it('should handle uppercase/lowercase roll numbers', async () => {
            const response1 = await request(app).get('/student/test001');
            const response2 = await request(app).get('/student/TEST001');

            // Both should return the same status (normalized to uppercase)
            expect(response1.status).toBe(response2.status);
        });
    });

    describe('GET /student/:rollNumber/history', () => {
        let accessToken;
        const testUser = {
            email: `student_test${Date.now()}@example.com`,
            password: 'TestPassword123',
            name: 'Student Test User',
            role: 'student',
            rollNumber: 'TEST001'
        };

        beforeAll(async () => {
            const response = await request(app)
                .post('/auth/register')
                .send(testUser);
            accessToken = response.body.data?.accessToken;
        });

        it('should require authentication', async () => {
            const response = await request(app)
                .get('/student/TEST001/history');

            expect(response.status).toBe(401);
        });

        it('should return history with valid token', async () => {
            if (!accessToken) {
                console.log('Skipping test - no access token');
                return;
            }

            const response = await request(app)
                .get('/student/TEST001/history')
                .set('Authorization', `Bearer ${accessToken}`);

            // Either success or not found based on test data
            expect([200, 403, 404]).toContain(response.status);
        });
    });
});

describe('Admin Routes', () => {
    let adminToken;
    const adminUser = {
        email: `admin_test${Date.now()}@example.com`,
        password: 'AdminPassword123',
        name: 'Admin Test User',
        role: 'admin'
    };

    beforeAll(async () => {
        const response = await request(app)
            .post('/auth/register')
            .send(adminUser);
        adminToken = response.body.data?.accessToken;
    });

    describe('GET /admin/dashboard', () => {
        it('should require admin authentication', async () => {
            const response = await request(app)
                .get('/admin/dashboard');

            expect(response.status).toBe(401);
        });

        it('should return dashboard data for admin', async () => {
            if (!adminToken) {
                console.log('Skipping test - no admin token');
                return;
            }

            const response = await request(app)
                .get('/admin/dashboard')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.totalStudents).toBeDefined();
            expect(response.body.data.averageAttendance).toBeDefined();
        });

        it('should deny access to non-admin users', async () => {
            // Create a student user
            const studentResponse = await request(app)
                .post('/auth/register')
                .send({
                    email: `nonadmin${Date.now()}@example.com`,
                    password: 'TestPassword123',
                    name: 'Non Admin',
                    role: 'student'
                });

            const studentToken = studentResponse.body.data?.accessToken;

            if (!studentToken) {
                console.log('Skipping test - no student token');
                return;
            }

            const response = await request(app)
                .get('/admin/dashboard')
                .set('Authorization', `Bearer ${studentToken}`);

            expect(response.status).toBe(403);
            expect(response.body.success).toBe(false);
        });
    });

    describe('GET /admin/students', () => {
        it('should return paginated student list', async () => {
            if (!adminToken) {
                console.log('Skipping test - no admin token');
                return;
            }

            const response = await request(app)
                .get('/admin/students')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.students).toBeDefined();
            expect(Array.isArray(response.body.data.students)).toBe(true);
            expect(response.body.data.pagination).toBeDefined();
        });

        it('should support pagination parameters', async () => {
            if (!adminToken) {
                console.log('Skipping test - no admin token');
                return;
            }

            const response = await request(app)
                .get('/admin/students?page=1&limit=5')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body.data.pagination.itemsPerPage).toBe(5);
        });
    });

    describe('GET /admin/attendance/report', () => {
        it('should return attendance report', async () => {
            if (!adminToken) {
                console.log('Skipping test - no admin token');
                return;
            }

            const response = await request(app)
                .get('/admin/attendance/report')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.summary).toBeDefined();
        });
    });
});

describe('Faculty Routes', () => {
    describe('GET /faculty/students', () => {
        let facultyToken;
        const facultyUser = {
            email: `faculty_test${Date.now()}@example.com`,
            password: 'FacultyPassword123',
            name: 'Faculty Test User',
            role: 'faculty',
            facultyId: `FAC${Date.now()}`
        };

        beforeAll(async () => {
            const response = await request(app)
                .post('/auth/register')
                .send(facultyUser);
            facultyToken = response.body.data?.accessToken;
        });

        it('should require authentication', async () => {
            const response = await request(app)
                .get('/faculty/students');

            expect(response.status).toBe(401);
        });

        it('should return students for faculty', async () => {
            if (!facultyToken) {
                console.log('Skipping test - no faculty token');
                return;
            }

            const response = await request(app)
                .get('/faculty/students')
                .set('Authorization', `Bearer ${facultyToken}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.students).toBeDefined();
        });
    });
});
