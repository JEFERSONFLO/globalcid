import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const appRoot = path.resolve(import.meta.dirname, '..');

test('el registro muestra el error capturado y no el estado anterior', () => {
  const hook = fs.readFileSync(
    path.join(appRoot, 'features/auth/hooks/useRegister.ts'),
    'utf8',
  );

  assert.match(hook, /text2:\s*error\.message/);
  assert.doesNotMatch(hook, /text2:\s*errorMessage/);
});

test('el registro inicial inicia sesión mediante el flujo normal de usuario', () => {
  const hook = fs.readFileSync(
    path.join(appRoot, 'features/auth/hooks/useRegister.ts'),
    'utf8',
  );

  assert.match(hook, /await handleLogin\(\{/);
  assert.doesNotMatch(hook, /driver/i);
});

test('el formulario valida con Zod antes de llamar a la API', () => {
  const form = fs.readFileSync(
    path.join(appRoot, 'features/auth/components/register/RegisterForm.tsx'),
    'utf8',
  );

  assert.match(form, /registerSchema\.safeParse\(dto\)/);
  assert.match(form, /if \(!validation\.success\)/);
  assert.match(form, /await register\(validation\.data\)/);
});
