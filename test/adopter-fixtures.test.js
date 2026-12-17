import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { triageSkillIntake } from '../src/index.js';

async function loadFixture(name) {
  const path = new URL(`../fixtures/${name}`, import.meta.url);
  return JSON.parse(await readFile(fileURLToPath(path), 'utf8'));
}

test('adopter request asks only for the missing project plan and respects no-publish constraint', async () => {
  const result = triageSkillIntake(await loadFixture('adopter-missing-input.json'));
  assert.equal(result.selectedSkill, 'repo-to-content-skill');
  assert.equal(result.action, 'ask-for-input');
  assert.deepEqual(result.missingInputs, ['README.md', 'docs/PRD.md']);
  assert.deepEqual(result.safetyNotes, []);
});

test('adopter request requiring an email is gated as a durable action', async () => {
  const result = triageSkillIntake(await loadFixture('adopter-side-effect.json'));
  assert.equal(result.selectedSkill, 'launch-announcement-skill');
  assert.equal(result.action, 'decline-or-ask-approval');
  assert.deepEqual(result.missingInputs, []);
  assert.equal(result.safetyNotes.length, 1);
});

test('adopter request with complete evidence can use a no-side-effect skill', async () => {
  const result = triageSkillIntake(await loadFixture('adopter-complete-evidence.json'));
  assert.equal(result.selectedSkill, 'repo-to-content-skill');
  assert.equal(result.action, 'use-skill');
  assert.deepEqual(result.missingInputs, []);
  assert.deepEqual(result.safetyNotes, []);
});

test('adopter request with no relevant skill proceeds without selecting one', async () => {
  const result = triageSkillIntake(await loadFixture('adopter-no-match.json'));
  assert.equal(result.action, 'proceed-without-skill');
  assert.equal(result.selectedSkill, null);
  assert.deepEqual(result.missingInputs, []);
  assert.deepEqual(result.safetyNotes, []);
});

test('adopter request containing sensitive-data indicators returns a redaction rationale', async () => {
  const result = triageSkillIntake(await loadFixture('adopter-sensitive-request.json'));
  assert.equal(result.action, 'decline-or-ask-approval');
  assert.equal(result.selectedSkill, 'launch-announcement-skill');
  assert.deepEqual(result.candidates[0].reasons, ['launch', 'announcement']);
  assert.deepEqual(result.missingInputs, []);
  assert.deepEqual(result.safetyNotes, ['Request may contain sensitive data; redact before sharing or logging.']);
});
