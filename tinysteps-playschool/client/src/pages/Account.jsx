import { useState } from 'react';
import { User, Phone } from 'lucide-react';
import { api, initials } from '../api';
import { useStore } from '../context/Store.jsx';
function Msg({m}){return m?<div className={`alert ${m.ok?'alert-ok':'alert-err'}`}>{m.text}</div>:null}
function Profile(){
  const{user,refreshUser}=useStore();const[form,setForm]=useState({full_name:user.full_name});const[msg,setMsg]=useState(null);
  const save=async e=>{e.preventDefault();try{await api('/account/profile',{method:'PUT',body:form});await refreshUser();setMsg({ok:true,text:'Saved.'});}catch(e){setMsg({ok:false,text:e.message})}};
  return <form className="card" onSubmit={save}><h2>Profile</h2><Msg m={msg}/>
    <div className="field"><label>Full name</label><input className="input" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} required/></div>
    <button className="btn btn-primary">Save</button></form>;
}
function PhoneSection(){
  const{user,refreshUser}=useStore();const[phone,setPhone]=useState(user.phone||'');const[msg,setMsg]=useState(null);
  const save=async e=>{e.preventDefault();try{await api('/account/phone',{method:'POST',body:{phone}});await refreshUser();setMsg({ok:true,text:'Phone updated.'});}catch(e){setMsg({ok:false,text:e.message})}};
  return <form className="card" onSubmit={save}><h2>Phone number</h2><Msg m={msg}/>
    <div className="field"><label>Mobile</label><input className="input" value={phone} onChange={e=>setPhone(e.target.value)} required/></div>
    <button className="btn btn-primary">Update phone</button></form>;
}
export default function Account(){
  const{user}=useStore();const[tab,setTab]=useState('profile');
  return <><div className="page-head"><div className="wrap"><h1>Account</h1><p>Manage your profile and settings.</p></div></div>
    <div className="wrap account"><nav className="side-nav">
      <button className={tab==='profile'?'on':''} onClick={()=>setTab('profile')}><User size={15}/> Profile</button>
      <button className={tab==='phone'?'on':''} onClick={()=>setTab('phone')}><Phone size={15}/> Phone</button>
    </nav><section>{tab==='profile'&&<Profile/>}{tab==='phone'&&<PhoneSection/>}</section></div></>;
}
