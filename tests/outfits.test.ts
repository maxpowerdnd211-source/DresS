import {test} from 'node:test';import assert from 'node:assert/strict';import {compose} from '../utils/outfits.ts';import {isCompatible} from '../utils/colors.ts';
const items=['Top','Bottom','Shoe','One Piece'].map((category,i)=>({id:String(i),category,at:i,src:'',color:'#ffffff'}));
test('cromia riusata e generazione senza duplicati',()=>{assert.equal(isCompatible('#ffffff','#ff0000'),true);const o=compose(items,{},()=>0);assert.deepEqual(o,{top:'0',bottom:'1',shoes:'2'});assert.deepEqual(compose([]),{})});
test('semi automatico conserva scelte anche senza top',()=>{assert.equal(compose(items,{shoes:'2',bottom:'1'},()=>.9).bottom,'1');assert.equal(compose(items,{shoes:'2'},()=>0).shoes,'2')});
test('abito intero esclude pantaloni e scelta manuale elimina riferimenti invalidi',()=>{const o=compose(items,{top:'3'},()=>0);assert.equal(o.bottom,undefined);assert.equal(o.top,'3');assert.equal(compose(items,{shoes:'missing'},()=>0).shoes,'2')});
