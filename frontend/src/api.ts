export type Role='FARMER'|'BUYER'
export type Session={token:string;role:Role;fullName:string}
export type Listing={id:string;farmerName:string;farmerRating:number|null;ratingCount:number;product:string;category:string;unit:string;quantityAvailable:number;pricePerUnit:number;state:string;description:string|null}
export type Order={id:string;product:string;unit:string;quantity:number;unitPrice:number;total:number;commission:number;status:string;deliveryAddress:string;buyerName:string;farmerName:string;rated:boolean;createdAt:string}
export type PriceStat={product:string;avgPrice:number;minPrice:number;maxPrice:number;listings:number;totalQuantity:number}
export type ListingInput={product:string;category:string;unit:string;quantityAvailable:number;pricePerUnit:number;state:string;description:string}
export const STATES=['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT Abuja','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara']
export const CATEGORIES=['Vegetables','Grains','Tubers','Fruits','Legumes','Livestock','Other']
export const UNITS=['basket','bag','kg','tonne','crate','bunch']
export const ngn=(n:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n)
const BASE=import.meta.env.VITE_API_URL||'http://localhost:8080'
export const session=():Session|null=>{try{return JSON.parse(localStorage.getItem('ac-session')||'null')}catch{return null}}
export const setSession=(s:Session|null)=>{if(s)localStorage.setItem('ac-session',JSON.stringify(s));else localStorage.removeItem('ac-session')}
async function req<T>(path:string,method='GET',body?:unknown):Promise<T>{
 const s=session()
 const r=await fetch(BASE+path,{method,headers:{'Content-Type':'application/json',...(s?{Authorization:`Bearer ${s.token}`}:{})},body:body===undefined?undefined:JSON.stringify(body)})
 if(r.status===401&&s){setSession(null);location.href='/login'}
 if(!r.ok){const b=await r.json().catch(()=>({}));throw new Error(b.error||`Request failed (${r.status})`)}
 return r.status===204?(undefined as T):r.json()}
export const api={
 login:(email:string,password:string)=>req<Session>('/api/auth/login','POST',{email,password}),
 register:(b:object)=>req<Session>('/api/auth/register','POST',b),
 listings:(q:string,state:string)=>req<Listing[]>(`/api/listings?q=${encodeURIComponent(q)}&state=${encodeURIComponent(state)}`),
 myListings:()=>req<Listing[]>('/api/my/listings'),
 createListing:(b:ListingInput)=>req<Listing>('/api/listings','POST',b),
 updateListing:(id:string,b:ListingInput)=>req<Listing>(`/api/listings/${id}`,'PUT',b),
 removeListing:(id:string)=>req<void>(`/api/listings/${id}`,'DELETE'),
 prices:()=>req<PriceStat[]>('/api/analytics/prices'),
 order:(b:{listingId:string;quantity:number;deliveryAddress:string})=>req<Order>('/api/orders','POST',b),
 orders:()=>req<Order[]>('/api/orders'),
 setStatus:(id:string,status:string)=>req<Order>(`/api/orders/${id}/status`,'PATCH',{status}),
 rate:(id:string,stars:number,comment:string)=>req<Order>(`/api/orders/${id}/rating`,'POST',{stars,comment})}
