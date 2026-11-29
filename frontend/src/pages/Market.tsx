import {useState} from 'react'
import {Link} from 'react-router-dom'
import {useQuery,useQueryClient} from '@tanstack/react-query'
import {api,ngn,session,STATES,Listing} from '../api'
export const field='rounded border border-line bg-card px-3 py-2 text-sm'
export default function Market(){
 const [q,setQ]=useState(''),[state,setState]=useState(''),[open,setOpen]=useState<string|null>(null)
 const [qty,setQty]=useState('1'),[addr,setAddr]=useState(''),[msg,setMsg]=useState<{ok:boolean;text:string}|null>(null)
 const qc=useQueryClient(),s=session()
 const {data:rows=[],isLoading,isError}=useQuery({queryKey:['listings',q,state],queryFn:()=>api.listings(q,state)})
 const order=async(l:Listing)=>{setMsg(null)
  try{await api.order({listingId:l.id,quantity:+qty,deliveryAddress:addr});setMsg({ok:true,text:`Order placed for ${qty} ${l.unit} of ${l.product}. Track it under Orders.`});setOpen(null);qc.invalidateQueries({queryKey:['listings']});qc.invalidateQueries({queryKey:['prices']})}
  catch(e){setMsg({ok:false,text:(e as Error).message})}}
 return <div>
  <h1 className='max-w-xl text-4xl font-extrabold leading-tight'>Buy produce straight from the farm</h1>
  <p className='mt-2 max-w-xl text-mut'>Compare wholesale prices from farmers across Nigeria, then order directly from the one you trust.</p>
  <div className='mt-6 flex flex-wrap gap-3'>
   <input value={q} onChange={e=>setQ(e.target.value)} placeholder='Search tomatoes, yam, maize' aria-label='Search produce' className={`${field} w-64`}/>
   <select value={state} onChange={e=>setState(e.target.value)} aria-label='Filter by state' className={field}><option value=''>All states</option>{STATES.map(x=><option key={x}>{x}</option>)}</select></div>
  {msg&&<p role='status' className={`mt-4 rounded px-3 py-2 text-sm ${msg.ok?'bg-leaf/10 text-leaf':'bg-chili/10 text-chili'}`}>{msg.text}</p>}
  <ul className='mt-4 divide-y divide-line border-y border-line'>
   {isLoading&&<li className='py-6 text-mut'>Loading produce...</li>}
   {isError&&<li className='py-6 text-chili'>Could not load listings. The server may be waking up, so try again in a minute.</li>}
   {!isLoading&&!isError&&rows.length===0&&<li className='py-6 text-mut'>No produce matches. Clear the search or pick another state.</li>}
   {rows.map(l=><li key={l.id} className='grid gap-3 py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center'>
    <div><h3 className='text-xl font-bold'>{l.product}</h3><p className='text-sm text-mut'>{l.farmerName} in {l.state}. {l.farmerRating?`Rated ${l.farmerRating.toFixed(1)} out of 5 by ${l.ratingCount} buyer${l.ratingCount===1?'':'s'}.`:'No ratings yet.'}</p>{l.description&&<p className='mt-1 text-sm'>{l.description}</p>}</div>
    <div className='sm:text-right'><p className='font-display text-2xl font-extrabold text-leaf'>{ngn(l.pricePerUnit)}<span className='text-sm font-medium text-mut'> per {l.unit}</span></p><p className='text-sm text-mut'>{l.quantityAvailable} {l.unit} available</p></div>
    <div>{!s?<Link to='/login' className='rounded border border-leaf px-4 py-2 text-sm font-medium text-leaf'>Log in to order</Link>:s.role==='BUYER'&&<button onClick={()=>{setOpen(open===l.id?null:l.id);setMsg(null)}} className='rounded bg-leaf px-4 py-2 text-sm font-medium text-white'>{open===l.id?'Close':'Order'}</button>}</div>
    {open===l.id&&<form className='flex flex-wrap items-end gap-3 rounded bg-maize/15 p-3 sm:col-span-3' onSubmit={e=>{e.preventDefault();order(l)}}>
     <label className='text-sm'>Quantity ({l.unit})<input required type='number' min={1} max={l.quantityAvailable} value={qty} onChange={e=>setQty(e.target.value)} className={`${field} mt-1 block w-28`}/></label>
     <label className='min-w-60 flex-1 text-sm'>Delivery address<input required value={addr} onChange={e=>setAddr(e.target.value)} placeholder='Street, city, state' className={`${field} mt-1 block w-full`}/></label>
     <p className='text-sm'>Total <strong>{ngn(l.pricePerUnit*(+qty||0))}</strong></p><button className='rounded bg-ink px-4 py-2 text-sm font-medium text-white'>Place order</button></form>}
   </li>)}</ul></div>}
