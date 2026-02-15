const { hashPassword, comparePassword, validatePassword } = require('../../utils/password');

describe('Password Utilities', () => {
    describe('hashPassword', () => {
        it('should hash a password successfully', async () => {
            const password = 'TestPassword123';
            const hashedPassword = await hashPassword(password);

            expect(hashedPassword).toBeDefined();
            expect(hashedPassword).not.toBe(password);
            expect(hashedPassword.length).toBeGreaterThan(0);
        });

        it('should generate different hashes for the same password', async () => {
            const password = 'TestPassword123';
            const hash1 = await hashPassword(password);
            const hash2 = await hashPassword(password);

            expect(hash1).not.toBe(hash2);
        });
    });

    describe('comparePassword', () => {
        it('should return true for matching passwords', async () => {
            const password = 'TestPassword123';
            const hashedPassword = await hashPassword(password);

            const isMatch = await comparePassword(password, hashedPassword);

            expect(isMatch).toBe(true);
        });

        it('should return false for non-matching passwords', async () => {
            const password = 'TestPassword123';
            const hashedPassword = await hashPassword(password);

            const isMatch = await comparePassword('WrongPassword123', hashedPassword);

            expect(isMatch).toBe(false);
        });
    });

    describe('validatePassword', () => {
        it('should validate a strong password', () => {
            const result = validatePassword('TestPass123');

            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });

        it('should reject passwords shorter than 8 characters', () => {
            const result = validatePassword('Test1');

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Password must be at least 8 characters long');
        });

        it('should reject passwords without uppercase letters', () => {
            const result = validatePassword('testpass123');

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Password must contain at least one uppercase letter');
        });

        it('should reject passwords without lowercase letters', () => {
            const result = validatePassword('TESTPASS123');

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Password must contain at least one lowercase letter');
        });

        it('should reject passwords without numbers', () => {
            const result = validatePassword('TestPassword');

            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Password must contain at least one number');
        });

        it('should return multiple errors for very weak passwords', () => {
            const result = validatePassword('ab');

            expect(result.isValid).toBe(false);
            expect(result.errors.length).toBeGreaterThan(1);
        });
    });
});
