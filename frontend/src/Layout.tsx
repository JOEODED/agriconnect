import {Link,NavLink,Outlet} from 'react-router-dom'
import {useQuery} from '@tanstack/react-query'
import {api,ngn,session,setSession} from './api'
export default function Layout(){
 const s=session()
 const {data:stats=[]}=useQuery({queryKey:['prices'],queryFn:api.prices})
 const items=stats.map(p=>`${p.product} from ${ngn(p.minPrice)}`)
 const nav=[['/','Market'],['/prices','Prices'],...(s?.role==='FARMER'?[['/listings','My listings']]:[]),...(s?[['/orders','Orders']]:[])]
 return <div className='min-h-screen'>
  <div className='overflow-hidden bg-leaf text-sm text-maize' aria-label='Lowest current prices'><div className={`flex w-max gap-12 whitespace-nowrap px-4 py-1.5 ${items.length?'ticker':''}`}>{(items.length?[...items,...items]:['No produce is listed yet. Farmers can add the first listing.']).map((t,i)=><span key={i}>{t}</span>)}</div></div>
  <header className='border-b border-line bg-card'><div className='mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3'>
   <Link to='/' className='font-display text-2xl font-extrabold text-leaf'>AgriConnect</Link>
   <nav aria-label='Main' className='flex gap-5 text-sm font-medium'>{nav.map(([to,l])=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`border-b-2 py-1 ${isActive?'border-maize text-ink':'border-transparent text-mut hover:text-ink'}`}>{l}</NavLink>)}</nav>
   <div className='ml-auto flex items-center gap-3 text-sm'>{s?<><span className='text-mut'>{s.fullName}</span><button onClick={()=>{setSession(null);location.href='/'}} className='rounded border border-line px-3 py-1 hover:border-leaf'>Log out</button></>:<><Link to='/login' className='font-medium'>Log in</Link><Link to='/register' className='rounded bg-leaf px-3 py-1.5 font-medium text-white'>Create account</Link></>}</div></div></header>
  <main className='mx-auto max-w-5xl px-4 py-8'><Outlet/></main></div>}
