import {makeSandbox,advance,describe} from './scenario.mjs';
const $=id=>document.getElementById(id);
let model=makeSandbox();
function show(mode){
 for(const key of ['sandbox','chain']){$(key).hidden=mode!==key;$(key+'Tab').setAttribute('aria-pressed',String(mode===key));}
 if(mode==='chain') import('./chain.mjs?v=checksum4').then(m=>m.setup()).catch(()=>{$('status').textContent='Testnet component could not be loaded. Refresh to try again.';});
}
function render(){
 const d=describe(model);
 $('phase').textContent=d.phase;$('winner').textContent=d.winner;$('step').textContent=d.button;$('step').disabled=d.done;$('progress').textContent=d.message;
 $('bids').replaceChildren(...d.rows.map(([name,status])=>{
  const div=document.createElement('div');div.className='bidrow';
  const label=document.createElement('strong');label.textContent=name;
  const state=document.createElement('span');state.textContent=status;div.append(label,state);return div;
 }));
}
$('sandboxTab').onclick=()=>show('sandbox');$('chainTab').onclick=()=>show('chain');
$('step').onclick=()=>{model=advance(model);render();};
$('reset').onclick=()=>{model=makeSandbox();render();};render();
