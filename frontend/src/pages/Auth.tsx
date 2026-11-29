import {useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {api,setSession,STATES} from '../api'
import {field} from './Market'
export default function Auth({mode}:{mode:'login'|'register'}){
 const nav=useNavigate(),reg=mode==='register',[err,setErr]=useState('')
 const [f,setF]=useState({fullName:'',email:'',password:'',role:'BUYER',state:'Lagos',phone:''})
 const set=(k:keyof typeof f)=>(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setF({...f,[k]:e.target.value})
 const submit=async(e:React.FormEvent)=>{e.preventDefault();setErr('')
  try{const s=reg?await api.register(f):await api.login(f.email,f.password);setSession(s);nav(s.role==='FARMER'?'/listings':'/')}catch(x){setErr((x as Error).message)}}
 return <div className='mx-auto max-w-sm'>
  <h1 className='text-3xl font-extrabold'>{reg?'Create your account':'Welcome back'}</h1>
  <form onSubmit={submit} className='mt-6 space-y-3'>
   {reg&&<><label className='block text-sm'>I want to<select value={f.role} onChange={set('role')} className={`${field} mt-1 w-full`}><option value='BUYER'>Buy produce</option><option value='FARMER'>Sell my produce</option></select></label>
   <input required placeholder='Full name or business name' value={f.fullName} onChange={set('fullName')} className={`${field} w-full`}/>
   <select value={f.state} onChange={set('state')} aria-label='State' className={`${field} w-full`}>{STATES.map(x=><option key={x}>{x}</option>)}</select>
   <input placeholder='Phone number' value={f.phone} onChange={set('phone')} className={`${field} w-full`}/></>}
   <input required type='email' placeholder='Email' value={f.email} onChange={set('email')} className={`${field} w-full`}/>
   <input required type='password' minLength={reg?8:1} placeholder={reg?'Password (8 characters or more)':'Password'} value={f.password} onChange={set('password')} className={`${field} w-full`}/>
   {err&&<p role='alert' className='text-sm text-chili'>{err}</p>}
   <button className='w-full rounded bg-leaf px-4 py-2.5 font-medium text-white'>{reg?'Create account':'Log in'}</button></form>
  <p className='mt-4 text-sm text-mut'>{reg?'Already registered?':'New to AgriConnect?'} <Link className='font-medium text-leaf' to={reg?'/login':'/register'}>{reg?'Log in':'Create an account'}</Link></p></div>}
