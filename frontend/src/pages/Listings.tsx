import {useState} from 'react'
import {useQuery,useQueryClient} from '@tanstack/react-query'
import {api,ngn,STATES,CATEGORIES,UNITS,Listing,ListingInput} from '../api'
import {field} from './Market'
const empty:ListingInput={product:'',category:'Vegetables',unit:'basket',quantityAvailable:0,pricePerUnit:0,state:'Benue',description:''}
function Row({l,done}:{l:Listing;done:()=>void}){
 const [qty,setQty]=useState(String(l.quantityAvailable)),[price,setPrice]=useState(String(l.pricePerUnit)),[err,setErr]=useState('')
 const input=():ListingInput=>({product:l.product,category:l.category,unit:l.unit,state:l.state,description:l.description||'',quantityAvailable:+qty,pricePerUnit:+price})
 const run=async(f:()=>Promise<unknown>)=>{setErr('');try{await f();done()}catch(e){setErr((e as Error).message)}}
 return <li className='grid gap-2 py-4 sm:grid-cols-[1fr_auto] sm:items-center'>
  <div><h3 className='text-lg font-bold'>{l.product}</h3><p className='text-sm text-mut'>{l.state}. Priced at {ngn(l.pricePerUnit)} per {l.unit}.</p>{err&&<p role='alert' className='text-sm text-chili'>{err}</p>}</div>
  <div className='flex flex-wrap items-center gap-2'>
   <input type='number' min={0} value={qty} onChange={e=>setQty(e.target.value)} aria-label={`Quantity of ${l.product}`} className={`${field} w-24`}/>
   <input type='number' min={1} value={price} onChange={e=>setPrice(e.target.value)} aria-label={`Price of ${l.product}`} className={`${field} w-28`}/>
   <button onClick={()=>run(()=>api.updateListing(l.id,input()))} className='rounded bg-leaf px-3 py-2 text-sm font-medium text-white'>Save changes</button>
   <button onClick={()=>run(()=>api.removeListing(l.id))} className='rounded border border-line px-3 py-2 text-sm text-chili'>Remove</button></div></li>}
export default function Listings(){
 const qc=useQueryClient(),[f,setF]=useState(empty),[err,setErr]=useState('')
 const {data:rows=[],isLoading}=useQuery({queryKey:['mine'],queryFn:api.myListings})
 const refresh=()=>{qc.invalidateQueries({queryKey:['mine']});qc.invalidateQueries({queryKey:['listings']});qc.invalidateQueries({queryKey:['prices']})}
 const add=async(e:React.FormEvent)=>{e.preventDefault();setErr('');try{await api.createListing(f);setF(empty);refresh()}catch(x){setErr((x as Error).message)}}
 return <div><h1 className='text-3xl font-extrabold'>My listings</h1><p className='mt-1 text-mut'>Buyers see what you list here. Update the quantity as you harvest or sell.</p>
  <form onSubmit={add} className='mt-6 grid gap-3 border-y border-line py-5 sm:grid-cols-3'>
   <input required placeholder='Produce, for example Tomatoes' value={f.product} onChange={e=>setF({...f,product:e.target.value})} className={field}/>
   <select value={f.category} onChange={e=>setF({...f,category:e.target.value})} aria-label='Category' className={field}>{CATEGORIES.map(x=><option key={x}>{x}</option>)}</select>
   <select value={f.state} onChange={e=>setF({...f,state:e.target.value})} aria-label='State where it is grown' className={field}>{STATES.map(x=><option key={x}>{x}</option>)}</select>
   <input required type='number' min={1} placeholder='Quantity available' value={f.quantityAvailable||''} onChange={e=>setF({...f,quantityAvailable:+e.target.value})} className={field}/>
   <select value={f.unit} onChange={e=>setF({...f,unit:e.target.value})} aria-label='Unit' className={field}>{UNITS.map(x=><option key={x}>{x}</option>)}</select>
   <input required type='number' min={1} placeholder='Price per unit (naira)' value={f.pricePerUnit||''} onChange={e=>setF({...f,pricePerUnit:+e.target.value})} className={field}/>
   <input placeholder='Short description (optional)' value={f.description} onChange={e=>setF({...f,description:e.target.value})} className={`${field} sm:col-span-2`}/>
   <button className='rounded bg-leaf px-4 py-2 text-sm font-medium text-white'>Add listing</button>
   {err&&<p role='alert' className='text-sm text-chili sm:col-span-3'>{err}</p>}</form>
  <ul className='divide-y divide-line'>{isLoading&&<li className='py-6 text-mut'>Loading your listings...</li>}{!isLoading&&rows.length===0&&<li className='py-6 text-mut'>You have no listings yet. Add your first produce above.</li>}
   {rows.map(l=><Row key={l.id+l.quantityAvailable+l.pricePerUnit} l={l} done={refresh}/>)}</ul></div>}
