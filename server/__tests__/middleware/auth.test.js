const {
    generateAccessToken,
    generateRefreshToken,
    verifyToken
} = require('../../middleware/auth');

describe('Auth Middleware', () => {
    const mockUser = {
        id: '123456789',
        email: 'test@example.com',
        role: 'student',
        name: 'Test User'
    };

    describe('generateAccessToken', () => {
        it('should generate a valid JWT token', () => {
            const token = generateAccessToken(mockUser);

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            expect(token.split('.')).toHaveLength(3); // JWT format: header.payload.signature
        });

        it('should encode user data in the token', () => {
            const token = generateAccessToken(mockUser);
            const decoded = verifyToken(token);

            expect(decoded.email).toBe(mockUser.email);
            expect(decoded.role).toBe(mockUser.role);
            expect(decoded.name).toBe(mockUser.name);
        });
    });

    describe('generateRefreshToken', () => {
        it('should generate a valid refresh token', () => {
            const token = generateRefreshToken({ id: mockUser.id });

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            expect(token.split('.')).toHaveLength(3);
        });

        it('should contain the user ID', () => {
            const token = generateRefreshToken({ id: mockUser.id });
            const decoded = verifyToken(token);

            expect(decoded.id).toBe(mockUser.id);
        });
    });

    describe('verifyToken', () => {
        it('should verify a valid token', () => {
            const token = generateAccessToken(mockUser);
            const decoded = verifyToken(token);

            expect(decoded).toBeDefined();
            expect(decoded.email).toBe(mockUser.email);
        });

        it('should throw error for invalid token', () => {
            expect(() => {
                verifyToken('invalid.token.here');
            }).toThrow();
        });

        it('should throw error for empty token', () => {
            expect(() => {
                verifyToken('');
            }).toThrow();
        });
    });
});
