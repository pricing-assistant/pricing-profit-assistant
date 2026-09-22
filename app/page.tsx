"use client";
import {useEffect,useMemo,useState} from "react";
import {calculatePricing} from "../lib/pricing";

type Cost={name:string;amount:string};
const blanks=():Cost[]=>Array.from({length:6},()=>({name:"",amount:""}));
const money=(n:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
const emptyContext=()=>localStorage.removeItem("pricingProfitCalculatorContext");

export default function Home(){
 const[type,setType]=useState<"product"|"service">("product"),[name,setName]=useState(""),[price,setPrice]=useState(""),[margin,setMargin]=useState("30"),[volume,setVolume]=useState(""),[batch,setBatch]=useState("1"),[direct,setDirect]=useState(blanks()),[operating,setOperating]=useState(blanks());
 const result=useMemo(()=>calculatePricing({currentPrice:+price||0,targetMargin:(+margin||0)/100,monthlyVolume:+volume||1,unitsPerBatch:+batch||1,directCosts:direct.map(x=>+x.amount||0),operatingCosts:operating.map(x=>+x.amount||0)}),[price,margin,volume,batch,direct,operating]);
 const context=()=>({type,name,currentPrice:+price||0,targetMargin:(+margin||0)/100,expectedMonthlySales:+volume||0,unitsPerBatch:+batch||1,directCosts:direct.filter(x=>x.name||x.amount).map(x=>({name:x.name,amount:+x.amount||0})),monthlyOperatingCosts:operating.filter(x=>x.name||x.amount).map(x=>({name:x.name,amount:+x.amount||0})),calculation:result});
 useEffect(()=>{localStorage.setItem("pricingProfitCalculatorContext",JSON.stringify(context()));},[type,name,price,margin,volume,batch,direct,operating,result]);
 const askAI=()=>{localStorage.setItem("pricingProfitCalculatorContext",JSON.stringify(context()));window.location.href="/targets";};
 const startOver=()=>{emptyContext();window.location.reload();};
 const update=(setter:React.Dispatch<React.SetStateAction<Cost[]>>,i:number,f:keyof Cost,v:string)=>setter(p=>p.map((x,j)=>j===i?{...x,[f]:v}:x));
 const addRow=(setter:React.Dispatch<React.SetStateAction<Cost[]>>)=>setter(p=>[...p,{name:"",amount:""}]);
 return <main className="page">
  <section className="hero"><div className="hero-top"><div><p className="eyebrow">THE CHIOMA.ENI FRAMEWORK</p><h1>Stop pricing with vibes.<br/>Start pricing with numbers.</h1></div><button className="reset-button" onClick={startOver}>Start over</button></div><p className="sub">Enter your costs and selling price. We'll show you your real cost, your profit, and a price based on the profit margin you choose.</p><div className="context-pill">Your numbers stay in this browser. No account needed.</div></section>
  <section className="card">
   <h2>Let's price it properly.</h2>
   <div className="toggle"><button className={type==="product"?"active":""} onClick={()=>setType("product")}>Product</button><button className={type==="service"?"active":""} onClick={()=>setType("service")}>Service</button></div>
   <label>What are you pricing?<input value={name} onChange={e=>setName(e.target.value)} placeholder={type==="product"?"e.g. Luxury wig":"e.g. Photography package"}/></label>
   <div className="grid"><label>Current selling price (₦)<input type="number" min="0" value={price} onChange={e=>setPrice(e.target.value)} placeholder="0"/></label><label>Profit margin you want (%)<input type="number" min="0" max="99" value={margin} onChange={e=>setMargin(e.target.value)} placeholder="30"/><small className="field-help">This is the part of your selling price you want to keep as profit after costs. If you are not sure what margin to use, check the Pricing for Profit Blueprint first.</small></label></div>
   <div className="grid"><label>How many can you realistically sell or make each month?<input type="number" min="1" value={volume} onChange={e=>setVolume(e.target.value)} placeholder="e.g. 20"/><small className="field-help">Use a number you can actually produce and deliver, not your dream number.</small></label><label>Units covered by these direct costs<input type="number" min="1" value={batch} onChange={e=>setBatch(e.target.value)} placeholder="1"/><small className="field-help">If the costs you enter below are for 10 dresses, enter 10. If they are for one product/job, enter 1.</small></label></div>
   <div className="section-heading"><h3>Direct costs</h3><p className="hint">Costs directly connected to producing or delivering this product/service.</p></div>
   {direct.map((c,i)=><div className="cost-row" key={i}><input value={c.name} onChange={e=>update(setDirect,i,"name",e.target.value)} placeholder="Cost item"/><input type="number" min="0" value={c.amount} onChange={e=>update(setDirect,i,"amount",e.target.value)} placeholder="₦ amount"/></div>)}
   <button className="add-row" onClick={()=>addRow(setDirect)}>+ Add another direct cost</button>
   <div className="section-heading"><h3>Monthly operating costs</h3><p className="hint">Costs of running the business generally — rent, salaries, electricity, fuel, marketing, software, owner pay, etc.</p></div>
   {operating.map((c,i)=><div className="cost-row" key={i}><input value={c.name} onChange={e=>update(setOperating,i,"name",e.target.value)} placeholder="Cost item"/><input type="number" min="0" value={c.amount} onChange={e=>update(setOperating,i,"amount",e.target.value)} placeholder="₦ monthly amount"/></div>)}
   <button className="add-row" onClick={()=>addRow(setOperating)}>+ Add another operating cost</button>
   <div className="results"><p className="eyebrow">YOUR NUMBERS</p><div className="line"><span>Direct cost per unit</span><strong>{money(result.directCostPerUnit)}</strong></div><div className="line"><span>Operating cost allocated per unit</span><strong>{money(result.allocatedOperatingCost)}</strong></div><div className="line total"><span>Total cost per unit</span><strong>{money(result.totalCost)}</strong></div>{+price>0&&<><div className="line"><span>Current profit per unit</span><strong>{money(result.currentProfit)}</strong></div><div className="line"><span>Current profit margin</span><strong>{(result.currentMargin*100).toFixed(1)}%</strong></div></>}<div className="recommend"><span>Recommended price</span><strong>{money(result.recommendedPrice)}</strong><small>At a {+margin||0}% profit margin</small></div><div className="line"><span>Profit per unit at recommended price</span><strong>{money(result.recommendedProfit)}</strong></div></div>
   <div className="explanation"><h3>What this means</h3><p>{result.message}</p></div>
   <button className="ai-button" onClick={askAI}>Set my target →</button>
  </section>
  <div className="assistant-link"><a href="/targets">Set a profit or revenue target →</a><a href="/PRICING%20FOR%20PROFIT.pdf" target="_blank" rel="noreferrer">Read the Pricing for Profit Blueprint →</a></div><footer>Pricing Profit Assistant • THE CHIOMA.ENI FRAMEWORK</footer>
 </main>;
}
