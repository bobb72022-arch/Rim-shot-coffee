import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

/*
  Add your Supabase project URL and ANON/PUBLISHABLE key below.
  The anon key is intended for browser use; never put a service_role key here.
*/
const SUPABASE_URL = "https://tsetwidqcndbfhxeivqd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_J61WXLyUoXyZEIQAXGasRg_Ip9IVoA0";
const configured = !SUPABASE_URL.startsWith("YOUR_") && !SUPABASE_ANON_KEY.startsWith("YOUR_");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const menu = [
  ["Espresso Bar","Espresso",4],["Espresso Bar","Double Espresso",6],["Espresso Bar","Americano",5],
  ["Espresso Bar","Cappuccino",7],["Espresso Bar","Café Latte",7],["Espresso Bar","Flat White",7],
  ["Espresso Bar","Café Mocha",8],["Espresso Bar","White Chocolate Mocha",9],["Espresso Bar","Caramel Macchiato",9],
  ["Espresso Bar","Vanilla Latte",8],["Espresso Bar","Hazelnut Latte",8],
  ["House Favorites","The Rim Shot",9],["House Favorites","The Golden Hour",9],["House Favorites","The Mountain Morning",10],
  ["House Favorites","The Sunday Best",9],["House Favorites","The Porch Swing",9],["House Favorites","The Country Roads",9],
  ["House Favorites","The Little Bear",9],["House Favorites","The Cozy Cabin",10],
  ["Iced & Cold Brew","Iced Coffee",6],["Iced & Cold Brew","Iced Americano",6],["Iced & Cold Brew","Iced Vanilla Latte",8],
  ["Iced & Cold Brew","Iced Caramel Macchiato",9],["Iced & Cold Brew","Iced White Chocolate Mocha",9],
  ["Iced & Cold Brew","Iced Brown Sugar Latte",9],["Iced & Cold Brew","Classic Cold Brew",8],
  ["Iced & Cold Brew","Vanilla Sweet Cream Cold Brew",9],["Iced & Cold Brew","Salted Caramel Cold Brew",9],
  ["Iced & Cold Brew","Honey Cinnamon Cold Brew",9],
  ["Tea, Matcha & More","Classic Chai Latte",7],["Tea, Matcha & More","Dirty Chai Latte",9],
  ["Tea, Matcha & More","Matcha Latte",8],["Tea, Matcha & More","Iced Matcha Latte",8],
  ["Tea, Matcha & More","Strawberry Matcha",10],["Tea, Matcha & More","Honey Lavender Matcha",10],
  ["Tea, Matcha & More","London Fog",7],["Tea, Matcha & More","Earl Grey Tea",5],
  ["Tea, Matcha & More","Peppermint Tea",5],["Tea, Matcha & More","Chamomile Tea",5],
  ["Tea, Matcha & More","Hot Chocolate",6],["Tea, Matcha & More","White Hot Chocolate",7],["Tea, Matcha & More","Strawberry Lemonade",6],
  ["Bakery","Butter Croissant",5],["Bakery","Chocolate Croissant",6],["Bakery","Blueberry Muffin",5],
  ["Bakery","Lemon Poppyseed Muffin",5],["Bakery","Cinnamon Roll",6],["Bakery","Maple Pecan Scone",6],
  ["Bakery","Chocolate Chip Cookie",4],["Bakery","Brown Butter Blondie",5],["Bakery","Banana Bread",5],
  ["Bakery","Coffee Cake",6],["Bakery","Apple Turnover",6],["Bakery","Blueberry Crumble Bar",5],
  ["Little Lunch","Turkey & Swiss Croissant",10],["Little Lunch","Ham & Cheddar Panini",11],
  ["Little Lunch","Chicken Pesto Panini",12],["Little Lunch","Caprese Sandwich",11],
  ["Little Lunch","Classic Breakfast Sandwich",9],["Little Lunch","Avocado Toast",9],["Little Lunch","Seasonal Fruit Cup",6],
  ["Combos","The Morning Drive",9],["Combos","The Sweet Escape",11],["Combos","The Cabin Combo",12],
  ["Combos","The Lunch Break",15],["Combos","The Neighbor",18]
].map(([category,name,price])=>({category,name,price:Number(price)}));

