import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreWorkForProfile, recommendWorks, topInterests } from '../docs/assets/js/features/taste.js';

const sampleWorks = [
  { id: 'w1', category: 'video', authorId: 'google', models: ['Veo'], tags: ['video', 'cinema'], demo: { mode: 'video' } },
  { id: 'w2', category: 'code', authorId: 'anthropic', models: ['Claude'], tags: ['code', 'agent'], demo: { mode: 'hosted-static' } },
  { id: 'w3', category: 'video', authorId: 'runway', models: ['Veo', 'Runway'], tags: ['cinema', 'lighting'], demo: { mode: 'video' } }
];

test('scoreWorkForProfile rewards matching models, tags and novelty', () => {
  const profile = {
    tags: { cinema: 10 },
    models: { Veo: 14 },
    categories: { video: 8 },
    modes: { video: 5 },
    authors: { google: 6 },
    seen: { w1: 2 },
    interactions: 4
  };
  const s1 = scoreWorkForProfile(sampleWorks[0], profile);
  const s2 = scoreWorkForProfile(sampleWorks[1], profile);
  const s3 = scoreWorkForProfile(sampleWorks[2], profile);
  assert.ok(s1 > s2, 'matching video/Veo work beats unrelated code work');
  assert.ok(s3 > s2, 'unseen matching Veo/cinema work scores strongly');

  const recs = recommendWorks(sampleWorks, { excludeIds: ['w1'], limit: 2, profile });
  assert.equal(recs[0].id, 'w3');
  const interests = topInterests(profile, 2);
  assert.equal(interests[0].label, 'Veo');
});
