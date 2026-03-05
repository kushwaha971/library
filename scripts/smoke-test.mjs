const args = process.argv.slice(2);
const scopeArg = args.find((arg) => arg.startsWith('--scope='))?.split('=')[1] ?? 'all';

if (!['all', 'backend', 'frontend'].includes(scopeArg)) {
  console.error(`Invalid --scope value "${scopeArg}". Use all, backend, or frontend.`);
  process.exit(1);
}

const runBackend = scopeArg === 'all' || scopeArg === 'backend';
const runFrontend = scopeArg === 'all' || scopeArg === 'frontend';

const backendApi = (process.env.BACKEND_URL ?? 'http://localhost:5001/api').replace(/\/$/, '');
const frontendBase = (process.env.FRONTEND_URL ?? 'http://localhost:3000').replace(/\/$/, '');

const results = [];
let createdStudentId = null;

const addResult = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  const status = ok ? 'PASS' : 'FAIL';
  const suffix = detail ? ` (${detail})` : '';
  console.log(`${status} ${name}${suffix}`);
};

const fail = (message) => {
  throw new Error(message);
};

const toDate = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
};

const request = async (url, options = {}) => {
  const headers = { ...(options.headers ?? {}) };
  if (options.body && !headers['content-type']) {
    headers['content-type'] = 'application/json';
  }

  const response = await fetch(url, { ...options, headers });
  const text = await response.text();
  let json = null;

  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // Non-JSON response is valid for FE html checks.
  }

  return { response, json, text };
};

const test = async (name, fn) => {
  try {
    const detail = await fn();
    addResult(name, true, detail ?? '');
  } catch (error) {
    addResult(name, false, error instanceof Error ? error.message : 'Unknown error');
  }
};

const testBackend = async () => {
  await test('BE health endpoint', async () => {
    const { response, json } = await request(`${backendApi}/health`);
    if (response.status !== 200) {
      fail(`Expected 200, got ${response.status}`);
    }
    if (!json?.success || json?.data?.status !== 'ok') {
      fail('Unexpected health payload');
    }
    return '200 OK';
  });

  await test('BE cron run-now endpoint', async () => {
    const { response, json } = await request(`${backendApi}/notifications/run-now`, { method: 'POST' });
    if (response.status !== 200) {
      fail(`Expected 200, got ${response.status}`);
    }
    if (!json?.success || !json?.data?.payload?.counts) {
      fail('Missing notification payload');
    }
    const counts = json.data.payload.counts;
    return `counts g:${counts.green} w:${counts.warn} r:${counts.red}`;
  });

  await test('BE create student (morning timing)', async () => {
    const payload = {
      name: `Smoke Test ${Date.now()}`,
      phone: '9000000000',
      timing: 'morning',
      feesTotal: 3200,
      paidAmount: 500,
      feesFromDate: toDate(-2),
      feesToDate: toDate(28),
      dueDate: toDate(7)
    };

    const { response, json } = await request(`${backendApi}/students`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (response.status !== 201) {
      fail(`Expected 201, got ${response.status}`);
    }
    if (!json?.success || !json?.data?.id) {
      fail('Create did not return student id');
    }

    createdStudentId = json.data.id;
    return `id ${createdStudentId}`;
  });

  await test('BE update student', async () => {
    if (!createdStudentId) {
      fail('No student id from create test');
    }

    const payload = {
      name: 'Smoke Updated Name',
      feesTotal: 3600,
      dueDate: toDate(5)
    };

    const { response, json } = await request(`${backendApi}/students/${createdStudentId}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });

    if (response.status !== 200) {
      fail(`Expected 200, got ${response.status}`);
    }
    if (!json?.success || json?.data?.name !== payload.name) {
      fail('Update did not persist expected name');
    }

    return payload.name;
  });

  await test('BE delete student', async () => {
    if (!createdStudentId) {
      fail('No student id from create test');
    }

    const { response, json } = await request(`${backendApi}/students/${createdStudentId}`, {
      method: 'DELETE'
    });

    if (response.status !== 200) {
      fail(`Expected 200, got ${response.status}`);
    }
    if (!json?.success || !json?.data?.deleted) {
      fail('Delete response malformed');
    }

    return `id ${createdStudentId}`;
  });

  await test('BE deleted student returns 404', async () => {
    if (!createdStudentId) {
      fail('No student id from create test');
    }

    const { response } = await request(`${backendApi}/students/${createdStudentId}`);
    if (response.status !== 404) {
      fail(`Expected 404, got ${response.status}`);
    }
    return '404 OK';
  });
};

const testFrontend = async () => {
  for (const path of ['/', '/home', '/students', '/seats', '/alerts']) {
    await test(`FE page ${path}`, async () => {
      const { response, text } = await request(`${frontendBase}${path}`);
      if (response.status !== 200) {
        fail(`Expected 200, got ${response.status}`);
      }
      if (!text || !text.includes('<!DOCTYPE html>')) {
        fail('Expected HTML response');
      }
      return '200 OK';
    });
  }
};

const cleanup = async () => {
  if (!createdStudentId) {
    return;
  }

  try {
    await request(`${backendApi}/students/${createdStudentId}`, { method: 'DELETE' });
  } catch {
    // Cleanup best-effort only.
  }
};

const run = async () => {
  console.log(`Running smoke tests with scope=${scopeArg}`);
  console.log(`Backend API: ${backendApi}`);
  console.log(`Frontend URL: ${frontendBase}`);

  try {
    if (runBackend) {
      await testBackend();
    }

    if (runFrontend) {
      await testFrontend();
    }
  } finally {
    await cleanup();
  }

  const passed = results.filter((item) => item.ok).length;
  const failed = results.length - passed;
  console.log(`Summary: ${passed}/${results.length} passed, ${failed} failed`);

  if (failed > 0) {
    process.exit(1);
  }
};

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
