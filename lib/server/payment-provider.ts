import {HttpError} from './db';
export type Provider='paystack'|'flutterwave';
export function providerSecret(provider:Provider){const value=provider==='paystack'?process.env.PAYSTACK_SECRET_KEY:process.env.FLUTTERWAVE_SECRET_KEY;if(!value)throw new HttpError(503,'The selected payment provider is not configured.');return value;}
export class ProviderError extends HttpError{constructor(public providerStatus:number,public providerMessage:string=''){super(502,'Payment provider could not complete the request. Check payment history before retrying.');}}
export async function providerCall(provider:Provider,path:string,body?:object){
 const base=provider==='paystack'?'https://api.paystack.co':'https://api.flutterwave.com/v3';
 const res=await fetch(base+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+providerSecret(provider),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(12000)});
 const data=await res.json();
 if(!res.ok||data.status===false||data.status==='error')throw new ProviderError(res.status,String(data.message||'').slice(0,250));
 return data;
}
export function verifiedCharge(provider:Provider,data:any,reference:string,amountMinor:number){
 const d=data?.data;
 return !!d&&d.currency==='NGN'&&(provider==='paystack'?d.status==='success'&&d.reference===reference&&Number(d.amount)===amountMinor:d.status==='successful'&&d.tx_ref===reference&&Math.round(Number(d.amount)*100)===amountMinor)&&!!d.id;
}
export function confirmedRefund(provider:Provider,status:string){return provider==='paystack'?status==='processed':['completed-bank-transfer','completed-momo','completed-mpgs','completedmpgs','completed-offline','completed-preauth'].includes(status);}
