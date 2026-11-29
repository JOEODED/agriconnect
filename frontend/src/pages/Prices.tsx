import {useQuery} from '@tanstack/react-query'
import {api,ngn} from '../api'
export default function Prices(){
 const {data:rows=[],isLoading}=useQuery({queryKey:['prices'],queryFn:api.prices})
 const top=Math.max(1,...rows.map(r=>r.maxPrice))
 return <div><h1 className='text-3xl font-extrabold'>What produce costs right now</h1><p className='mt-1 max-w-xl text-mut'>Prices come from current farm listings. The bar shows the lowest to the highest price asked for each produce.</p>
  <table className='mt-6 w-full min-w-[560px] text-left text-sm'><thead className='border-b border-line text-mut'><tr>{['Produce','Average','Price range','Listings','In stock'].map(h=><th key={h} className='py-2 font-medium'>{h}</th>)}</tr></thead>
   <tbody className='divide-y divide-line'>{isLoading&&<tr><td className='py-6 text-mut' colSpan={5}>Loading prices...</td></tr>}{!isLoading&&rows.length===0&&<tr><td className='py-6 text-mut' colSpan={5}>No prices yet. They appear when farmers list produce.</td></tr>}
    {rows.map(r=><tr key={r.product}><td className='py-3 font-semibold'>{r.product}</td><td className='font-display text-base font-bold text-leaf'>{ngn(r.avgPrice)}</td>
     <td className='w-64 pr-4'><div className='relative h-2 rounded bg-line'><div className='absolute h-2 rounded bg-maize' style={{left:`${r.minPrice/top*100}%`,width:`${Math.max(2,(r.maxPrice-r.minPrice)/top*100)}%`}}/></div><span className='text-xs text-mut'>{ngn(r.minPrice)} to {ngn(r.maxPrice)}</span></td>
     <td>{r.listings}</td><td>{r.totalQuantity}</td></tr>)}</tbody></table></div>}
