import {useState} from 'react'
import {useQuery,useQueryClient} from '@tanstack/react-query'
import {api,ngn,session,Order} from '../api'
import {field} from './Market'
const STEPS=['PLACED','CONFIRMED','IN_TRANSIT','DELIVERED']
const LABEL:Record<string,string>={PLACED:'Placed',CONFIRMED:'Confirmed',IN_TRANSIT:'On the road',DELIVERED:'Delivered',CANCELLED:'Cancelled'}
const ADVANCE:Record<string,[string,string]>={PLACED:['CONFIRMED','Confirm order'],CONFIRMED:['IN_TRANSIT','Mark as on the road'],IN_TRANSIT:['DELIVERED','Mark as delivered']}
function Card({o,farmer,done}:{o:Order;farmer:boolean;done:()=>void}){
 const [stars,setStars]=useState('5'),[note,setNote]=useState(''),[err,setErr]=useState('')
 const run=async(f:()=>Promise<unknown>)=>{setErr('');try{await f();done()}catch(e){setErr((e as Error).message)}}
 const at=STEPS.indexOf(o.status),adv=ADVANCE[o.status]
 return <li className='py-5'>
  <div className='flex flex-wrap items-baseline justify-between gap-2'><h3 className='text-lg font-bold'>{o.quantity} {o.unit} of {o.product}</h3><p className='font-display text-xl font-extrabold text-leaf'>{ngn(o.total)}</p></div>
  <p className='text-sm text-mut'>{farmer?`Buyer: ${o.buyerName}`:`Farmer: ${o.farmerName}`}. Deliver to {o.deliveryAddress}.{farmer&&` You receive ${ngn(o.total-o.commission)} after the ${ngn(o.commission)} platform fee.`}</p>
  {o.status==='CANCELLED'?<p className='mt-3 text-sm font-medium text-chili'>This order was cancelled and the stock returned to the listing.</p>:
   <ol className='mt-3 grid max-w-xl grid-cols-4 gap-2 text-xs'>{STEPS.map((s,i)=><li key={s}><div className={`h-1.5 rounded ${i<=at?'bg-leaf':'bg-line'}`}/><span className={i===at?'font-semibold text-ink':'text-mut'}>{LABEL[s]}</span></li>)}</ol>}
  <div className='mt-3 flex flex-wrap items-center gap-2'>
   {farmer&&adv&&<button onClick={()=>run(()=>api.setStatus(o.id,adv[0]))} className='rounded bg-leaf px-3 py-2 text-sm font-medium text-white'>{adv[1]}</button>}
   {((farmer&&(o.status==='PLACED'||o.status==='CONFIRMED'))||(!farmer&&o.status==='PLACED'))&&<button onClick={()=>run(()=>api.setStatus(o.id,'CANCELLED'))} className='rounded border border-line px-3 py-2 text-sm text-chili'>Cancel order</button>}
   {!farmer&&o.status==='DELIVERED'&&!o.rated&&<><select value={stars} onChange={e=>setStars(e.target.value)} aria-label='Rating' className={field}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} out of 5</option>)}</select><input value={note} onChange={e=>setNote(e.target.value)} placeholder='Comment (optional)' className={`${field} w-56`}/><button onClick={()=>run(()=>api.rate(o.id,+stars,note))} className='rounded bg-ink px-3 py-2 text-sm font-medium text-white'>Rate farmer</button></>}
   {!farmer&&o.rated&&<span className='text-sm text-mut'>You rated this order.</span>}</div>
  {err&&<p role='alert' className='mt-2 text-sm text-chili'>{err}</p>}</li>}
export default function Orders(){
 const qc=useQueryClient(),farmer=session()?.role==='FARMER'
 const {data:rows=[],isLoading}=useQuery({queryKey:['orders'],queryFn:api.orders})
 const done=()=>{qc.invalidateQueries({queryKey:['orders']});qc.invalidateQueries({queryKey:['listings']})}
 return <div><h1 className='text-3xl font-extrabold'>Orders</h1><p className='mt-1 text-mut'>{farmer?'Confirm orders, then update them as they travel to the buyer.':'Follow each order from the farm to your door.'}</p>
  <ul className='mt-6 divide-y divide-line border-y border-line'>{isLoading&&<li className='py-6 text-mut'>Loading orders...</li>}{!isLoading&&rows.length===0&&<li className='py-6 text-mut'>{farmer?'No orders yet. They appear here when a buyer orders your produce.':'You have not placed an order yet. Browse the market to find produce.'}</li>}
   {rows.map(o=><Card key={o.id} o={o} farmer={farmer} done={done}/>)}</ul></div>}