let user=null, profile=null, cart=[], activeCategory="All", currentShift=null;
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Number(n||0));
const dateLabel = new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
$("today-label").textContent=dateLabel;

function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2800)}
function initials(name="RS"){return name.split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase()}
function isManager(){return ["management","owner"].includes(profile?.role)}
function isOwner(){return profile?.role==="owner"}
function safe(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showLogin(message=""){ $("login-view").classList.remove("hidden");$("app-view").classList.add("hidden");$("login-message").textContent=message }
function showApp(){ $("login-view").classList.add("hidden");$("app-view").classList.remove("hidden");$("staff-name").textContent=profile.full_name||user.email;$("staff-role").textContent=profile.role;$("avatar").textContent=initials(profile.full_name||user.email);document.querySelectorAll(".manager-only").forEach(x=>x.classList.toggle("hidden",!isManager()));renderProducts();loadMyShift();loadMyShifts();loadMyExpenses(); }
async function loadProfile(){const {data,error}=await supabase.from("profiles").select("*").eq("id",user.id).single();if(error||!data){await supabase.auth.signOut();showLogin("Your account has no staff profile yet. Ask the owner to set it up.");return}profile=data;showApp()}
$("login-form").addEventListener("submit",async e=>{e.preventDefault();if(!configured){$("login-message").textContent="Setup needed: add your Supabase URL and public anon key in app.js.";return}const {data,error}=await supabase.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){$("login-message").textContent=error.message;return}user=data.user;await loadProfile()});
$("signout").addEventListener("click",async()=>{await supabase.auth.signOut();user=null;profile=null;showLogin()});
if(configured){supabase.auth.getSession().then(async({data})=>{if(data.session){user=data.session.user;await loadProfile()}});supabase.auth.onAuthStateChange(async(_event,session)=>{if(session&&!profile){user=session.user;await loadProfile()}})}else{$("login-message").textContent="Connect Supabase to activate employee sign-in."}

