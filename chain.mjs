import {BrowserProvider,Contract,ContractFactory,AbiCoder,Interface,isAddress,getAddress,parseUnits} from './ethers.js';
import {ABI,BYTECODE,RUNTIME} from './build.mjs';
const $=id=>document.getElementById(id);
const TOKEN='0xbD875FBC6048461f703691793049Da082CeF9e78', RPC='https://bsc-testnet-rpc.publicnode.com';
const metadata=['function decimals() view returns(uint8)','function setOperator(address operator,uint48 until)','function isOperator(address holder,address operator) view returns(bool)'];
const stages=['Missing','Taking quotes','Computing','Awarded','Paid','Refunded'];
let inited=false,wallet,provider,signer,account,app,sdk,waiting=false;
const message=x=>$('status').textContent=x;
function describe(key,value){const d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;d.append(dt,dd);return d;}
function receiptLink(hash){const a=document.createElement('a');a.href='https://testnet.bscscan.com/tx/'+hash;a.textContent='View transaction on BscScan ↗';a.target='_blank';a.rel='noopener noreferrer';$('tx').replaceChildren(a);}
async function checkNetwork(){if(!wallet)throw Error('Connect your testnet wallet first.');if(Number(await wallet.request({method:'eth_chainId'}))!==97)throw Error('Switch wallet to BNB Smart Chain testnet (chain ID 97). No mainnet transactions.');}
async function selectNetwork(){
 try{await wallet.request({method:'wallet_switchEthereumChain',params:[{chainId:'0x61'}]});}
 catch(e){if(Number(e.code)!==4902)throw e;await wallet.request({method:'wallet_addEthereumChain',params:[{chainId:'0x61',chainName:'BNB Smart Chain Testnet',rpcUrls:[RPC],blockExplorerUrls:['https://testnet.bscscan.com'],nativeCurrency:{name:'Test BNB',symbol:'tBNB',decimals:18}}]});}
 await checkNetwork();
}
async function connect(){
 const found=[];const grab=e=>{if(e.detail?.provider)found.push(e.detail.provider);};
 window.addEventListener('eip6963:announceProvider',grab);
 window.dispatchEvent(new Event('eip6963:requestProvider'));
 window.removeEventListener('eip6963:announceProvider',grab);
 const candidates=Array.from(new Set(window.ethereum?.providers??(window.ethereum?[window.ethereum]:found)));
 if(candidates.length>1)throw Error('Multiple wallets detected. Open this page in the one wallet app you want to use.');
 wallet=candidates[0];
 if(!wallet)throw Error('No wallet detected here. Open this exact page in your wallet app browser.');
 await wallet.request({method:'eth_requestAccounts'});await selectNetwork();
 provider=new BrowserProvider(wallet,'any');signer=await provider.getSigner();account=await signer.getAddress();app=undefined;sdk=undefined;
 $('account').textContent=account+' · chain 97';
 for(const event of ['accountsChanged','chainChanged']){
  if(!wallet.__veilBidListening)wallet.on?.(event,()=>{app=undefined;signer=undefined;sdk=undefined;$('account').textContent='Session changed. Reconnect.';});
 }
 try{wallet.__veilBidListening=true;}catch{}
 message('Test wallet connected. Deploy or load the VeilBid contract.');
}
async function load(){
 await checkNetwork();
 if(!signer)throw Error('Reconnect your wallet.');
 const address=$('address').value.trim();if(!isAddress(address))throw Error('Enter a valid contract address.');
 const code=await provider.getCode(address);
 if(code==='0x'||code.slice(0,26)!==RUNTIME.slice(0,26))throw Error('No matching VeilBid contract at this testnet address.');
 const ctor=new Contract(address,ABI,signer);
 // Deployed bytecode only differs at the compiler's immutable token references.
 const clean=actual=>IMMUTABLES.reduce((s,{start,length})=>s.slice(0,2+start*2)+'0'.repeat(length*2)+s.slice(2+(start+length)*2),actual.toLowerCase());
 if(clean(code)!==clean(RUNTIME)||getAddress(await ctor.token())!==getAddress(TOKEN))throw Error('This address does not match the verified VeilBid build and its mock token.');
 app=ctor;localStorage.setItem('veilbid-testnet-address',address);$('deploymentNote').textContent='Loaded a matching VeilBid testnet contract.';message('Contract loaded. Create a job or enter an existing job number.');
}
function errorDetail(e){
 const inner=e?.info?.error?.data?.originalError??e?.data?.originalError??e?.info?.error??e?.error??e;
 const code=inner?.code??e?.code;
 if(code===4001||code==='ACTION_REJECTED')return 'Wallet request was cancelled.';
 const raw=inner?.message??e?.revert?.name??e?.shortMessage??e?.message??'Action did not complete.';
 const clean=String(raw).split(/\s*\(action=|\s*\(error=|\s*\(transaction=/)[0].replace(/0x[0-9a-f]{66,}/gi,'[data omitted]').slice(0,180);
 return (code==null?'':'['+code+'] ')+clean;
}
async function deploy(){
 await checkNetwork();if(!signer)throw Error('Reconnect your wallet.');
 const from=account, key='veilbid-deploy-hash:'+from.toLowerCase();
 const verify=async hash=>{
  receiptLink(hash);
  message('Deployment submitted; waiting for BNB testnet confirmation. Do not deploy again.');
  let receipt;
  try{receipt=await provider.waitForTransaction(hash,1,90000);}catch{throw Error('Transaction not confirmed yet. Check the explorer link before retrying.');}
  if(!receipt)throw Error('Transaction not confirmed yet. Check the explorer link before retrying.');
  if(receipt.status!==1||!receipt.contractAddress){localStorage.removeItem(key);throw Error('BNB testnet recorded a failed deployment. Check the transaction link.');}
  $('address').value=receipt.contractAddress;
  localStorage.setItem('veilbid-testnet-address',receipt.contractAddress);
  await load();
 };
 const existing=localStorage.getItem(key);
 if(existing&&/^0x[0-9a-f]{64}$/i.test(existing))return verify(existing);
 message('Checking deployment against the wallet’s BNB Testnet connection.');
 let tx;
 try{
  if(await provider.getBalance(from)===0n)throw Error('This wallet has no test BNB for gas.');
  if(await provider.getCode(TOKEN)==='0x')throw Error('The official mock cUSDC is not visible at the configured address.');
  const {data}=await new ContractFactory(ABI,BYTECODE).getDeployTransaction(TOKEN);
  tx={from,data,value:'0x0'};
  const gas=BigInt(await wallet.request({method:'eth_estimateGas',params:[tx]}));
  tx.gas='0x'+((gas*120n+99n)/100n).toString(16);
 }catch(e){throw Error('Preflight failed: '+errorDetail(e));}
 await checkNetwork();if(await signer.getAddress()!==from)throw Error('Wallet account changed. Reconnect and retry.');
 message('Review the contract deployment in your wallet. Only test BNB gas is used.');
 let hash;
 try{hash=await wallet.request({method:'eth_sendTransaction',params:[tx]});}
 catch(e){throw Error('Wallet deployment request: '+errorDetail(e));}
 if(typeof hash!=='string'||!/^0x[0-9a-f]{64}$/i.test(hash))throw Error('Wallet returned no transaction hash. Check its Activity before retrying.');
 localStorage.setItem(key,hash);
 return verify(hash);
}
async function relayer(){
 if(!sdk){
  const {initSDK,createInstance,SepoliaConfig}=await import('./relayer-sdk-js.js');
  const loadWasm=async name=>{
   const url=new URL('./'+name,import.meta.url);
   const res=await fetch(url);
   if(!res.ok)throw Error('Encryption file '+name+' unavailable (HTTP '+res.status+').');
   return new Uint8Array(await res.arrayBuffer());
  };
  const [tfheParams,kmsParams]=await Promise.all([loadWasm('tfhe_bg.wasm'),loadWasm('kms_lib_bg.wasm')]);
  await initSDK({thread:0,tfheParams,kmsParams});
  sdk=await createInstance({...SepoliaConfig, chainId:97, network:{request:({method,params})=>provider.send(method,params??[])},
   aclContractAddress:'0x9Adac873Ae2f737AF011f0778305Cff0B220ac36',
   kmsContractAddress:'0x1F7CAD0c05fDED5F988683AdfDB4F242b310cdcB',
   inputVerifierContractAddress:'0xDd378841F0125656b97818d9d371e1027Df4c424'});
 }
 return sdk;
}
async function ensureApp(){await checkNetwork();if(!app||!signer)throw Error('Load your testnet VeilBid contract first.');}
function jobId(){const input=$('id').value.trim();if(!/^[1-9][0-9]{0,15}$/.test(input))throw Error('Enter a positive job number.');return BigInt(input);}
function token(){return new Contract(TOKEN,metadata,signer);}
async function encrypted(id){
 const raw=$(id).value.trim();
 if(!/^\d{1,13}(\.\d{1,8})?$/.test(raw))throw Error('Enter a positive token amount.');
 const n=parseUnits(raw,Number(await token().decimals()));
 if(n<=0n||n>18446744073709551615n)throw Error('Token amount is outside the supported range.');
 const input=(await relayer()).createEncryptedInput(getAddress(await app.getAddress()),getAddress(account));input.add64(n);
 message('Encrypting on this device. Review the next request in your test wallet.');
 return input.encrypt();
}
async function sent(tx){receiptLink(tx.hash);message('Waiting for testnet confirmation…');const mined=await tx.wait();if(mined.status!==1)throw Error('The test transaction did not succeed.');return mined;}
async function info(){
 await ensureApp();const d=await app.job(jobId());if(!Number(d.stage))throw Error('This job does not exist.');
 const listed=d.invited.some(a=>a.toLowerCase()===account.toLowerCase());
 const buyer=d.buyer.toLowerCase()===account.toLowerCase();
 $('jobDetails').replaceChildren(describe('Job',d.title),describe('Stage',stages[Number(d.stage)]),describe('Deadline',new Date(Number(d.deadline)*1000).toLocaleString()),
 describe('Connected role',buyer?'Buyer':listed?'Invited contractor':'Observer'),
 describe('Quotes sealed',String(d.submitted)+' / '+d.invited.length),describe('Budget and quotes','Not public'),
 describe('Winner',Number(d.stage)===3||Number(d.stage)===4?d.winner:'Not awarded'));
 return d;
}
function bind(id,fn){$(id).onclick=async()=>{if(waiting)return;waiting=true;$(id).disabled=true;try{await fn();}catch(e){message(errorDetail(e));}finally{waiting=false;$(id).disabled=false;}};}
import {IMMUTABLES} from './build.mjs';
export function setup(){
 if(inited)return;inited=true;
 const saved=new URL(location.href).searchParams.get('address')??localStorage.getItem('veilbid-testnet-address');if(saved&&isAddress(saved))$('address').value=saved;
 const requestedId=new URL(location.href).searchParams.get('job');if(requestedId&&/^[1-9][0-9]{0,15}$/.test(requestedId))$('id').value=requestedId;
 bind('connect',connect);bind('load',load);bind('deploy',deploy);bind('refresh',async()=>{await info();message('Job read on BNB testnet.');});
 for(const [id,offset] of [['authorize',900],['revoke',0]])bind(id,async()=>{
  await ensureApp();const now=Number((await provider.getBlock('latest')).timestamp);
  await sent(await token().setOperator(await app.getAddress(),offset?now+offset:0));message(offset?'Escrow permission expires after 15 minutes.':'Escrow permission removed.');
 });
 bind('create',async()=>{
  await ensureApp();const seconds=Number($('minutes').value)*60;
  if(!Number.isInteger(seconds)||seconds<60||seconds>2592000)throw Error('Choose 1 to 43,200 minutes.');
  const title=$('title').value.trim(),invited=$('invite').value.trim().split(/\s*[\n,]\s*/);
  if(!title||new TextEncoder().encode(title).length>100||invited.length<2||invited.length>5||invited.some(a=>!isAddress(a)||/^0x0{40}$/i.test(a)||a.toLowerCase()===account.toLowerCase())||new Set(invited.map(a=>a.toLowerCase())).size!==invited.length)throw Error('Use a short title and 2–5 unique test wallets other than yours.');
  if(!await token().isOperator(account,await app.getAddress()))throw Error('Allow escrow first, then complete funding before permission expires.');
  const data=await encrypted('budget');await checkNetwork();
  const now=Number((await provider.getBlock('latest')).timestamp);
  const result=await sent(await app.createJob(title,now+seconds,invited,data.handles[0],data.inputProof));
  const iface=new Interface(ABI);const event=result.logs.filter(log=>log.address.toLowerCase()===String(app.target).toLowerCase()).map(l=>{try{return iface.parseLog(l);}catch{return null;}}).find(e=>e?.name==='JobCreated');
  if(!event)throw Error('Confirmed, but job event not found. See explorer.');
  $('id').value=event.args.id.toString();$('budget').value='';await info();message('Job opened. Check your confidential token balance to confirm the actual funding.');
 });
 bind('bid',async()=>{await ensureApp();const id=jobId(),j=await app.job(id);if(!j.invited.some(a=>a.toLowerCase()===account.toLowerCase()))throw Error('This wallet is not invited.');if(await app.hasBid(id,account))throw Error('This wallet has already bid.');const data=await encrypted('quote');await checkNetwork();await sent(await app.submitBid(id,data.handles[0],data.inputProof));$('quote').value='';await info();message('Encrypted quote sealed.');});
 bind('decide',async()=>{const j=await info();if((await provider.getBlock('latest')).timestamp<Number(j.deadline))throw Error('Wait until the bidding deadline.');await sent(await app.requestDecision(jobId()));await info();message('Bidding closed. Verify the winner proof if the job is computing.');});
 bind('finalize',async()=>{const j=await info();if(Number(j.stage)!==2)throw Error('Close bidding first.');const id=jobId();message('Requesting a proof for the winner slot only.');const out=await (await relayer()).publicDecrypt([j.decisionHandle]);const [slot]=AbiCoder.defaultAbiCoder().decode(['uint8'],out.abiEncodedClearValues);await checkNetwork();await sent(await app.finalizeDecision(id,slot,out.decryptionProof));await info();message('Winner proof verified on BNB testnet.');});
 bind('pay',async()=>{const j=await info();if(j.buyer.toLowerCase()!==account.toLowerCase()||Number(j.stage)!==3)throw Error('Only the buyer can pay an awarded job.');await sent(await app.approveAndPay(jobId()));await info();message('Confidential payout and remainder transfer submitted on testnet.');});
}
