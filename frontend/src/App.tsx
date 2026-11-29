import {Navigate,Route,Routes} from 'react-router-dom'
import {ReactNode} from 'react'
import {Role,session} from './api'
import Layout from './Layout'
import Market from './pages/Market'
import Prices from './pages/Prices'
import Auth from './pages/Auth'
import Listings from './pages/Listings'
import Orders from './pages/Orders'
const Need=({role,children}:{role?:Role;children:ReactNode})=>{const s=session();if(!s||(role&&s.role!==role))return <Navigate to='/login' replace/>;return <>{children}</>}
export default function App(){return <Routes><Route element={<Layout/>}>
 <Route index element={<Market/>}/><Route path='prices' element={<Prices/>}/>
 <Route path='login' element={<Auth mode='login'/>}/><Route path='register' element={<Auth mode='register'/>}/>
 <Route path='listings' element={<Need role='FARMER'><Listings/></Need>}/><Route path='orders' element={<Need><Orders/></Need>}/>
</Route></Routes>}