function renderProducts(){
  const cats=["All",...new Set(menu.map(x=>x.category))];
  $("category-tabs").innerHTML=cats.map(c=>`<button class="category-tab ${activeCategory===c?"active":""}" data-cat="${safe(c)}">${safe(c)}</button>`).join("");
  $("category-tabs").querySelectorAll("button").forEach(b=>b.onclick=()=>{activeCategory=b.dataset.cat;renderProducts()});
  const items=menu.filter(x=>activeCategory==="All"||x.category===activeCategory);
  $("product-grid").innerHTML=items.map((x,i)=>`<button class="product" data-name="${safe(x.name)}"><strong>${safe(x.name)}</strong><span>${money(x.price)}</span></button>`).join("");
  $("product-grid").querySelectorAll("button").forEach(b=>b.onclick=()=>addToCart(b.dataset.name));
}
function addToCart(name){const item=menu.find(x=>x.name===name);const existing=cart.find(x=>x.name===name);if(existing)existing.quantity++;else cart.push({...item,quantity:1});renderCart()}
function renderCart(){
  $("cart-items").innerHTML=cart.length?cart.map((x,i)=>`<div class="cart-row"><div><strong>${safe(x.name)}</strong><small>${money(x.price)} each</small></div><div class="cart-controls"><button data-dec="${i}">−</button><span>${x.quantity}</span><button data-inc="${i}">+</button></div></div>`).join(""):`<p class="empty-state">Your order is waiting for something lovely.</p>`;
  $("cart-items").querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{const i=+b.dataset.dec;cart[i].quantity--;if(!cart[i].quantity)cart.splice(i,1);renderCart()});
  $("cart-items").querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>{cart[+b.dataset.inc].quantity++;renderCart()});
  $("cart-total").textContent=money(cart.reduce((s,x)=>s+x.price*x.quantity,0));$("complete-sale").disabled=!cart.length;
}
$("clear-cart").onclick=()=>{cart=[];renderCart()};
async function notifyDiscord(eventType,payload){try{const {error}=await supabase.functions.invoke("discord-notify",{body:{eventType,payload}});if(error)console.warn("Discord notification failed",error.message)}catch(e){console.warn("Discord notification failed",e)}}
$("complete-sale").onclick=async()=>{
  if(!cart.length)return;const total=cart.reduce((s,x)=>s+x.price*x.quantity,0);
  $("complete-sale").disabled=true;
  const {data:sale,error}=await supabase.from("sales").insert({employee_id:user.id,total,payment_method:$("payment-method").value}).select().single();
  if(error){toast("Sale could not be saved: "+error.message);$("complete-sale").disabled=false;return}
  const rows=cart.map(x=>({sale_id:sale.id,item_name:x.name,category:x.category,unit_price:x.price,quantity:x.quantity,line_total:x.price*x.quantity}));
  const result=await supabase.from("sale_items").insert(rows);
  if(result.error){toast("Sale saved, but item details need manager review.");console.error(result.error)}else toast("Sale recorded. Thank you!");
  await notifyDiscord("sale_completed",{saleId:sale.id,total,items:cart.map(x=>({name:x.name,quantity:x.quantity,price:x.price})),paymentMethod:$("payment-method").value});
  cart=[];renderCart();
};
async function loadMyShift(){
  const {data,error}=await supabase.from("shifts").select("*").eq("employee_id",user.id).is("clock_out",null).order("clock_in",{ascending:false}).limit(1);
  if(error){toast(error.message);return}currentShift=data?.[0]||null;
  $("clock-status").textContent=currentShift?"You're on the clock":"Not clocked in";
  $("clock-detail").textContent=currentShift?`Started ${new Date(currentShift.clock_in).toLocaleString()}`:"Clock in when you're ready to start your shift.";
  $("clock-in").disabled=!!currentShift;$("clock-out").disabled=!currentShift;
}
$("clock-in").onclick=async()=>{const {data,error}=await supabase.from("shifts").insert({employee_id:user.id}).select().single();if(error){toast(error.message);return}currentShift=data;await notifyDiscord("clock_in",{employee:profile.full_name,role:profile.job_title||"Staff",time:data.clock_in});await loadMyShift();await loadMyShifts();toast("You're clocked in. Have a great shift!")};
$("clock-out").onclick=async()=>{if(!currentShift)return;const end=new Date().toISOString();const {data,error}=await supabase.from("shifts").update({clock_out:end}).eq("id",currentShift.id).select().single();if(error){toast(error.message);return}const hours=(new Date(end)-new Date(currentShift.clock_in))/3600000;await notifyDiscord("clock_out",{employee:profile.full_name,time:end,hours});await loadMyShift();await loadMyShifts();toast("Clocked out. Thank you for your work!")};
async function loadMyShifts(){const {data,error}=await supabase.from("shifts").select("*").eq("employee_id",user.id).order("clock_in",{ascending:false}).limit(20);if(error)return;$("my-shifts").innerHTML=table(["Date","Clock in","Clock out","Hours"],(data||[]).map(x=>[new Date(x.clock_in).toLocaleDateString(),new Date(x.clock_in).toLocaleTimeString(),x.clock_out?new Date(x.clock_out).toLocaleTimeString():"<span class='status-pill'>Active</span>",x.clock_out?((new Date(x.clock_out)-new Date(x.clock_in))/3600000).toFixed(2):"—"]))}
$("expense-form").onsubmit=async e=>{e.preventDefault();const file=$("expense-receipt").files[0];let receipt_path=null;if(file){const path=`${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;const up=await supabase.storage.from("receipts").upload(path,file,{upsert:false});if(up.error){$("expense-message").textContent=up.error.message;return}receipt_path=path}
  const payload={employee_id:user.id,description:$("expense-description").value,amount:Number($("expense-amount").value),category:$("expense-category").value,notes:$("expense-notes").value,receipt_path};
  const {data,error}=await supabase.from("expenses").insert(payload).select().single();if(error){$("expense-message").textContent=error.message;return}
  await notifyDiscord("expense_created",{description:payload.description,amount:payload.amount,category:payload.category,employee:profile.full_name,expenseId:data.id,hasReceipt:!!receipt_path});
  e.target.reset();$("expense-message").textContent="Expense saved.";await loadMyExpenses();toast("Expense recorded");
};
async function loadMyExpenses(){const {data,error}=await supabase.from("expenses").select("*").eq("employee_id",user.id).order("created_at",{ascending:false}).limit(20);if(error)return;$("my-expenses").innerHTML=table(["Date","Description","Category","Amount"],(data||[]).map(x=>[new Date(x.created_at).toLocaleDateString(),safe(x.description),safe(x.category),money(x.amount)]))}
function table(headers,rows){if(!rows.length)return'<p class="muted">No records yet.</p>';return `<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v??"—"}</td>`).join("")}</tr>`).join("")}</tbody></table>`}
async function loadReports(){
  const since=new Date();since.setHours(0,0,0,0);
  const [sales,expenses,staff]=await Promise.all([supabase.from("sales").select("*,profiles(full_name)").gte("created_at",since.toISOString()).order("created_at",{ascending:false}),supabase.from("expenses").select("*,profiles(full_name)").gte("created_at",since.toISOString()).order("created_at",{ascending:false}),supabase.from("profiles").select("id")]);
  if(sales.error||expenses.error){toast("Could not load reports");return}
  const total=(sales.data||[]).reduce((s,x)=>s+Number(x.total),0),spent=(expenses.data||[]).reduce((s,x)=>s+Number(x.amount),0);
  $("stats-grid").innerHTML=[["Today's sales",money(total)],["Today's expenses",money(spent)],["Net before other costs",money(total-spent)],["Staff accounts",(staff.data||[]).length]].map(([a,b])=>`<div class="stat-card"><span>${a}</span><strong>${b}</strong></div>`).join("");
  $("sales-table").innerHTML=table(["Time","Employee","Payment","Total"],(sales.data||[]).map(x=>[new Date(x.created_at).toLocaleTimeString(),safe(x.profiles?.full_name||"Staff"),safe(x.payment_method),money(x.total)]));
  $("all-expenses").innerHTML=table(["Time","Employee","Description","Amount"],(expenses.data||[]).map(x=>[new Date(x.created_at).toLocaleTimeString(),safe(x.profiles?.full_name||"Staff"),safe(x.description),money(x.amount)]));
}
async function loadStaff(){const {data,error}=await supabase.from("profiles").select("full_name,role,job_title,created_at").order("full_name");if(error){$("staff-table").textContent=error.message;return}$("staff-table").innerHTML=table(["Name","Position","Access","Joined"],(data||[]).map(x=>[safe(x.full_name),safe(x.job_title||"—"),safe(x.role),new Date(x.created_at).toLocaleDateString()]))}
async function loadRecords(){const {data,error}=await supabase.from("audit_log").select("*").order("created_at",{ascending:false}).limit(50);if(error){$("records-table").textContent=error.message;return}$("records-table").innerHTML=table(["Date","Event","Details"],(data||[]).map(x=>[new Date(x.created_at).toLocaleString(),safe(x.event_type),safe(JSON.stringify(x.details||{}))]))}
document.querySelectorAll(".nav-link[data-page]").forEach(b=>b.onclick=async()=>{const page=b.dataset.page;if(["reports","staff","records"].includes(page)&&!isManager())return;document.querySelectorAll(".nav-link[data-page]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".page").forEach(x=>x.classList.add("hidden"));$("page-"+page).classList.remove("hidden");$("page-title").textContent=b.querySelector("span").textContent;if(page==="reports")await loadReports();if(page==="staff")await loadStaff();if(page==="records")await loadRecords()});
$("refresh-reports").onclick=loadReports;
