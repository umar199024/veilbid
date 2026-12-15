const demo={budget:300,bids:[{name:'Cedar Field Services',amount:270},{name:'Juniper Networks',amount:240},{name:'Aster Maintenance',amount:315}]};
export function makeSandbox(){return {...demo,bids:demo.bids.map(b=>({...b})),step:0,winner:null};}
export function advance(m){
 if(m.step>=5)return m;
 const step=m.step+1;
 const winner=step===4?m.bids.reduce((best,b)=>b.amount>0&&b.amount<=m.budget&&(!best||b.amount<best.amount)?b:best,null):m.winner;
 return {...m,step,winner};
}
export function describe(m){
 const won=m.winner?.name??(m.step>=4?'No qualifying quote':'Not selected');
 return {winner:won,done:m.step===5,phase:m.step<4?'Taking quotes':m.step===4?'Award recorded':m.winner?'Paid in simulation':'Refunded in simulation',
 button:m.step<3?'Seal next quote':m.step===3?'Close & compare':m.step===4&&m.winner?'Approve work & pay':'Flow complete',
 rows:m.bids.map((b,i)=>[b.name,i<m.step?'● Sealed':'Awaiting quote']),
 message:m.step===0?'Seal each contractor quote to see how the process works.':m.step<4?m.step+' of '+m.bids.length+' quotes sealed. Amounts stay hidden in the public view.':m.step===4?'Only the winner is published. The losing amounts and budget stay hidden.':m.winner?'Private payout simulated. The public view still shows no payment amount.':'No eligible bid. The buyer’s escrow is refunded in the simulation.'};
}
