import test from 'node:test';
import assert from 'node:assert/strict';
import * as publicApi from 'skill-intake-triage-skill';

test('package root export exposes the documented triage API', () => {
  assert.deepEqual(Object.keys(publicApi).sort(), [
    'InvalidFixtureError',
    'formatTriageReport',
    'triageSkillIntake'
  ]);

  const result = publicApi.triageSkillIntake({
    request: 'summarize a report',
    catalog: [{ name: 'report-summarizer', triggers: ['summarize a report'] }]
  });
  assert.equal(result.action, 'use-skill');
  assert.equal(result.selectedSkill, 'report-summarizer');
  assert.equal(
    publicApi.formatTriageReport(result),
    '# Skill Intake Triage\nAction: use-skill\nSelected skill: report-summarizer\nMissing inputs: none\nSafety notes:\n- none'
  );

  assert.throws(
    () => publicApi.triageSkillIntake({ request: 'invalid', catalog: 'not-an-array' }),
    publicApi.InvalidFixtureError
  );
});
