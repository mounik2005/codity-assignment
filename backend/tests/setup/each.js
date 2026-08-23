import { config } from 'dotenv';

/**
 * Per-test setup — runs before EACH test file.
 * Ensures the test environment variables are always loaded,
 * even if a single test file is run in isolation.
 */
config({ path: '.env.test', override: true });
