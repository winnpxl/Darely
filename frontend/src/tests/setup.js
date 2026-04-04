import { beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
// Clear localStorage before each test
beforeEach(() => {
    localStorage.clear();
});
afterEach(() => {
    localStorage.clear();
});
