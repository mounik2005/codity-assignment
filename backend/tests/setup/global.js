import { execSync } from 'child_process';
import { config } from 'dotenv';

/**
 * Global test setup — runs ONCE before all test suites.
 * Loads the test environment and runs migrations on the test database.
 */
export async function setup() {
  // Load test-specific env vars
  config({ path: '.env.test', override: true });

  // Run migrations on the test database
  try {
    execSync('npx prisma migrate deploy', {
      env: { ...process.env },
      stdio: 'pipe',
    });
    console.log('[test setup] Test DB migrations applied');
  } catch (err) {
    console.error('[test setup] Migration failed:', err.stderr?.toString());
    throw err;
  }
}

export async function teardown() {
  // Nothing to do at the global level — prisma disconnects per-test
}
