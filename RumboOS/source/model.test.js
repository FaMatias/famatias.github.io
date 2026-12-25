import test from 'node:test';import assert from 'node:assert';import {scoreArea,decisionScore,projection} from './src/model.js';
test('scores',()=>{assert.equal(scoreArea({energia:90,enfoque:60,satisfaccion:30}),60);assert.equal(decisionScore({impacto:8,valores:9,reversibilidad:7,costo:3,riesgo:2}),36)});
test('projection grows',()=>{assert.ok(projection({ahorro:200,inversion:5,estudio:5,salud:5},10).patrimonio>24000)});
