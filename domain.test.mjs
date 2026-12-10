import test from 'node:test';
import assert from 'node:assert/strict';
import {empty,lock,disclose,tailored,problems} from './domain.js';
test('lock a numeric prediction before delivering a result',()=>{const a=empty();assert.equal(disclose(a),a);assert.equal(lock({...a,draft:'x'}).locked,false);const b=lock({...a,draft:'1'});assert.equal(b.prediction,1);assert.equal(lock(b),b);assert.equal(disclose(b).revealed,true);});
test('two exercises and targeted misconception hints',()=>{assert.equal(problems[0].answer,2);assert.equal(problems[1].answer,6);assert.equal(tailored({prediction:10},problems[1],'stop bound','trace'),'stop bound');assert.equal(tailored({prediction:6},problems[1],'stop bound','trace'),'trace');});