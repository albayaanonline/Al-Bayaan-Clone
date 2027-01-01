(() => {
"use strict";
let sb=null, supabasePromise=null, publicPresenceChannel=null;
const app=document.getElementById("app");
const mainNav=document.getElementById("links");
if(mainNav){
 const groups=[
  {label:"Home",so:"Hoyga",items:[
   ["index.html","Home","Hoyga"],
   ["index.html#about","About","Nagu saabsan"],
   ["index.html#services","Services","Adeegyadayada"],
   ["index.html#teachers","Teachers","Macallimiinta"],
   ["index.html#student-stories","Student stories","Falcelinta ardayda"],
   ["index.html#faq","FAQ","Su'aalaha"],
   ["index.html#contact","Contact","Nala soo xiriir"]
  ]},
  {label:"Learning",so:"Waxbarasho",items:[
   ["courses.html","Courses","Koorsooyinka"],
   ["packages.html","Packages","Xirmooyinka"],
   ["payments.html","Payments","Lacag-bixinta"],
   ["practice.html","Practice","Tababar"],
   ["dashboard.html","Student Dashboard","Dashboard-ka ardayga"]
  ]},
  {label:"Community",so:"Fursado",items:[
   ["affiliate.html","Affiliate Program","Barnaamijka gudbinta"],
   ["teachers.html","Teacher Registration","Macallin Iska Diiwaangeli"],
   ["shares.html","Shares & Investment","Saamiyada iyo Maalgashiga"]
  ]}
 ];
 const oldLinks=[...mainNav.querySelectorAll("a")];
 const dashboard=oldLinks.find(a=>a.id==="studentDashboardLink");
 mainNav.replaceChildren();
 for(const group of groups){
  const details=document.createElement("details");
  details.className="nav-group";
  const summary=document.createElement("summary");
  summary.dataset.navEn=group.label;summary.dataset.navSo=group.so;summary.textContent=group.label;
  details.appendChild(summary);
  const submenu=document.createElement("div");submenu.className="nav-submenu";
  for(const [href,en,so] of group.items){
   let a=oldLinks.find(link=>(link.getAttribute("href")||"")===href);
   if(!a){a=document.createElement("a");a.href=href;}
   a.dataset.abPrimaryNav=href;a.dataset.navEn=en;a.dataset.navSo=so;a.textContent=en;
   if(href==="dashboard.html"){a.id="studentDashboardLink";a.href="login.html";}
   submenu.appendChild(a);
  }
  details.appendChild(submenu);mainNav.appendChild(details);
 }
}
if(!document.querySelector('[aria-label="Contact Al-Bayaan admin on WhatsApp"]')){
 const whatsapp=document.createElement("a");
 whatsapp.href="https://wa.me/252656042512?text=Hello%20Al-Bayaan%20College%20admin%2C%20I%20need%20help%20with%20my%20account.";
 whatsapp.target="_blank";whatsapp.rel="noopener noreferrer";
 whatsapp.setAttribute("aria-label","Contact Al-Bayaan admin on WhatsApp");
 whatsapp.title="Contact Al-Bayaan admin on WhatsApp";
 whatsapp.className="ab-whatsapp-float";
 whatsapp.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M16 4.1A11.5 11.5 0 0 0 6.1 21.5L4.5 27.3l6-1.6A11.5 11.5 0 1 0 16 4.1Z"/><path fill="currentColor" d="M22.1 18.8c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-2.6-1.6 9.7 9.7 0 0 1-1.8-2.2c-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6s0-.4 0-.6-.7-1.7-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.1 1.4 3.3c.2.2 2.3 3.5 5.6 4.9.8.3 1.4.5 1.9.6.8.2 1.5.2 2 .1.6-.1 1.8-.7 2.1-1.4.3-.7.3-1.3.2-1.4s-.3-.3-.6-.5Z"/></svg>';
 document.body.appendChild(whatsapp);
}

/* Floating student help: AI helper + in-site administrator chat */
let supportConversationId=null,supportWidgetTimer=null,adminSupportTimer=null,adminSupportConversationId=null;
function installSupportWidget(){
 if(document.getElementById("abSupportLauncher"))return;
 const launchers=document.createElement("div");launchers.className="ab-support-launchers";launchers.id="abSupportLauncher";
 launchers.innerHTML='<button type="button" class="ab-ai-float" id="abAiOpen" aria-label="Open Al-Bayaan AI learning helper" title="Al-Bayaan AI learning helper"><span class="ab-ai-spark" aria-hidden="true">✦</span><span class="ab-ai-mark">AI</span><span class="ab-ai-pulse" aria-hidden="true"></span></button>';
 document.body.appendChild(launchers);
 const panel=document.createElement("section");panel.className="ab-support-panel";panel.id="abSupportPanel";panel.hidden=true;panel.setAttribute("aria-label","Al-Bayaan student help");panel.innerHTML='<header class="ab-support-head"><div class="ab-support-avatar">AB</div><div class="ab-support-head-copy"><strong>Al-Bayaan Help</strong><span><i></i> Learning support</span></div><button type="button" class="ab-support-close" id="abSupportClose" aria-label="Close help panel">×</button></header><div class="ab-support-tabs" role="tablist"><button type="button" class="is-active" data-support-mode="ai" role="tab">✦ AI helper</button><button type="button" data-support-mode="admin" role="tab">Chat with admin</button></div><div class="ab-support-body" id="abSupportBody"><div class="ab-support-welcome"><div class="ab-support-orb">✦</div><h3>How can I help you today?</h3><p>Ask a learning question, get a quick explanation, or contact the Al-Bayaan team.</p><div class="ab-support-suggestions"><button type="button" data-support-prompt="Explain English grammar to me with simple examples.">English grammar</button><button type="button" data-support-prompt="How do I register and get approved as an Al-Bayaan student?">Account & registration</button><button type="button" data-support-prompt="How do I pay for a course and get access?">Payments & course access</button></div></div></div><form class="ab-support-compose" id="abSupportCompose"><label class="sr-only" for="abSupportInput">Write your question</label><textarea id="abSupportInput" rows="1" maxlength="3000" placeholder="Ask a question…" required></textarea><button type="submit" aria-label="Send message" title="Send message">↑</button></form><p class="ab-support-footnote" id="abSupportFootnote">AI answers may be wrong. Never share passwords or payment PINs.</p>';
 document.body.appendChild(panel);
 const openBtn=$("#abAiOpen"),closeBtn=$("#abSupportClose"),body=$("#abSupportBody"),form=$("#abSupportCompose"),input=$("#abSupportInput");
 let mode="ai",history=[];
 const renderAssistantText=(container,rawText)=>{
  const text=String(rawText||"").replace(/\r/g,"").trim();
  if(!text){container.textContent="";return}
  const addInline=(parent,line)=>{
    const tokenPattern=/\*\*(.+?)\*\*|__(.+?)__|\*(?!\s)(.+?)(?<!\s)\*|_(?!\s)(.+?)(?<!\s)_|`([^\`]+)`/g;
    let last=0,match;
    while((match=tokenPattern.exec(line))){
      if(match.index>last)parent.appendChild(document.createTextNode(line.slice(last,match.index)));
      let el;
      if(match[1]!==undefined||match[2]!==undefined){el=document.createElement("strong");el.textContent=match[1]??match[2]}
      else if(match[3]!==undefined||match[4]!==undefined){el=document.createElement("em");el.textContent=match[3]??match[4]}
      else{el=document.createElement("code");el.textContent=match[5]}
      parent.appendChild(el);last=tokenPattern.lastIndex;
    }
    if(last<line.length)parent.appendChild(document.createTextNode(line.slice(last)));
  };
  const lines=text.split("\n");let paragraph=[],list=null,listType="";
  const flushParagraph=()=>{if(!paragraph.length)return;const p=document.createElement("p");addInline(p,paragraph.join(" "));container.appendChild(p);paragraph=[]};
  const flushList=()=>{if(!list)return;container.appendChild(list);list=null;listType=""};
  for(const rawLine of lines){
    const line=rawLine.trim();
    if(!line){flushParagraph();flushList();continue}
    const heading=line.match(/^#{1,3}\s+(.+)$/);
    if(heading){flushParagraph();flushList();const h=document.createElement(heading[0].startsWith("###")?"h4":heading[0].startsWith("##")?"h3":"h3");addInline(h,heading[1]);container.appendChild(h);continue}
    const bullet=line.match(/^(?:[-*•])\s+(.+)$/);
    const numbered=line.match(/^\d+[.)]\s+(.+)$/);
    if(bullet||numbered){
      flushParagraph();const nextType=bullet?"ul":"ol";
      if(!list||listType!==nextType){flushList();list=document.createElement(nextType);listType=nextType}
      const li=document.createElement("li");addInline(li,(bullet||numbered)[1]);list.appendChild(li);continue;
    }
    flushList();paragraph.push(line);
  }
  flushParagraph();flushList();
};
const addBubble=(who,text)=>{const box=document.createElement("div");box.className="ab-chat-bubble "+(who==="user"?"from-user":who==="admin"?"from-admin":"from-assistant");const label=document.createElement("small");label.textContent=who==="user"?"You":who==="admin"?"Al-Bayaan admin":"AI helper";let content;if(who==="assistant"){content=document.createElement("div");content.className="ab-chat-content";renderAssistantText(content,text)}else{content=document.createElement("p");content.textContent=text}box.append(label,content);body.appendChild(box);body.scrollTop=body.scrollHeight;return box};
 const showWelcome=()=>{body.innerHTML='<div class="ab-support-welcome"><div class="ab-support-orb">✦</div><h3>How can I help you today?</h3><p>Ask a learning question, get a quick explanation, or contact the Al-Bayaan team.</p><div class="ab-support-suggestions"><button type="button" data-support-prompt="Explain English grammar to me with simple examples.">English grammar</button><button type="button" data-support-prompt="How do I register and get approved as an Al-Bayaan student?">Account & registration</button><button type="button" data-support-prompt="How do I pay for a course and get access?">Payments & course access</button></div></div>'};
 const faqAnswer=q=>{const s=q.toLowerCase();if(/grammar|tense|verb|noun|english|vocabulary|pronunciation|sentence|speaking|translate/.test(s))return "I can help you practise English. For example, the present simple describes routines: “I study English every day.” For one specific grammar question, sign in and use the AI service when it is configured, or send your question to the admin for a personal reply.";if(/register|sign up|account|approve|login|password/.test(s))return "To join Al-Bayaan, use Register to create your account, verify your email if requested, then wait for the administrator to approve your account. Never share your password or one-time verification code. For a problem with your account, choose “Chat with admin”.";if(/pay|payment|course access|enroll|enrol|sifalo|receipt/.test(s))return "Open Payments, choose your course or package, follow the listed payment instructions, and submit the payment reference/proof if requested. Course access is granted only after the payment is checked and approved. For a missing payment or access issue, chat directly with the admin.";if(/teacher|teach|invest|share|affiliate/.test(s))return "Use the Teach with us page to submit a teacher application, Shares / Invest to register investment interest, or Affiliate to apply to promote Al-Bayaan. Submitting a form does not mean automatic approval.";return "I can help with English learning and basic Al-Bayaan website guidance. The full generative AI service needs a securely configured Groq API key. Its free plan has request limits, so the assistant may pause when the quota is reached; the basic help suggestions work without an AI key. For account, payment, course-access or personal matters, choose “Chat with admin” to message the team inside this website."};
 const setMode=next=>{mode=next;panel.querySelectorAll("[data-support-mode]").forEach(b=>{b.classList.toggle("is-active",b.dataset.supportMode===mode);b.setAttribute("aria-selected",String(b.dataset.supportMode===mode))});input.placeholder=mode==="ai"?"Ask a learning question…":"Write a message to the admin…";$("#abSupportFootnote").textContent=mode==="ai"?"AI answers may be wrong. Never share passwords or payment PINs.":"Your message stays in this website. Do not send passwords, PINs or card details.";if(mode==="ai"){if(supportWidgetTimer){clearInterval(supportWidgetTimer);supportWidgetTimer=null}showWelcome()}else{openStudentAdminChat().catch(err=>{body.innerHTML="";addBubble("assistant",err.message||"Please sign in with an approved student account to chat with the admin.")})}};
 const openPanel=()=>{panel.hidden=false;openBtn.classList.add("is-open");if(mode==="admin")openStudentAdminChat().catch(err=>{body.innerHTML="";addBubble("assistant",err.message||"Please sign in to chat with the admin.")});input.focus()};
 const closePanel=()=>{panel.hidden=true;openBtn.classList.remove("is-open");if(supportWidgetTimer){clearInterval(supportWidgetTimer);supportWidgetTimer=null}};
 openBtn.onclick=()=>panel.hidden?openPanel():closePanel();closeBtn.onclick=closePanel;
 panel.querySelectorAll("[data-support-mode]").forEach(b=>b.onclick=()=>setMode(b.dataset.supportMode));
 body.addEventListener("click",e=>{const b=e.target.closest("[data-support-prompt]");if(b){setMode("ai");input.value=b.dataset.supportPrompt;input.focus()}});
 async function openStudentAdminChat(){
  if(!session){await ensureSupabase();await identify()}
  if(!session||profile?.role!=="student"||profile?.account_status!=="approved"){body.innerHTML="";addBubble("assistant","To chat privately with the Al-Bayaan admin, please sign in with an approved student account first.");const link=document.createElement("a");link.className="ab-support-login-link";link.href="login.html";link.textContent="Sign in to continue";body.appendChild(link);return}
  await ensureSupabase();
  const {data:existing,error}=await sb.from("support_conversations").select("id,status").eq("student_id",session.user.id).eq("status","open").order("updated_at",{ascending:false}).limit(1).maybeSingle();
  if(error)throw error;
  if(existing)supportConversationId=existing.id;else{const {data:created,error:createError}=await sb.from("support_conversations").insert({student_id:session.user.id,subject:"Student support"}).select("id").single();if(createError)throw createError;supportConversationId=created.id}
  await refreshStudentAdminChat();
  if(supportWidgetTimer)clearInterval(supportWidgetTimer);
  supportWidgetTimer=setInterval(()=>{if(!panel.hidden&&mode==="admin")refreshStudentAdminChat().catch(()=>{})},5000);
 }
 async function refreshStudentAdminChat(){
  if(!supportConversationId||!session)return;
  const {data,error}=await sb.from("support_messages").select("id,sender_id,sender_role,content,created_at").eq("conversation_id",supportConversationId).order("created_at",{ascending:true}).limit(150);
  if(error)throw error;
  body.innerHTML="";
  if(!data?.length){const empty=document.createElement("div");empty.className="ab-support-welcome";empty.innerHTML="<div class=\"ab-support-orb\">✦</div><h3>Message the Al-Bayaan team</h3><p>Send your question below. The team will reply here without taking you away from the website.</p>";body.appendChild(empty)}
  (data||[]).forEach(m=>addBubble(m.sender_role==="admin"?"admin":m.sender_role==="student"?"user":"assistant",m.content));
 }
 form.onsubmit=async e=>{e.preventDefault();const question=input.value.trim();if(!question)return;const send=form.querySelector("button[type=submit]");send.disabled=true;input.disabled=true;
  try{
   if(mode==="admin"){
    if(!session){await ensureSupabase();await identify()}
    if(!session||profile?.role!=="student"||profile?.account_status!=="approved")throw new Error("Please sign in with an approved student account to message the admin.");
    if(!supportConversationId)await openStudentAdminChat();
    if(!supportConversationId)throw new Error("Could not open your support conversation.");
    const {error}=await sb.from("support_messages").insert({conversation_id:supportConversationId,sender_id:session.user.id,sender_role:"student",content:question});if(error)throw error;
    await sb.from("support_conversations").update({updated_at:new Date().toISOString(),last_message_at:new Date().toISOString()}).eq("id",supportConversationId);
    input.value="";await refreshStudentAdminChat();
   }else{
    if(!body.querySelector(".ab-chat-bubble"))body.innerHTML="";
    addBubble("user",question);input.value="";
    const lower=question.toLowerCase();
    if(!session){addBubble("assistant",faqAnswer(question));return}
    const wait=addBubble("assistant","Thinking…");
    try{const {data,error}=await sb.functions.invoke("albayaan-ai-assistant",{body:{question,history:history.slice(-6)}});wait.remove();if(error)throw new Error(await edgeFunctionErrorMessage(error,"AI service is unavailable"));if(!data?.answer)throw new Error(data?.error||"AI service is not configured");addBubble("assistant",data.answer);history.push({role:"user",text:question},{role:"assistant",text:data.answer})}
    catch(err){addBubble("assistant",faqAnswer(question)+"\n\n"+(err.message||"AI service is not configured yet."));}
   }
  }catch(err){addBubble("assistant",err.message||"Could not send your message. Please try again.")}
  finally{send.disabled=false;input.disabled=false;input.focus()}
 };
}
const catalog=window.ALBAYAAN_CATALOG||{};
let session=null, profile=null, studentCourseIds=new Set(), studentEntitlementsLoaded=true, courses=Array.isArray(catalog.courses)?catalog.courses:[], packages=Array.isArray(catalog.packages)?catalog.packages:[], methods=[], currentCourse=null, currentTab="overview", currentStudentPage=1, currentAccountRequestPage=1, currentStudentSearch="", currentAccountRequestSearch="", activeCourseId=null, courseEditorRequest=0, studentAnnouncementsCache=[], studentAnnouncementReadIds=new Set(), realtimeChannel=null, realtimeIdentity=null, realtimeRefreshTimer=null, realtimePollTimer=null, lastResumeSync=0, syncResumeHandlersInstalled=false, lang=(localStorage.getItem("albayaan-language")||"en");
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>"$"+Number(n||0).toFixed(2), date=s=>s?new Date(s).toLocaleDateString():"—";
let activeStudentPanel=null,studentPanelRequest=0,studentNotificationDismissHandlersBound=false;
installSupportWidget();
const params=()=>{let x=location.hash.slice(1).split("/"),file=location.pathname.split("/").pop().replace(/\.html?$/i,"").toLowerCase(),routes={"":"home","index":"home","courses":"courses","course-details":"course","packages":"packages","package-details":"package","checkout":"checkout","payments":"payments","login":"login","register":"register","dashboard":"dashboard","learning":"learn","practice":"practice","admin":"admin","reset-password":"reset","bootstrap":"bootstrap","affiliate":"affiliate","teachers":"teachers","shares":"shares"};const sectionAnchors=["about","services","teachers","student-stories","faq","contact","courses"];return {page:sectionAnchors.includes(x[0])?"home":x[0]||routes[file]||"home",slug:x.slice(1).join("/")}};
const msg=(text,type="notice")=>'<div class="notice '+type+'">'+esc(text)+'</div>';
function shell(title,subtitle,body){
 const pageTitle=String(title||"");
 return '<section class="page design-page"><div class="shell"><div class="page-hero-card"><div class="page-hero-copy"><span class="page-hero-kicker">AL-BAYAAN COLLEGE · LEARN WITH PURPOSE</span><div class="crumb"><a href="index.html">Home</a><span>/</span>'+esc(pageTitle)+'</div><h1 class="page-title">'+esc(pageTitle)+'</h1>'+(subtitle?'<p class="sub page-hero-description">'+subtitle+'</p>':'')+'</div><div class="page-hero-mark" aria-hidden="true"><span>AB</span><i></i><b></b></div></div><div class="page-content">'+body+'</div></div></section>'
}
function courseCard(c){
 const enrolled=!!session&&profile?.role==="student"&&studentCourseIds.has(c.id);
 const checking=!!session&&profile?.role==="student"&&!studentEntitlementsLoaded;
 return '<article class="course design-course-card"><a class="design-course-image-wrap" href="course-details.html#course/'+encodeURIComponent(c.slug)+'"><img class="course-image design-course-image" src="'+esc(c.image||"")+'" alt="'+esc(c.image_alt||c.title)+'" loading="lazy" decoding="async"><span class="design-course-arrow" aria-hidden="true">↗</span></a><div class="design-course-body"><div class="design-course-topline"><span class="course-kicker">'+esc(c.subject||"AL-BAYAAN COURSE")+'</span><span class="level">'+esc(c.level||"Course")+'</span></div><h3>'+esc(c.title)+'</h3>'+(enrolled?'<span class="pill active">Already enrolled</span>':checking?'<span class="pill">Checking access</span>':"")+'<p>'+esc(c.description||"Explore this course at Al-Bayaan College.")+'</p><div class="design-course-facts"><span><b>'+Number(c.lesson_count||0)+'</b> lessons</span><span><b>'+Number(c.duration_value||0)+'</b> '+esc(c.duration_unit||"weeks")+'</span></div><div class="design-course-bottom"><span class="price">'+money(c.price)+'</span><a class="btn small" href="course-details.html#course/'+encodeURIComponent(c.slug)+'">Explore course</a></div></div></article>'
}
async function ensureSupabase(){
 if(sb)return sb;
 const {SUPABASE_URL,SUPABASE_KEY}=window.ALBAYAAN_CONFIG||{};
 if(!SUPABASE_URL||!SUPABASE_KEY)throw new Error("The learning services are not configured.");
 if(!window.supabase?.createClient){
  if(!supabasePromise)supabasePromise=new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";script.async=true;script.onload=resolve;script.onerror=()=>reject(new Error("Unable to load the secure learning service. Please check your connection and try again."));document.head.appendChild(script)});
  try{await supabasePromise}catch(error){supabasePromise=null;throw error}
 }
 if(!window.supabase?.createClient)throw new Error("The learning service could not be initialized.");
 sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
 sb.auth.onAuthStateChange((event)=>{if(event==="SIGNED_IN")return;Promise.resolve().then(async()=>{try{await identify();if(event==="PASSWORD_RECOVERY"&&params().page!=="reset")go("reset")}catch(error){console.error("Authentication state update failed",error)}})});
 return sb;
}
async function edgeFunctionErrorMessage(error,fallback){
 const response=error?.context;
 if(response&&typeof response.clone==="function"){
  try{const body=await response.clone().json();if(body?.error)return String(body.error);if(body?.message)return String(body.message)}catch{}
  try{const body=await response.clone().text();if(body)return body.slice(0,240)}catch{}
 }
 return error?.message||fallback;
}
async function loadPaymentMethods(){await ensureSupabase();const {data,error}=await sb.from("payment_methods").select("*").eq("is_enabled",true).order("display_order");if(error)throw error;methods=data||[];return methods}
function paymentNumberCards(){return '<div class="payment-number-grid">'+methods.map((m,i)=>'<article class="payment-number-card"><div class="payment-number-top"><span class="payment-number-index">0'+(i+1)+'</span><span class="payment-provider">'+esc(m.display_name)+'</span></div><p class="payment-number-note">Official Al-Bayaan payment account</p><strong class="payment-number-value">'+esc(m.account_reference)+'</strong><button type="button" class="payment-copy-btn" data-copy-number="'+esc(m.account_reference)+'">Copy number</button></article>').join("")+'</div>'}
async function paymentsPage(){
 try{await loadPaymentMethods();await refreshPublicCourses();await refreshPublicPackages()}catch(error){return shell("Payment service unavailable","",msg(error.message||"Payment information could not be loaded. Please retry.","error"))}
 const courseChoices=courses.filter(c=>c.is_published!==false).map((c,i)=>'<article class="pay-course-card"><div class="pay-course-number">0'+(i+1)+'</div><div class="pay-course-copy"><span class="eyebrow">'+esc(c.subject||"AL-BAYAAN COURSE")+' · '+esc(c.level||"")+'</span><h3>'+esc(c.title)+'</h3><p>'+esc(c.description||"Learn at your own pace with Al-Bayaan College.")+'</p><div class="pay-course-bottom"><strong class="price">'+money(c.price)+'</strong><a class="btn" href="checkout.html#checkout/course/'+encodeURIComponent(c.id)+'">Continue to payment <span aria-hidden="true">↗</span></a></div></div></article>').join("");
 const packageChoices=packages.map((p,i)=>'<article class="pay-package-card"><span class="eyebrow">LEARNING PACKAGE · 0'+(i+1)+'</span><h3>'+esc(p.name)+'</h3><strong class="price">'+money(p.price)+'</strong><p>'+esc(p.description||"A curated learning package.")+'</p><a class="text-link" href="package-details.html#package/'+encodeURIComponent(p.slug||p.name.toLowerCase())+'">Explore package <span aria-hidden="true">↗</span></a></article>').join("");
 return shell("Payments & enrolment","A simple, secure way to invest in your learning.",'<section class="pay-hero"><div class="pay-hero-copy"><span class="pay-kicker"><span class="pay-kicker-dot"></span> AL-BAYAAN COLLEGE · SECURE CHECKOUT</span><h2>One step closer to <em>your goals.</em></h2><p>Choose your course, review the exact amount, then complete your payment through the available payment options.</p><div class="pay-trust-row"><span><b>01</b> Choose a course</span><span><b>02</b> Pay securely</span><span><b>03</b> Start learning</span></div></div><div class="pay-hero-art" aria-hidden="true"><div class="pay-orbit pay-orbit-one"></div><div class="pay-orbit pay-orbit-two"></div><div class="pay-art-card"><div class="pay-art-top"><span class="pay-art-mark">AB</span><span>AL-BAYAAN</span><span class="pay-art-lock">✓</span></div><div class="pay-art-line"></div><span class="pay-art-label">LEARNING ACCESS</span><strong>Knowledge is an investment.</strong><div class="pay-art-bottom"><span>SECURE PAYMENT</span><span>✦</span></div></div><div class="pay-float-badge">✓ Secure<br><small>payment flow</small></div></div></section><section class="pay-section"><div class="pay-section-heading"><div><span class="eyebrow">SELECT YOUR PROGRAMME</span><h2>What would you like to learn?</h2><p>Prices are shown before you continue. No payment is taken from this page.</p></div><span class="pay-section-count">'+courses.filter(c=>c.is_published!==false).length+' courses</span></div><div class="pay-course-list">'+(courseChoices||'<div class="empty">No published courses are available right now.</div>')+'</div></section>'+(packages.length?'<section class="pay-section pay-package-section"><div class="pay-section-heading"><div><span class="eyebrow">CURATED LEARNING</span><h2>Learning packages</h2><p>Explore a package and review its included courses before paying.</p></div></div><div class="pay-package-grid">'+packageChoices+'</div></section>':'')+'<section class="pay-security-strip"><div class="pay-security-icon">✓</div><div><strong>Clear pricing. Safer checkout.</strong><p>Payment confirmation is checked before course access is granted. Never share your password or one-time PIN with anyone.</p></div><a href="https://developer.sifalopay.com/docs/hosted-checkout" target="_blank" rel="noopener noreferrer">Payment security <span aria-hidden="true">↗</span></a></section>');
}
async function copyPaymentNumber(button){const value=button.dataset.copyNumber||"";try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(value);else{const input=document.createElement("textarea");input.value=value;input.style.position="fixed";input.style.opacity="0";document.body.appendChild(input);input.select();const copied=document.execCommand("copy");input.remove();if(!copied)throw new Error("Copy unavailable")}const old=button.textContent;button.textContent="Copied ✓";button.classList.add("is-copied");setTimeout(()=>{button.textContent=old;button.classList.remove("is-copied")},1600)}catch(error){button.textContent="Select number";alert("Copy is unavailable. Please select and copy this number: "+value)}}
async function identify(){
 await ensureSupabase();
 const {data,error}=await sb.auth.getSession();
 if(error)throw error;
 session=data.session;profile=null;
 if(session){
  // getSession reads the locally cached session. Verify it with Auth before
  // treating it as a live identity, so revoked sessions cannot leave the UI
  // appearing signed in while protected Edge Functions reject every action.
  const {data:verified,error:verifyError}=await sb.auth.getUser();
  if(verifyError){
   const invalidSession=[401,403].includes(Number(verifyError.status))||/session_not_found|session not found|invalid.*token|jwt expired/i.test(String(verifyError.code||"")+" "+String(verifyError.message||""));
   if(!invalidSession)throw verifyError;
   await sb.auth.signOut({scope:"local"});
   session=null;profile=null;
  }else if(!verified?.user||verified.user.id!==session.user.id){
   await sb.auth.signOut({scope:"local"});
   session=null;profile=null;
  }else{
   session={...session,user:verified.user};
  }
 }
 if(session){
  const {data:p,error:profileError}=await sb.from("profiles").select("*").eq("id",session.user.id).maybeSingle();
  if(profileError)throw profileError;
  profile=p;
  const authName=String(session.user.user_metadata?.full_name||session.user.user_metadata?.name||session.user.user_metadata?.user_name||"").trim();
  if(profile && !String(profile.full_name||"").trim() && authName){
   try{const {data:updatedProfile,error:updateProfileError}=await sb.from("profiles").update({full_name:authName,updated_at:new Date().toISOString()}).eq("id",session.user.id).select("*").maybeSingle();if(!updateProfileError&&updatedProfile)profile=updatedProfile;}catch(nameSyncError){console.warn("Could not sync student display name",nameSyncError)}
  }
  if(!profile||(profile.role!=="affiliate"&&profile.account_status!=="approved")){await sb.auth.signOut({scope:"local"});session=null;profile=null;}
 }
 const account=$("#accountLink"),studentLinks=[$("#studentDashboardLink"),$("#studentDashboardFooterLink")].filter(Boolean),logout=$("#logoutBtn");
 const isAdmin=profile?.role==="admin";
 if(account){const label=account.querySelector(".nav-action-label");if(label)label.textContent=session?"My Account":"Sign in";account.classList.toggle("is-authenticated",!!session);account.setAttribute("aria-label",session?"My Account":"Sign in");account.title=session?"My Account":"Sign in";account.href=session?(isAdmin?"admin.html#admin/overview":profile?.role==="affiliate"?"affiliate.html":"dashboard.html"):"login.html";}
 studentLinks.forEach(studentLink=>{studentLink.textContent="Student Dashboard";studentLink.href=session?(isAdmin?"admin.html#admin/students":profile?.role==="affiliate"?"affiliate.html":"dashboard.html"):"login.html";});
 const paymentsNav=document.querySelector('#links a[href="payments.html"]'),practiceNav=document.querySelector('#links a[href="practice.html"]'),dashboardNav=document.querySelector("#studentDashboardLink");
 if(paymentsNav)paymentsNav.hidden=!session;
 if(practiceNav)practiceNav.hidden=!session;
 if(dashboardNav)dashboardNav.hidden=!session;
 if(logout)logout.classList.toggle("hidden",!session);
 setupRealtimeSync();
}

function stopRealtimeSync(){if(realtimeRefreshTimer){clearTimeout(realtimeRefreshTimer);realtimeRefreshTimer=null}if(realtimePollTimer){clearInterval(realtimePollTimer);realtimePollTimer=null}if(realtimeChannel&&sb)sb.removeChannel(realtimeChannel).catch(error=>console.warn("Realtime channel cleanup failed",error));realtimeChannel=null;realtimeIdentity=null}
function queueRealtimeRefresh(){if(realtimeRefreshTimer)clearTimeout(realtimeRefreshTimer);realtimeRefreshTimer=setTimeout(()=>{realtimeRefreshTimer=null;refreshRealtimeView().catch(error=>console.warn("Realtime refresh failed",error))},350)}
async function refreshRealtimeView(){if(document.hidden)return;const {page}=params();if(page==="learn")return;/* Keep active lesson iframes mounted; background sync must not interrupt video playback. */if(page==="admin"&&profile?.role==="admin")return;if(["dashboard","learn","courses","course","packages","package","home","payments"].includes(page)){if(page!=="payments")await refreshPublicCourses();if(["packages","package","home"].includes(page))await refreshPublicPackages();if(page==="home"){applyLanguage();await loadPublicSiteContent()}else await render()}}
function setupRealtimeSync(){if(!sb)return;const identity=session?.user?.id||"public",role=profile?.role==="admin"?"admin":session?"student":"anon",key=role+":"+identity;if(realtimeChannel&&realtimeIdentity===key)return;stopRealtimeSync();realtimeIdentity=key;const channel=sb.channel("albayaan-sync-"+role+"-"+identity);const watch=(table,filter=null)=>{for(const event of ["INSERT","UPDATE"]){const config={event,schema:"public",table};if(filter)config.filter=filter;channel.on("postgres_changes",config,queueRealtimeRefresh)}};if(role==="admin"){["profiles","payment_requests","course_entitlements","courses","course_sections","lessons","course_materials","announcements","packages","package_courses","payment_methods","site_content"].forEach(table=>watch(table))}else if(role==="student"){watch("profiles","id=eq."+identity);watch("course_entitlements","student_id=eq."+identity);watch("student_id=eq."+identity);["courses","course_sections","lessons","course_materials","announcements","packages","package_courses","payment_methods","site_content"].forEach(table=>watch(table))}else{["courses","packages","package_courses","payment_methods","site_content"].forEach(table=>watch(table))}realtimeChannel=channel;channel.subscribe((status,error)=>{if(status==="CHANNEL_ERROR"||status==="TIMED_OUT")console.warn("Al-Bayaan live updates unavailable; periodic catalogue refresh remains active.",error||status)});if(!realtimePollTimer)realtimePollTimer=setInterval(()=>{if(!document.hidden&&["dashboard","learn","courses","course","packages","package","home"].includes(params().page))refreshRealtimeView().catch(error=>console.warn("Periodic live refresh failed",error))},15000);if(!syncResumeHandlersInstalled){syncResumeHandlersInstalled=true;const resume=()=>{if(document.hidden||Date.now()-lastResumeSync<4000)return;lastResumeSync=Date.now();if(["dashboard","learn","courses","course","packages","package","home"].includes(params().page))refreshRealtimeView().catch(error=>console.warn("Resume refresh failed",error))};document.addEventListener("visibilitychange",()=>{if(!document.hidden)resume()});window.addEventListener("focus",resume)}}

function applyLanguage(){const so=lang==="so";const languageLabel=$("#language")?.querySelector(".language-label");if(languageLabel)languageLabel.textContent=so?"EN":"SO";$("#language")?.setAttribute("aria-label",so?"Switch language to English":"Switch language to Somali");const links=$("#links");if(links){links.querySelectorAll("[data-nav-en][data-nav-so]").forEach(a=>{const label=so?a.dataset.navSo:a.dataset.navEn;if(label)a.textContent=label})}const account=$("#accountLink");if(account){const label=account.querySelector(".nav-action-label");if(label)label.textContent=session?(so?"Akoonkayga":"My Account"):(so?"Soo gal":"Sign in");account.classList.toggle("is-authenticated",!!session);account.setAttribute("aria-label",session?(so?"Akoonkayga":"My Account"):(so?"Soo gal":"Sign in"));account.title=session?(so?"Akoonkayga":"My Account"):(so?"Soo gal":"Sign in")}const logout=$("#logoutBtn");if(logout)logout.textContent=so?"Ka bax":"Sign out"
document.querySelectorAll("[data-i18n-en][data-i18n-so]").forEach(el=>{el.textContent=so?el.dataset.i18nSo:el.dataset.i18nEn});if(!so)return;const dict={"Explore courses":"Baadh koorsooyinka","Create student account":"Samee akoon arday","View all courses":"Eeg dhammaan koorsooyinka","Start learning":"Bilow waxbarashada","Explore our courses":"Baadh koorsooyinkayaga","How learning works":"Sida waxbarashadu u shaqayso","Browse courses":"Eeg koorsooyinka","Knowledge that opens doors.":"Aqoontu waxay furtaa albaabada.","Choose a course":"Dooro koorso","Submit payment":"Gudbi lacag-bixinta","Get permanent access":"Hel gelitaan joogto ah","Course details":"Faahfaahinta koorsada","Enrolment":"Isdiiwaangelin","One-time payment":"Hal mar bixi","Student sign in":"Gelitaanka ardayga","Create your account":"Samee akoonkaaga","Student dashboard":"Dashboard-ka ardayga","Payment history":"Taariikhda lacag-bixinta","My courses":"Koorsooyinkayga","Payment submission":"Gudbinta lacag-bixinta","Payment method":"Habka lacag-bixinta","Transaction reference":"Tixraaca macaamilka","Payment screenshot":"Sawirka caddeynta lacag-bixinta","Submit payment request":"Gudbi codsiga lacag-bixinta","Admin dashboard":"Dashboard-ka maamulka","First administrator setup":"Dejinta maamulaha koowaad","Activate first administrator":"Hawl geli maamulaha koowaad","Overview":"Guudmar","Payments":"Lacag-bixinnada","Content":"Macluumaadka casharrada","Students":"Ardayda","Settings":"Dejinta","Save new password":"Kaydi furaha sirta cusub","Change my password":"Beddel furahayga sirta","Sign in":"Soo gal","Home":"Hoyga","Courses":"Koorsooyinka","Packages":"Xirmooyinka","Register":"Isdiiwaangeli","Forgot password?":"Ma illowday furaha sirta?","Back to courses":"Ku noqo koorsooyinka","Back to dashboard":"Ku noqo dashboard-ka","Certificate available":"Shahaado ayaa la heli karaa","No courses yet. Choose a course and submit a payment request to get started.":"Weli koorso ma lihid. Dooro koorso oo gudbi codsiga lacag-bixinta si aad u bilowdo.","No payment requests have been submitted.":"Weli codsi lacag-bixin lama gudbin.","Your password has been updated.":"Furahaaga sirta waa la cusboonaysiiyay.", "AL-BAYAAN COLLEGE · ONLINE LEARNING":"AL-BAYAAN COLLEGE · WAXBARASHO INTERNET AH","Build your skills with structured courses from Al-Bayaan College. Learn at your own pace and access your purchased learning materials from one place.":"Ku tallaabo aqoon cusub, kobci xirfadahaaga, kuna baro koorsooyin tayo leh oo ay diyaarisay Al-Bayaan College. Wax ku baro waqtigaaga, agabka koorsooyinka aad iibsatayna hal meel kaga wada hel.","Choose a course and view its full details and enrolment instructions.":"Dooro koorso si aad u aragto faahfaahinteeda iyo tilmaamaha isdiiwaangelinta.","Browse the programmes currently offered by Al-Bayaan College.":"Eeg barnaamijyada waxbarasho ee hadda ay bixiso Al-Bayaan College.","View the available learning packages and contact the college to confirm current inclusions.":"Dooro xirmo si aad u aragto koorsooyinka ku jira ee la xaqiijiyay.","View details":"Eeg faahfaahinta","Enroll in this course":"Isku qor koorsadan","View package":"Eeg xirmada","Continue to payment":"U gudub lacag-bixinta","About this course":"Ku saabsan koorsadan","This programme is offered by Al-Bayaan College. Course materials are available to enrolled students after their payment is approved.":"Barnaamijkan waxaa bixisa Al-Bayaan College. Agabka koorsada waxaa heli kara ardayda la diiwaangeliyay marka lacag-bixintooda la ansixiyo.","Pay once and keep access permanently after approval.":"Hal mar bixi, kadibna hel gelitaan joogto ah marka la ansixiyo.","Complete the payment details. Access is granted after manual verification.":"Buuxi faahfaahinta lacag-bixinta. Gelitaanka waxaa la siinayaa marka gacanta lagu xaqiijiyo.","Send the amount using one of the payment methods. Upload the payment screenshot and enter your transaction reference.":"Ku dir lacagta mid ka mid ah hababka lacag-bixinta. Soo geli sawirka caddeynta lacag-bixinta oo geli tixraaca macaamilka.","Your course is not active until an administrator verifies your transaction.":"Koorsadaadu ma shaqaynayso ilaa maamule xaqiijiyo macaamilkaaga.","Student sign in":"Gelitaanka ardayga","Sign in to continue to your student dashboard.":"Soo gal si aad u gasho dashboard-ka ardayga.","Register using a username and password. Your account must be approved first.":"Isku diiwaangeli magac isticmaale iyo furaha sirta. Akoonkaaga waa in marka hore la ansixiyaa.","Full name":"Magaca oo buuxa","Email address":"Magaca isticmaalaha","Password":"Furaha sirta","Confirm password":"Xaqiiji furaha sirta","Forgot password?":"Ma illowday furaha sirta?","Already registered? Sign in":"Hore ma u diiwaangashan tahay? Soo gal","Create an account":"Samee akoon","Contact the college administrator to request a password reset.":"La xiriir maamulka kulliyadda si aad u codsato dib-u-dejinta furaha sirta.","Reset password":"Dib u deji furaha sirta","Send reset email":"La xiriir maamulka","Welcome back,":"Soo dhawoow,","Courses with access":"Koorsooyinka aad geli karto","Pending payments":"Lacag-bixinnada sugaya","Approved payments":"Lacag-bixinnada la ansixiyay","Payment requests":"Codsiyada lacag-bixinta","Approved course purchases remain available permanently unless the college revokes access.":"Koorsooyinka la ansixiyay waxay ahaanayaan kuwo si joogto ah loo heli karo ilaa kulliyaddu ka noqoto gelitaanka.","Permanent access":"Gelitaan joogto ah","Open learning page":"Fur bogga waxbarashada","Course / package":"Koorso / xirmo","Amount":"Lacagta","Method":"Habka","Reference":"Tixraac","Status":"Xaalad","Date":"Taariikh","Account settings":"Dejinta akoonka","New password":"Furaha sirta cusub","Learning page":"Bogga waxbarashada","Your learning materials are protected by course access.":"Agabka waxbarashada waxaa ilaaliya oggolaanshaha koorsada.","No matching courses.":"Lama helin koorsooyin ku habboon.","No course access records.":"Ma jiraan diiwaanno gelitaan koorso.","Only administrators can manage students and course material.":"Maamulayaasha oo keliya ayaa maamuli kara ardayda iyo agabka koorsooyinka.","Manage access":"Maamul gelitaanka","Grant course":"Sii koorso","View":"Eeg","Approve":"Ansixi","Reject":"Diid","Edit":"Wax ka beddel","Save course":"Kaydi koorsada","Add level":"Ku dar qayb","Create lesson":"Samee cashar","Upload PDF":"Soo geli PDF","Save package":"Kaydi xirmada","Save payment methods":"Kaydi hababka lacag-bixinta","Change my password":"Beddel furahayga sirta","Update password":"Cusboonaysii furaha sirta","Pending":"Sugaya","Approved":"La ansixiyay","Rejected":"La diiday","Active":"Firfircoon","Suspended":"La hakiyay","Restore":"Soo celi","View details":"Eeg faahfaahinta","Search courses or subjects":"Raadi koorso ama maaddo","All levels":"Dhammaan heerarka","Beginner":"Bilow","Intermediate":"Dhexdhexaad","Advanced":"Sare","School":"Dugsi","Secondary":"Dugsi sare","University":"Jaamacad","Search":"Raadi","START LEARNING":"BILOW WAXBARASHADA","Explore our courses":"Baadh koorsooyinkayaga","Choose a course and view its full details and enrolment instructions.":"Dooro koorso si aad u aragto faahfaahinteeda iyo tilmaamaha isdiiwaangelinta.","View all courses":"Eeg dhammaan koorsooyinka","ABOUT AL-BAYAAN COLLEGE":"KU SAABSAN AL-BAYAAN COLLEGE","Learning with purpose. Growing through knowledge.":"Waxbarasho ujeeddo leh. Aqoonta ku koboc.","Al-Bayaan College is an online learning platform built to help learners access organised courses, study lesson by lesson and keep their learning in one place.":"Al-Bayaan College waa madal waxbarasho online ah oo ardayda ka caawisa inay helaan koorsooyin nidaamsan, cashar-cashar u bartaan, waxbarashadoodana hal meel ku maareeyaan.","Our aim is to make learning clear, accessible and practical for students wherever they are. Explore the available programmes and choose a learning path that matches your goals.":"Ujeeddadeennu waa in waxbarashadu noqoto mid cad, la heli karo, wax-ku-oolna u ah ardayda meel kasta oo ay joogaan. Eeg barnaamijyada la heli karo oo dooro waddada waxbarasho ee ku habboon yoolalkaaga.","Discover our courses":"Baro koorsooyinkayaga","Clear learning paths":"Waddooyin waxbarasho oo cad","Courses are organised so learners can follow their progress step by step.":"Koorsooyinka waxaa loo habeeyey si ardaydu tallaabo-tallaabo ula socdaan horumarkooda.","Learn online":"Wax ku baro internetka","Access your approved learning materials through your student account.":"Agabka waxbarashada ee laguu oggolaaday ka gal akoonkaaga ardayga.","Support when needed":"Taageero marka loo baahdo","Contact the college for help with enrolment, payments or account access.":"La xiriir kulliyadda haddii aad u baahan tahay caawimaad isdiiwaangelin, lacag-bixin ama gelitaanka akoonka.","OUR SERVICES · ADEEGYADAYADA":"ADEEGYADAYADA","Everything you need to keep learning":"Wax kasta oo kaa caawinaya inaad waxbarashada sii waddo","A simple online space for discovering courses, enrolling and continuing your studies.":"Meel online ah oo fudud oo aad ka heli karto koorsooyin, isku diiwaangelin karto, waxbarashadana ku sii wadan karto.","Online courses":"Koorsooyin online ah","Browse published courses, review their details and choose the programme that suits you.":"Baadh koorsooyinka la daabacay, eeg faahfaahintooda oo dooro barnaamijka kugu habboon.","Explore courses ↗":"Baadh koorsooyinka ↗","Learning packages":"Xirmooyinka waxbarashada","Review available packages and their prices before making an enrolment decision.":"Eeg xirmooyinka la heli karo iyo qiimahooda ka hor intaadan isdiiwaangelin.","View packages ↗":"Eeg xirmooyinka ↗","Payment support":"Taageerada lacag-bixinta","Submit your payment reference and required evidence for college verification.":"Gudbi tixraaca lacag-bixinta iyo caddeynta loo baahan yahay si kulliyaddu u xaqiijiso.","Payment information ↗":"Macluumaadka lacag-bixinta ↗","Student dashboard":"Dashboard-ka ardayga","Return to your account to access approved courses and track your learning.":"Ku noqo akoonkaaga si aad u gasho koorsooyinka laguu oggolaaday una la socoto waxbarashadaada.","Open student account ↗":"Fur akoonka ardayga ↗","Practice space":"Meesha tababarka","Use the available practice tools connected to your current course.":"Isticmaal agabka tababarka ee la xiriira koorsada aad hadda ku jirto.","Go to practice ↗":"U gudub tababarka ↗","Student support":"Taageerada ardayga","Ask for help with registration, payments or using the learning platform.":"Caawimaad ka codso isdiiwaangelinta, lacag-bixinta ama isticmaalka madasha waxbarashada.","Contact us ↗":"Nala soo xiriir ↗","OUR TEACHERS · MACALLIMIINTA":"MACALLIMIINTA","Guidance from people who care about learning":"Hagid ay bixiyaan dad daneeya waxbarashada","Meet the teaching team as official profiles are published by the college.":"Baro kooxda macallimiinta marka kulliyaddu daabacdo xogtooda rasmiga ah.","Al-Bayaan College Teaching Team":"Kooxda Macallimiinta Al-Bayaan College","Course instructors and their biographies will be displayed here once the college confirms their names, subjects and qualifications. We do not publish unverified staff details.":"Macallimiinta koorsooyinka iyo taariikh nololeedkooda halkan ayaa lagu soo bandhigi doonaa marka kulliyaddu xaqiijiso magacyadooda, maaddooyinkooda iyo aqoontooda. Ma daabacno xog shaqaale oo aan la xaqiijin.","STUDENT VOICES · FALCELINTA ARDAYDA":"FALCELINTA ARDAYDA","Every learning journey matters":"Safar kasta oo waxbarasho waa muhiim","We want to hear how Al-Bayaan College supports your learning.":"Waxaan rabnaa inaan maqalno sida Al-Bayaan College uga taageerto waxbarashadaada.","Your learning experience":"Khibraddaada waxbarasho","Tell us what helped you most: course explanations, lesson structure, practice activities or access to learning materials.":"Noo sheeg waxa kuugu faa'iido badnaa: sharaxaadda koorsooyinka, habaynta casharrada, layliyada ama helitaanka agabka waxbarashada.","Share your feedback":"La wadaag aragtidaada","Students can send feedback to the college. With their permission, approved testimonials can be featured here.":"Ardaydu waxay kulliyadda u soo diri karaan aragtidooda. Marka oggolaansho la helo, faallooyinka la xaqiijiyey halkan ayaa lagu soo bandhigi karaa.","Share feedback on WhatsApp ↗":"Aragtidaada WhatsApp ku soo dir ↗","Real voices, real permission":"Aragtiyo dhab ah iyo oggolaansho","Published student comments will be genuine and used only with the student's permission.":"Faallooyinka ardayda ee la daabaco waxay noqon doonaan kuwo dhab ah, waxaana la adeegsan doonaa oo keliya marka ardaygu oggolaado.","HOW IT WORKS · SIDA AY U SHAQAYSO":"SIDA AY U SHAQAYSO","Start learning in three clear steps":"Ku bilow waxbarashada saddex tallaabo oo cad","Choose a course":"Dooro koorso","Review course details, lessons and the listed price.":"Eeg faahfaahinta koorsada, casharrada iyo qiimaha.","Submit payment":"Gudbi lacag-bixinta","Follow the payment instructions and submit your transaction details.":"Raac tilmaamaha lacag-bixinta oo gudbi faahfaahinta macaamilka.","Begin your lessons":"Bilow casharradaada","Once access is granted, study your lessons and follow the course requirements.":"Marka gelitaanka laguu oggolaado, baro casharradaada oo raac shuruudaha koorsada.","HELP CENTRE":"XARUNTA CAAWIMAADDA","Frequently asked questions":"Su'aalaha inta badan la isweydiiyo","Quick answers to common questions about studying with Al-Bayaan College.":"Jawaabo kooban oo ku saabsan waxbarashada Al-Bayaan College.","Still need help?":"Weli caawimaad ma u baahan tahay?","How do I enrol in a course?":"Sideen iskaga diiwaangeliyaa koorso?","Open Courses, choose a programme, review the details and follow the enrolment instructions.":"Fur Koorsooyinka, dooro barnaamij, eeg faahfaahinta oo raac tilmaamaha isdiiwaangelinta.","When will I get access after payment?":"Goorma ayaan heli doonaa gelitaanka marka aan bixiyo lacagta?","Access depends on the payment status shown on your account. The college must verify manual payments before permanent access is granted.":"Gelitaanku wuxuu ku xiran yahay xaaladda lacag-bixinta ee akoonkaaga ka muuqata. Kulliyaddu waa inay xaqiijisaa lacag-bixinta gacanta ka hor inta aan gelitaan joogto ah la siin.","Where can I find my courses?":"Xaggee ayaan ka helayaa koorsooyinkayga?","Sign in and open your Student Dashboard to view courses available to your account.":"Soo gal oo fur Dashboard-ka ardayga si aad u aragto koorsooyinka akoonkaaga loo oggolaaday.","What if I need help with a payment?":"Maxaan sameeyaa haddii aan caawimaad uga baahdo lacag-bixin?","Keep your transaction reference and payment evidence, then contact the college through the support link below.":"Hayso tixraaca macaamilka iyo caddeynta lacag-bixinta, kadibna kulliyadda kala xiriir xiriirka taageerada ee hoose.","Can I study from my phone?":"Telefoon ma ku baran karaa?","The website is designed to be responsive. For the best experience, use an updated browser and a stable internet connection.":"Website-ku wuxuu la qabsadaa shaashadaha kala duwan. Si aad khibrad fiican u hesho, isticmaal browser cusub iyo internet deggan.","CONTACT · NALA SOO XIRIIR":"NALA SOO XIRIIR","We are here to help you keep moving forward.":"Waxaan halkan u joognaa inaan kaa caawinno inaad horay u socoto.","Need help with registration, payment verification or your student account? Contact the Al-Bayaan College team.":"Ma u baahan tahay caawimaad diiwaangelin, xaqiijinta lacag-bixinta ama akoonka ardayga? La xiriir kooxda Al-Bayaan College.","Chat on WhatsApp ↗":"WhatsApp nagala sheekayso ↗","Take the next step in your education.":"Qaado tallaabada xigta ee waxbarashadaada.","Explore courses and find the right place to begin.":"Baadh koorsooyinka oo hel meesha ku habboon inaad ka bilowdo.","Browse courses":"Baadh koorsooyinka"};document.documentElement.lang=so?'so':'en';const walker=document.createTreeWalker(app,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode())){const key=node.nodeValue.trim();if(dict[key])node.nodeValue=node.nodeValue.replace(key,dict[key]);}}
async function refreshPublicPackages(){
 try{
  await ensureSupabase();
  const [{data:dbPackages,error},{data:packageLinks,error:linksError},{data:dbCourses,error:courseError}]=await Promise.all([
   sb.from("packages").select("*").eq("is_active",true).order("display_order"),
   sb.from("package_courses").select("package_id,course_id"),
   sb.from("courses").select("id,title,slug").eq("is_published",true).order("display_order")
  ]);
  if(error)throw error;
  if(linksError)throw linksError;
  if(courseError)throw courseError;
  if(!dbPackages?.length)return;
  const previous=[...packages];
  packages.splice(0,packages.length,...dbPackages.map(row=>({...previous.find(p=>p.id===row.id)||previous.find(p=>String(p.name).toLowerCase()===String(row.name).toLowerCase()),...row})));
  const includedByPackage=new Map();
  (packageLinks||[]).forEach(link=>{
   if(!includedByPackage.has(link.package_id))includedByPackage.set(link.package_id,[]);
   includedByPackage.get(link.package_id).push(link.course_id);
  });
  const courseById=new Map((dbCourses||[]).map(course=>[course.id,course]));
  const grid=$("#packagesGrid");
  if(grid)grid.innerHTML=packages.map((p,i)=>{
   const included=(includedByPackage.get(p.id)||[]).map(id=>courseById.get(id)).filter(Boolean);
   const courseList=included.length?included.map(course=>'<li>'+esc(course.title)+'</li>').join(""):'<li>Course inclusions are being confirmed by the college.</li>';
   return '<article class="package design-package-card"><div class="design-package-index">0'+(i+1)+'</div><span class="eyebrow">AL-BAYAAN LEARNING PACKAGE</span><h3>'+esc(p.name)+'</h3><div class="price">'+money(p.price)+'</div><p>'+esc(p.description||"One-time learning package.")+'</p><ul class="package-inclusions">'+courseList+'</ul><p class="muted">'+included.length+' course'+(included.length===1?"":"s")+' included · One-time payment</p><a class="btn" href="package-details.html#package/'+encodeURIComponent(p.slug||String(p.name).toLowerCase())+'">View package <span aria-hidden="true">↗</span></a></article>';
  }).join("");
  const {page,slug}=params();
  if(page==="package"){
   const p=packages.find(x=>(x.slug||String(x.name).toLowerCase())===decodeURIComponent(slug));
   if(p){
    const price=$("#packagePrice"),description=$("#packageDescription");
    if(price)price.textContent=money(p.price);
    if(description)description.textContent=p.description||"One-time learning package.";
    const heading=$(".page-title");if(heading)heading.textContent=p.name+" package";
    await loadPackageInclusions(p.slug||String(p.name).toLowerCase());
   }
  }
 }catch(error){console.warn("Public package refresh failed",error)}
}
async function refreshPublicCourses(){try{await ensureSupabase();const {data,error}=await sb.from("courses").select("*").eq("is_published",true).order("display_order");if(error)throw error;const previous=[...courses];const mapped=(data||[]).map(row=>{const old=previous.find(c=>c.id===row.id||c.slug===row.slug)||{};const subject=String(row.subject||"").toLowerCase();const fallback=previous.find(c=>String(c.subject||"").toLowerCase()===subject&&c.image)||previous[0]||{};return {...old,...row,image:row.image||old.image||fallback.image||"",image_alt:row.image_alt||old.image_alt||fallback.image_alt||("Course materials for "+row.title)}});courses.splice(0,courses.length,...mapped);studentCourseIds.clear();studentEntitlementsLoaded=true;if(session&&profile?.role==="student"){studentEntitlementsLoaded=false;const {data:entitlements,error:entitlementError}=await sb.from("course_entitlements").select("course_id,expires_at").eq("student_id",session.user.id).eq("status","active").or("expires_at.is.null,expires_at.gt."+new Date().toISOString());if(entitlementError)throw entitlementError;(entitlements||[]).forEach(row=>{if(row.course_id)studentCourseIds.add(row.course_id)});studentEntitlementsLoaded=true}const grid=$("#courseGrid");if(grid)grid.innerHTML=courses.map(courseCard).join("");const homeGrid=$("#homeCourseGrid");if(homeGrid)homeGrid.innerHTML=courses.map(courseCard).join("");const {page,slug}=params();if(page==="course"){const item=courses.find(c=>c.slug===decodeURIComponent(slug));if(item){app.innerHTML=await courseDetail(item.slug);bindPage("course");applyLanguage()}}}catch(error){studentEntitlementsLoaded=false;studentCourseIds.clear();console.warn("Public course catalogue or enrollment refresh failed",error)}}
function typeHomeHeroText(){
 const title=$("#homeHeroTitle"),description=$("#homeHeroDescription");
 if(!title||!description||title.dataset.rotating==="true")return;
 title.dataset.rotating="true";
 const so=lang==="so";
 const titles=so?["Wax ku baro Al-Bayaan College","Baro maanta, dhis mustaqbalkaaga","Aqoontaadu waa mustaqbalkaaga"]:["Learn with Al-Bayaan College","Learn today, shape your future","Knowledge builds your future"];
 const descriptions=so?[
 "Ku tallaabo aqoon cusub, kobci xirfadahaaga, kuna baro koorsooyin tayo leh oo ay diyaarisay Al-Bayaan College. Wax ku baro waqtigaaga, agabka koorsooyinka aad iibsatayna hal meel kaga wada hel.",
 "Mustaqbalkaaga ku dhis aqoon iyo xirfado cusub. Ka dooro koorsooyinka Al-Bayaan College kuwa ku habboon yoolalkaaga, kuna baro si fudud waqtiga iyo xawaaraha adiga kuu fiican.",
 "Bilow safarkaaga waxbarasho maanta. Hel casharro habaysan, kobci awooddaada, oo si sahlan uga gal agabka koorsooyinkaaga akoonkaaga Al-Bayaan College."
 ]:[
 "Build new knowledge and strengthen your skills with quality courses from Al-Bayaan College. Learn at your own pace and access the learning materials you have purchased in one place.",
 "Invest in your future with practical learning. Explore courses that match your goals, develop useful skills and study whenever it works best for you.",
 "Start your learning journey today. Follow structured lessons, grow your confidence and return to your purchased course materials whenever you need them."
 ];
 const one=document.createElement("span");one.className="hero-title-tone-one";
 const two=document.createElement("span");two.className="hero-title-tone-two";
 title.replaceChildren(one,two);
 let titleIndex=0,descriptionIndex=0;
 const paintTitle=()=>{
   const words=titles[titleIndex].split(" ");
   const cut=Math.max(1,Math.ceil(words.length/2));
   one.textContent=words.slice(0,cut).join(" ");
   two.textContent=(words.length>cut?" "+words.slice(cut).join(" "):"");
   title.setAttribute("aria-label",titles[titleIndex]);
   title.classList.remove("hero-title-change");void title.offsetWidth;title.classList.add("hero-title-change");
 };
 const paintDescription=(animate=true)=>{
   if(animate){description.classList.add("hero-description-changing");}
   const finish=()=>{
     description.textContent=descriptions[descriptionIndex];
     description.setAttribute("aria-label",descriptions[descriptionIndex]);
     description.classList.remove("hero-description-changing");
     description.classList.add("hero-description-color-cycle");
   };
   if(animate&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
     window.setTimeout(finish,260);
   }else finish();
 };
 paintTitle();paintDescription(false);
 if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
   window.setInterval(()=>{titleIndex=(titleIndex+1)%titles.length;descriptionIndex=(descriptionIndex+1)%descriptions.length;paintTitle();paintDescription(true)},5200);
 }
}
async function loadPublicSiteContent(){try{await ensureSupabase();const {data,error}=await sb.from("site_content").select("*").eq("id",true).maybeSingle();if(error||!data)return;const suffix=lang==="so"?"so":"en";const fields=[["homeHeroTitle","hero_title"],["homeHeroSubtitle","hero_subtitle"],["homeHeroDescription","hero_description"],["homeIntroTitle","intro_title"],["homeIntroDescription","intro_description"]];for(const [id,key] of fields){const el=$("#"+id);if(el)el.textContent=data[key+"_"+suffix]||el.textContent}}catch(error){console.warn("Homepage content could not be refreshed",error)}}
function go(page){
 const route=String(page).split("/")[0];
 const files={home:"index.html",courses:"courses.html",course:"course-details.html",packages:"packages.html",package:"package-details.html",checkout:"checkout.html",login:"login.html",register:"register.html",dashboard:"dashboard.html",learn:"learning.html",admin:"admin.html",reset:"reset-password.html",bootstrap:"bootstrap.html"};
 const target=(files[route]||"index.html")+(route==="home"?"":"#"+page);
 location.assign(target);
}
async function home(){return `
<section class="hero"><div class="shell hero-grid"><div><div class="eyebrow">AL-BAYAAN COLLEGE · ONLINE LEARNING</div><h1 id="homeHeroTitle" class="hero-typewriter">Knowledge that opens doors.</h1><p id="homeHeroDescription" class="hero-description-typewriter">Build your skills with structured courses from Al-Bayaan College. Learn at your own pace and access your purchased learning materials from one place.</p><div class="actions" style="margin-top:24px"><a class="btn" href="courses.html">Explore courses</a><a class="btn light" href="affiliate.html">Become an affiliate ↗</a><a class="btn light" href="register.html">Create student account</a></div><div class="ab-hero-proof"><span>Learn at your pace</span><span>Structured lessons</span><span>Student dashboard</span></div></div><div class="hero-crest"><img src="al%20bayaan%20logo.png" alt="Al-Bayaan College crest"></div></div></section>
<section class="section ab-impact" aria-labelledby="abImpactTitle">
 <div class="shell">
  <div class="ab-impact-head"><span class="eyebrow">AL-BAYAAN COLLEGE · SAAMAYNTA WAXBARASHADA</span><h2 id="abImpactTitle">Waxbarasho kuu furaysa fursado cusub</h2><p>Ku baro online, kobci xirfadahaaga, kuna soco horumar la cabbiri karo.</p></div>
  <div class="ab-impact-stats" aria-live="polite">
   <article class="ab-impact-stat" tabindex="0" data-real-stat="completed_students"><span class="ab-impact-icon">♙</span><strong>—</strong><span>Arday qalin-jabisay</span></article>
   <article class="ab-impact-stat" tabindex="0" data-real-stat="students"><span class="ab-impact-icon">▤</span><strong>—</strong><span>Arday isdiiwaangelisay</span></article>
   <article class="ab-impact-stat" tabindex="0" data-real-stat="access"><span class="ab-impact-icon">♥</span><strong>—</strong><span>Gelitaanno koorso oo firfircoon</span></article>
   <article class="ab-impact-stat" tabindex="0" data-real-stat="courses"><span class="ab-impact-icon">✓</span><strong>—</strong><span>Koorsooyin la daabacay</span></article>
   <article class="ab-impact-stat" tabindex="0" data-real-stat="online"><span class="ab-impact-icon"><i class="ab-live-dot"></i></span><strong>—</strong><span>Hadda online ah</span></article>
  </div>
 </div>
</section>
<section class="ab-partner-strip" aria-label="Iskaashi iyo fursado">
 <div class="shell ab-partner-inner">
  <div class="ab-partner-heading"><span class="ab-partner-label">ISKAASHI &amp; FURSADO</span><p>Shirkado Soomaaliyeed iyo ganacsiyo dhiirrigeliya horumarka.</p></div>
  <div class="ab-partner-viewport"><div class="ab-partner-track" aria-label="Astaamaha shirkadaha Soomaaliyeed">
   <a class="ab-partner-logo" href="https://www.hormuud.com/" target="_blank" rel="noopener noreferrer" aria-label="Hormuud Telecom website"><img src="https://kenyanwallstreet.com/_next/image?q=75&amp;url=https%3A%2F%2Fassets.kenyanwallstreet.com%2Fassets%2F802fd399-2d4b-4384-b444-4b4f2ef7a312%2F802fd399-2d4b-4384-b444-4b4f2ef7a312.jpg%3Fkey%3Dlarge-avif&amp;w=3840" alt="Hormuud Telecom logo" loading="lazy"></a>
   <a class="ab-partner-logo" href="https://www.telesom.com/" target="_blank" rel="noopener noreferrer" aria-label="Telesom website"><img src="https://www.somalifairmedia.com/wp-content/uploads/2021/01/telesom.jpg" alt="Telesom logo" loading="lazy"></a>
   <a class="ab-partner-logo" href="https://www.dahabshiil.com/" target="_blank" rel="noopener noreferrer" aria-label="Dahabshiil website"><img src="https://hadhwanaagnews.ca/uploads/editor/Birsiib2/Birsiib3/Dahabshiil.png" alt="Dahabshiil Group logo" loading="lazy"></a>
   <a class="ab-partner-logo" href="https://www.somtelnetwork.net/" target="_blank" rel="noopener noreferrer" aria-label="Somtel website"><img src="https://www.somtelnetwork.net/img/brand-highlight.webp" alt="Somtel brand logo" loading="lazy"></a>
   <a class="ab-partner-logo" href="https://www.hormuud.com/" target="_blank" rel="noopener noreferrer" aria-hidden="true" tabindex="-1"><img src="https://kenyanwallstreet.com/_next/image?q=75&amp;url=https%3A%2F%2Fassets.kenyanwallstreet.com%2Fassets%2F802fd399-2d4b-4384-b444-4b4f2ef7a312%2F802fd399-2d4b-4384-b444-4b4f2ef7a312.jpg%3Fkey%3Dlarge-avif&amp;w=3840" alt="" loading="lazy"></a>
   <a class="ab-partner-logo" href="https://www.telesom.com/" target="_blank" rel="noopener noreferrer" aria-hidden="true" tabindex="-1"><img src="https://www.somalifairmedia.com/wp-content/uploads/2021/01/telesom.jpg" alt="" loading="lazy"></a>
   <a class="ab-partner-logo" href="https://www.dahabshiil.com/" target="_blank" rel="noopener noreferrer" aria-hidden="true" tabindex="-1"><img src="https://hadhwanaagnews.ca/uploads/editor/Birsiib2/Birsiib3/Dahabshiil.png" alt="" loading="lazy"></a>
   <a class="ab-partner-logo" href="https://www.somtelnetwork.net/" target="_blank" rel="noopener noreferrer" aria-hidden="true" tabindex="-1"><img src="https://www.somtelnetwork.net/img/brand-highlight.webp" alt="" loading="lazy"></a>
  </div></div>
  <small class="ab-partner-demo-note">Astaamahan waa tusaalooyin shirkado Soomaaliyeed; soo bandhigiddoodu macnaheedu ma aha inay Al-Bayaan College la leeyihiin heshiis iskaashi.</small>
 </div>
</section>
<section class="section ab-affiliate-home"><div class="shell"><div class="ab-affiliate-home-card"><div class="ab-affiliate-symbol" aria-hidden="true">↗</div><div class="ab-affiliate-copy"><span class="eyebrow">AFFILIATE PROGRAM · FURSADDA ISKAASHIGA</span><h2>Grow with Al-Bayaan College.</h2><p>Share our courses with your audience, apply to become an affiliate partner and track your application from your own dashboard.</p></div><a class="btn" href="affiliate.html">Join the Affiliate Program ↗</a></div></div></section>
<section class="section" id="courses"><div class="shell"><div class="section-head"><div><div class="eyebrow">START LEARNING</div><h2>Explore our courses</h2><p class="sub">Choose a course and view its full details and enrolment instructions.</p></div><a class="btn light" href="courses.html">View all courses</a></div><div class="grid" id="homeCourseGrid">${courses.map(courseCard).join("")}</div></div></section>
<section class="section ab-about" id="about"><div class="shell ab-two-col"><div><div class="eyebrow">ABOUT AL-BAYAAN COLLEGE</div><h2>Learning with purpose. Growing through knowledge.</h2><p class="sub">Al-Bayaan College is an online learning platform built to help learners access organised courses, study lesson by lesson and keep their learning in one place.</p><p class="muted">Our aim is to make learning clear, accessible and practical for students wherever they are. Explore the available programmes and choose a learning path that matches your goals.</p><a class="btn" href="courses.html">Discover our courses</a></div><div class="ab-values"><article class="ab-value"><span>01</span><h3>Clear learning paths</h3><p>Courses are organised so learners can follow their progress step by step.</p></article><article class="ab-value"><span>02</span><h3>Learn online</h3><p>Access your approved learning materials through your student account.</p></article><article class="ab-value"><span>03</span><h3>Support when needed</h3><p>Contact the college for help with enrolment, payments or account access.</p></article></div></div></section>
<section class="section tint ab-services" id="services"><div class="shell"><div class="section-head"><div><div class="eyebrow">OUR SERVICES · ADEEGYADAYADA</div><h2>Everything you need to keep learning</h2><p class="sub">A simple online space for discovering courses, enrolling and continuing your studies.</p></div></div><div class="grid ab-service-grid"><article class="panel ab-feature"><span class="ab-icon">▤</span><h3>Online courses</h3><p class="muted">Browse published courses, review their details and choose the programme that suits you.</p><a href="courses.html">Explore courses ↗</a></article><article class="panel ab-feature"><span class="ab-icon">▣</span><h3>Learning packages</h3><p class="muted">Review available packages and their prices before making an enrolment decision.</p><a href="packages.html">View packages ↗</a></article><article class="panel ab-feature"><span class="ab-icon">✓</span><h3>Payment support</h3><p class="muted">Submit your payment reference and required evidence for college verification.</p><a href="payments.html">Payment information ↗</a></article><article class="panel ab-feature"><span class="ab-icon">▹</span><h3>Student dashboard</h3><p class="muted">Return to your account to access approved courses and track your learning.</p><a href="login.html">Open student account ↗</a></article><article class="panel ab-feature"><span class="ab-icon">✎</span><h3>Practice space</h3><p class="muted">Use the available practice tools connected to your current course.</p><a href="practice.html">Go to practice ↗</a></article><article class="panel ab-feature"><span class="ab-icon">☏</span><h3>Student support</h3><p class="muted">Ask for help with registration, payments or using the learning platform.</p><a href="#contact">Contact us ↗</a></article></div></div></section>
<section class="section ab-teachers" id="teachers"><div class="shell"><div class="section-head"><div><div class="eyebrow">OUR TEACHERS · MACALLIMIINTA</div><h2>Guidance from people who care about learning</h2><p class="sub">Meet the teaching team as official profiles are published by the college.</p></div></div><div class="ab-teacher-panel"><div class="ab-teacher-mark">AB</div><div><h3>Al-Bayaan College Teaching Team</h3><p class="muted">Course instructors and their biographies will be displayed here once the college confirms their names, subjects and qualifications. We do not publish unverified staff details.</p><a class="btn light" href="courses.html">Explore courses</a></div></div></div></section>
<section class="section tint ab-stories" id="student-stories"><div class="shell"><div class="section-head"><div><div class="eyebrow">STUDENT VOICES · FALCELINTA ARDAYDA</div><h2>Aragtida ardaydu waa muhiim</h2><p class="sub">Faallooyinka ardayda waxaa lagu soo bandhigayaa halkan marka la helo oggolaansho iyo xaqiijin.</p></div><a class="btn light" href="https://wa.me/252656042512?text=Hello%20Al-Bayaan%20College%2C%20I%20would%20like%20to%20share%20feedback%20about%20my%20learning." target="_blank" rel="noopener noreferrer">La wadaag aragtidaada ↗</a></div>
 <div class="ab-testimonial-viewport"><div class="ab-testimonial-track" id="abRealTestimonials" aria-live="polite"><p class="ab-testimonial-empty">Faallooyinka ardayda dhabta ah ayaa halkan ka muuqan doona marka maamulka xaqiijiyo.</p></div></div>
 <form class="ab-feedback-form panel" id="abStudentFeedbackForm"><h3>La wadaag khibraddaada</h3><p class="muted">Faalladaada lama soo bandhigayo ilaa maamulka xaqiijiyo, adiguna oggolaato in la daabaco.</p><label for="abFeedbackCourse">Koorso (ikhtiyaari)</label><input id="abFeedbackCourse" name="course_name" maxlength="160" placeholder="Magaca koorsada"><label for="abFeedbackText">Faalladaada</label><textarea id="abFeedbackText" name="feedback" required maxlength="1200" rows="3" placeholder="Noo sheeg khibraddaada dhabta ah..."></textarea><label class="ab-feedback-consent"><input type="checkbox" name="consent" required> Waxaan oggolahay in faalladayda iyo magacayga la soo bandhigo haddii maamulka ansixiyo.</label><button class="btn" type="submit">Gudbi faallada</button><p id="abFeedbackMessage" role="status" aria-live="polite"></p></form>
 </div></section>
<section class="section ab-how"><div class="shell"><div class="section-head"><div><div class="eyebrow">HOW IT WORKS · SIDA AY U SHAQAYSO</div><h2>Start learning in three clear steps</h2></div></div><div class="grid ab-steps"><article class="panel"><span class="ab-step-no">01</span><h3>Choose a course</h3><p class="muted">Review course details, lessons and the listed price.</p></article><article class="panel"><span class="ab-step-no">02</span><h3>Submit payment</h3><p class="muted">Follow the payment instructions and submit your transaction details.</p></article><article class="panel"><span class="ab-step-no">03</span><h3>Begin your lessons</h3><p class="muted">Once access is granted, study your lessons and follow the course requirements.</p></article></div></div></section>
<section class="section tint ab-faq" id="faq"><div class="shell ab-faq-layout"><div><div class="eyebrow">HELP CENTRE</div><h2>Frequently asked questions</h2><p class="sub">Quick answers to common questions about studying with Al-Bayaan College.</p><a class="btn light" href="#contact">Still need help?</a></div><div class="ab-faq-list"><details><summary>How do I enrol in a course?</summary><p>Open Courses, choose a programme, review the details and follow the enrolment instructions.</p></details><details><summary>When will I get access after payment?</summary><p>Access depends on the payment status shown on your account. The college must verify manual payments before permanent access is granted.</p></details><details><summary>Where can I find my courses?</summary><p>Sign in and open your Student Dashboard to view courses available to your account.</p></details><details><summary>What if I need help with a payment?</summary><p>Keep your transaction reference and payment evidence, then contact the college through the support link below.</p></details><details><summary>Can I study from my phone?</summary><p>The website is designed to be responsive. For the best experience, use an updated browser and a stable internet connection.</p></details></div></div></section>
<section class="section ab-contact" id="contact"><div class="shell ab-contact-card"><div><div class="eyebrow">CONTACT · NALA SOO XIRIIR</div><h2>We are here to help you keep moving forward.</h2><p>Need help with registration, payment verification or your student account? Contact the Al-Bayaan College team.</p></div><div class="ab-contact-actions"><a class="btn" href="https://wa.me/252656042512?text=Hello%20Al-Bayaan%20College%20admin%2C%20I%20need%20help%20with%20my%20account." target="_blank" rel="noopener noreferrer">Chat on WhatsApp ↗</a><a class="btn light" href="login.html">Student sign in</a></div></div></section>
<section class="section"><div class="shell banner"><div><h2>Take the next step in your education.</h2><p>Explore courses and find the right place to begin.</p></div><a class="btn" style="background:white;color:var(--navy)" href="courses.html">Browse courses</a></div></section>`}
async function startPublicPresence(){
 if(publicPresenceChannel)return;
 try{
  await ensureSupabase();
  const channel=sb.channel("albayaan-public-online-visitors",{config:{presence:{key:"visitor-"+Math.random().toString(36).slice(2,12)}}});
  publicPresenceChannel=channel;
  const updateCount=()=>{
   const state=channel.presenceState();
   const count=Object.values(state).reduce((total,entries)=>total+(Array.isArray(entries)?entries.length:0),0);
   document.querySelectorAll('[data-impact-stat="online"],[data-real-stat="online"] strong').forEach(el=>{el.textContent=count.toLocaleString()});
  };
  channel.on("presence",{event:"sync"},updateCount);
  channel.subscribe(async status=>{
   if(status==="SUBSCRIBED"){
    try{await channel.track({online_at:new Date().toISOString()})}catch(error){console.warn("Online presence tracking unavailable",error)}
   }
   if(status==="CHANNEL_ERROR"||status==="TIMED_OUT")document.querySelectorAll('[data-impact-stat="online"],[data-real-stat="online"] strong').forEach(el=>{el.textContent="—"});
  });
 }catch(error){console.warn("Live visitor count unavailable",error)}
}
async function refreshHomeImpactStats(){
 const root=document.querySelector(".ab-impact-stats");
 if(!root)return;
 const put=(key,value)=>{const el=root.querySelector('[data-impact-stat="'+key+'"]');if(el)el.textContent=Number.isFinite(value)?value.toLocaleString(): "—"};
 try{
  await ensureSupabase();
  const {data,error}=await sb.rpc("get_public_impact_stats");
  if(error)throw error;
  if(!data||typeof data!=="object")throw new Error("Public impact statistics are unavailable");
  put("students",Number(data.students)||0);
  put("courses",Number(data.courses)||0);
  put("access",Number(data.access)||0);
  put("completed",Number(data.completed_students)||0);
 }catch(error){console.warn("Public impact statistics are unavailable",error)}
}
async function coursesPage(){
 return shell("Explore our courses","Find a programme that matches your goals. Browse the available subjects, compare levels and choose where you want to begin.",'<div class="catalogue-intro"><div><span class="eyebrow">THE AL-BAYAAN CATALOGUE</span><h2>Learn something that moves you forward.</h2><p class="muted">Every programme is designed to make learning clear, practical and accessible.</p></div><div class="catalogue-count"><strong>'+courses.length+'</strong><span>available programmes</span></div></div><div class="toolbar design-course-toolbar"><div class="field"><label for="courseSearch">Search programmes</label><input id="courseSearch" placeholder="Search by course or subject"></div><div class="field"><label for="courseFilter">Choose a level</label><select id="courseFilter"><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div></div><div class="grid design-course-grid" id="courseGrid">'+courses.map(courseCard).join("")+'</div>')
}
function packagesPage(){
 return shell("Learning packages","Choose a structured learning option from Al-Bayaan College. Review the package details before continuing to enrolment.",'<div class="catalogue-intro package-intro"><div><span class="eyebrow">SIMPLE · CLEAR · ACCESSIBLE</span><h2>One step closer to your learning goals.</h2><p class="muted">Review what each package offers and select the option that suits your learning plan.</p></div><div class="catalogue-count"><strong>'+packages.length+'</strong><span>available packages</span></div></div><div class="grid design-package-grid" id="packagesGrid">'+packages.map((p,i)=>'<article class="package design-package-card"><div class="design-package-index">0'+(i+1)+'</div><span class="eyebrow">AL-BAYAAN LEARNING PACKAGE</span><h3>'+esc(p.name)+'</h3><div class="price">'+money(p.price)+'</div><p>'+esc(p.description||"Package inclusions are configured by the college.")+'</p><ul><li>One-time payment</li><li>Manual payment verification</li><li>Access after approval</li></ul><a class="btn" href="package-details.html#package/'+encodeURIComponent(p.slug)+'">View package <span aria-hidden="true">↗</span></a></article>').join("")+'</div>')
}
function lessonSections(description){
  const text=String(description||"").replace(/\\\\n/g,"\n").replace(/\\n/g,"\n").trim();
  if(!text)return [];
  return text.split(/\n\s*\n/).map(block=>{
    const match=block.trim().match(/^([A-Z][A-Z0-9 ’'—–-]{1,35})\s*:\s*([\s\S]*)$/);
    return match?{heading:match[1].trim(),body:match[2].trim()}:{heading:"",body:block.trim()};
  }).filter(section=>section.body);
}
function lessonContentMarkup(lesson){
  const sections=lessonSections(lesson.description);
  if(!sections.length)return "";
  const practiceLabels=/PRACTICE|LAYLI|EXERCISE|FINAL TASK|SELF-CHECK|REVISION|TALLAABOOYIN|DIB-U-EEGIS|HAWSHA|SHAQO GURI/i;
  const main=sections.filter(section=>!practiceLabels.test(section.heading));
  const exercises=sections.filter(section=>practiceLabels.test(section.heading));
  const mainHtml=main.map(section=>'<div class="lesson-content-section">'+(section.heading?'<h4>'+esc(section.heading.replace(/-/g," "))+'</h4>':'')+'<p>'+esc(section.body).replace(/\n/g,"<br>")+'</p></div>').join("");
  const exerciseHtml=exercises.map((section,index)=>'<section class="lesson-exercise-card"><div class="lesson-exercise-title"><span aria-hidden="true">✍️</span><div><span class="eyebrow">LAYLI / PRACTICE '+(exercises.length>1?index+1:"")+'</span><h4>'+esc(section.heading.replace(/-/g," "))+'</h4></div></div><p>'+esc(section.body).replace(/\n/g,"<br>")+'</p><p class="lesson-exercise-hint">Samee layligan, kadibna calaamadee casharka marka aad diyaar tahay.</p></section>').join("");
  return (mainHtml?'<div class="student-lesson-description">'+mainHtml+'</div>':"")+exerciseHtml;
}
async function courseDetail(slug){const c=courses.find(x=>x.slug===slug);if(!c)return shell("Course not found","",'<a class="btn" href="courses.html">Back to courses</a>');currentCourse=c;const enrolled=!!session&&profile?.role==="student"&&studentCourseIds.has(c.id);const checking=!!session&&profile?.role==="student"&&!studentEntitlementsLoaded;const enrolment=enrolled?'<div class="eyebrow">Already Enrolled</div><p class="muted">You already have access to this course.</p><a class="btn" style="width:100%;margin:14px 0" href="learning.html#learn/'+encodeURIComponent(c.slug)+'">View Course</a>':checking?'<div class="eyebrow">Checking access</div><p class="muted">Your course access is being checked.</p><button class="btn" style="width:100%;margin:14px 0" type="button" disabled>Checking access…</button>':'<div class="eyebrow">Enrolment</div><h2 style="font-size:31px;margin:8px 0">'+money(c.price)+'</h2><p class="muted">Pay once and keep access permanently after approval.</p><a class="btn" style="width:100%;margin:14px 0" href="checkout.html#checkout/course/'+c.id+'">Pay &amp; Enroll</a>';return shell("Course details",esc(c.subject||"Course")+' · '+esc(c.level||""),'<div class="cols"><div><div class="course-hero"><div><span class="level">'+esc(c.level||"Course")+'</span><h2>'+esc(c.title)+'</h2><p>'+esc(c.description)+'</p><div class="meta"><span>'+c.lesson_count+' lessons</span><span>'+c.duration_value+' '+esc(c.duration_unit)+'</span><span>One-time access</span></div></div><img class="course-detail-image" src="'+esc(c.image||"")+'" alt="'+esc(c.image_alt||c.title)+'" loading="eager" decoding="async"></div><div class="panel" style="margin-top:20px"><h3>About this course</h3><p class="muted">This programme is offered by Al-Bayaan College. Course materials are available to enrolled students after their payment is approved.</p><p><b>Access type:</b> One-time payment. No monthly renewal.</p></div></div><aside class="panel">'+enrolment+'<p class="muted" style="font-size:12px">Payments are manually verified by the college using Zaad or Waafi.</p></aside></div>')}
function packageDetail(slug){const p=packages.find(x=>x.slug===slug);if(!p)return shell("Package not found","",'<a class="btn" href="packages.html">Back to packages</a>');return shell(p.name+" package","One-time package payment.",'<div class="cols"><div class="panel"><h3>Package contents</h3><div id="packageInclusions" aria-live="polite"><p class="muted">Package name, price and details are ready. Checking the current included courses…</p></div></div><aside class="panel"><div class="price" id="packagePrice">'+money(p.price)+'</div><p class="muted" id="packageDescription">'+esc(p.description||"One-time learning package.")+'</p><a class="btn" id="packageEnroll" style="width:100%;margin-top:12px;pointer-events:none;opacity:.55" aria-disabled="true">Enrolment unavailable</a></aside></div>')}

async function loadPackageInclusions(slug){const p=packages.find(x=>x.slug===slug);if(!p)return;const panel=$("#packageInclusions"),button=$("#packageEnroll");if(!panel||!button)return;try{await ensureSupabase();const [{data,error},{data:dbCourses,error:courseError}]=await Promise.all([sb.from("package_courses").select("course_id").eq("package_id",p.id),sb.from("courses").select("id,title,slug").eq("is_published",true)]);if(error)throw error;if(courseError)throw courseError;const ids=new Set((data||[]).map(x=>x.course_id));const included=[...ids].map(id=>dbCourses.find(c=>c.id===id)||courses.find(c=>c.id===id)).filter(Boolean);if(!included.length){panel.innerHTML='<p class="muted">The college has not confirmed the courses included in this package yet. Please contact the college for current package contents.</p>';button.textContent="Enrolment unavailable";return}panel.innerHTML='<ul class="package-inclusions">'+included.map(c=>'<li>'+esc(c.title)+'</li>').join("")+'</ul>';button.href="checkout.html#checkout/package/"+encodeURIComponent(p.id);button.textContent="Continue to enrolment";button.style.pointerEvents="auto";button.style.opacity="1";button.removeAttribute("aria-disabled")}catch(error){panel.innerHTML='<p class="muted">Package details are available, but the current inclusions could not be loaded. Please contact the college for confirmation.</p>';button.textContent="Enrolment unavailable"}}

function authForm(register=false){return shell(register?"Diiwaangelinta ardayga":"Gelitaanka ardayga",register?"Isdiiwaangeli si fudud adigoo adeegsanaya akoonkaaga Google.":"Ku gal akoonkaaga Google ama isticmaal email iyo password.",'<div style="max-width:480px;margin:0 auto" class="panel"><button class="btn light" id="googleAuthButton" type="button" style="width:100%;display:flex;align-items:center;justify-content:center;gap:10px;background:#fff;color:#202124;border:1px solid #dadce0;min-height:48px"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.04 13.22l7.98 6.19C11.91 13.72 17.45 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.72 5.99c4.51-4.17 7.06-10.31 7.06-17.64z"/><path fill="#FBBC05" d="M10.02 28.59A14.4 14.4 0 0 1 9.25 24c0-1.59.27-3.13.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.54 2.04 10.78l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.81l-7.72-5.99c-2.14 1.44-4.88 2.3-8.19 2.3-6.55 0-12.09-4.22-14.07-10.09l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>Continue with Google</button><div id="googleAuthMessage" aria-live="polite" style="margin:10px 0"></div><div style="display:flex;align-items:center;gap:12px;margin:18px 0;color:var(--muted,#64748b)"><span style="height:1px;background:#dbe2ea;flex:1"></span><span>ama isticmaal email</span><span style="height:1px;background:#dbe2ea;flex:1"></span></div><form id="authForm" class="stack">'+(register?'<div class="field"><label>Magaca oo buuxa</label><input name="name" required minlength="2" maxlength="100" autocomplete="name"></div>':'')+'<div class="field"><label>Gmail / Email</label><input name="email" type="email" required maxlength="150" autocomplete="email" autocapitalize="none" spellcheck="false"></div><div class="field"><label>Password</label><input type="password" name="password" required minlength="8" maxlength="128" autocomplete="'+(register?'new-password':'current-password')+'"></div>'+(register?'<div class="field"><label>Ku celi password-ka</label><input type="password" name="confirm" required minlength="8" maxlength="128" autocomplete="new-password"></div>':'')+(register?'<div class="field referral-entry-field"><label>Referral code (haddii laguu soo diray)</label><input name="referral_code" id="registrationReferralCode" maxlength="20" autocapitalize="characters" placeholder="Tusaale: AB12CD34" value="'+esc((localStorage.getItem("albayaan-affiliate-ref")||new URLSearchParams(location.search).get("ref")||"").toUpperCase())+'"><small>Haddii aad code haysato, geli si aad u hesho qiimo-dhimista ardayga cusub.</small></div>':"")+'<button class="btn" type="submit">'+(register?"Isdiiwaangeli":"Soo gal")+'</button><div id="authMessage" aria-live="polite"></div></form><div class="actions" style="margin-top:18px"><a class="muted" href="'+(register?"login.html":"register.html")+'">'+(register?"Akoon ma leedahay? Soo gal":"Samee akoon cusub")+'</a></div>'+(register?'<p class="muted" style="font-size:13px;margin-top:14px">Google wuxuu kuu sameynayaa akoon arday si toos ah. Akoonnada email/password waxay sii mari karaan oggolaanshaha maamulka.</p>':'<p class="muted" style="font-size:13px;margin-top:14px">Haddii aad illowdo password-ka, isticmaal Google ama la xiriir maamulka Al-Bayaan.</p>')+'</div>')}

async function checkout(type,id){
 if(!session){location.href="login.html#login/checkout/"+encodeURIComponent(type)+"/"+encodeURIComponent(id);return null}
 let offering=type==="course"?courses.find(x=>x.id===id):packages.find(x=>x.id===id);if(!offering&&id&&(type==="course"||type==="package")){try{const table=type==="course"?"courses":"packages";let query=sb.from(table).select("*").eq("id",id);if(type==="course")query=query.eq("is_published",true);else query=query.eq("is_active",true);const {data,error}=await query.maybeSingle();if(!error&&data){offering=data;if(type==="course")courses.push(data);else packages.push(data)}}catch(error){console.warn("Checkout offering lookup failed",error)}}if(!offering)return shell("Programme not found","",'<a class="btn" href="payments.html">Back to payments</a>');
 const title=offering.title||offering.name;
 const query=new URLSearchParams(location.search);
 if(query.get("payment_return")==="1"&&query.get("sid")&&query.get("order_id")){
  try{const {data,error}=await sb.functions.invoke("sifalo-checkout",{body:{action:"verify",sid:query.get("sid"),order_id:query.get("order_id")}});if(error)throw error;if(data?.paid){history.replaceState(null,"",location.pathname+"#checkout/"+type+"/"+id);return shell("Payment confirmed","Your payment has been verified successfully.",'<div class="pay-result-card"><div class="pay-result-icon">✓</div><span class="eyebrow">PAYMENT SUCCESSFUL</span><h2>You’re ready to learn.</h2><p>Your payment has been confirmed and course access has been updated.</p><a class="btn" href="dashboard.html">Open student dashboard</a></div>')}throw new Error(data?.message||"Payment is not confirmed yet. Please wait a moment and retry from your dashboard.")}catch(error){return shell("Payment status","We could not confirm the payment yet.",'<div class="pay-result-card">'+msg(error.message||"Please contact the college if you have already paid.","notice")+'<a class="btn" href="dashboard.html">Return to dashboard</a></div>')}
 }
 try{await loadPaymentMethods()}catch(error){methods=[]}
 return shell("Secure checkout","Review your selection, then continue to the protected payment page.",'<div class="pay-checkout-layout"><section class="pay-checkout-main"><div class="pay-checkout-steps"><span class="is-current"><b>1</b> Review</span><span><b>2</b> Payment</span><span><b>3</b> Confirmation</span></div><div class="pay-checkout-title"><span class="eyebrow">YOUR SELECTION</span><h2>'+esc(title)+'</h2><p>One-time payment · Permanent access after successful verification</p></div><section class="checkout-referral-box"><div><span class="eyebrow">STUDENT REFERRAL BENEFIT</span><h3>Have a referral code?</h3><p>Enter the code shared with you to receive the new-student discount.</p></div><div class="checkout-referral-controls"><input id="checkoutReferralCode" maxlength="20" autocapitalize="characters" placeholder="Enter referral code" value="'+esc(profile?.referral_code_used||localStorage.getItem("albayaan-affiliate-ref")||"")+'"><button type="button" class="btn light" id="applyCheckoutReferral">Apply code</button></div><div id="checkoutReferralMessage" aria-live="polite"></div></section><div class="pay-checkout-benefits"><div><span>✓</span><div><strong>Secure payment page</strong><p>Your wallet PIN and card details are handled by the payment provider, not stored by this website.</p></div></div><div><span>✓</span><div><strong>Automatic confirmation</strong><p>Access is granted only after the transaction is verified.</p></div></div><div><span>✓</span><div><strong>Help when you need it</strong><p>Contact Al-Bayaan support if a payment remains pending.</p></div></div></div><button class="btn pay-now-btn" type="button" id="sifaloPayButton">Continue to secure payment <span aria-hidden="true">↗</span></button><div id="sifaloPayMessage" aria-live="polite"></div><div class="pay-provider-note"><span class="pay-provider-mark">S</span><span><strong>Powered by Sifalo Pay</strong><small>Mobile money and card checkout · EVC Plus · ZAAD · eDahab · Visa / Mastercard</small></span></div><p class="pay-manual-link">Having trouble with online checkout? <button type="button" id="showManualPayment">Use manual payment instead</button></p><div id="manualPaymentPanel" hidden><div class="notice">Manual payments are reviewed by the college. Submit a valid reference and receipt after sending the exact amount.</div><form id="payForm" class="stack" style="margin-top:18px"><div class="field"><label>Payment method</label><select name="method" required>'+methods.map(m=>'<option value="'+m.id+'">'+esc(m.display_name)+' — '+esc(m.account_reference)+'</option>').join("")+'</select></div><div class="field"><label>Transaction reference</label><input name="reference" required minlength="4" maxlength="120"></div><div class="field"><label>Payment screenshot (JPG, PNG or WebP, max 5 MB)</label><input type="file" name="proof" required accept="image/jpeg,image/png,image/webp"></div><button class="btn" type="submit">Submit manual payment</button><div id="payMessage"></div></form></div></section><aside class="pay-order-summary"><span class="eyebrow">ORDER SUMMARY</span><div class="pay-summary-logo"><img src="al%20bayaan%20logo.png" alt="Al-Bayaan College"><span>Al-Bayaan College</span></div><div class="pay-summary-item"><span>Programme</span><strong>'+esc(title)+'</strong></div><div class="pay-summary-item"><span>Payment type</span><strong>One time</strong></div><div class="pay-summary-item" id="checkoutDiscountRow" hidden><span>Referral discount</span><strong id="checkoutDiscountValue">—</strong></div><div class="pay-summary-total"><span>Total due</span><strong id="checkoutTotal">'+money(offering.price)+'</strong></div><p class="pay-summary-small">You will review the amount again before authorising payment. Do not share your OTP or wallet PIN.</p><a class="pay-back-link" href="payments.html">← Back to courses</a></aside></div>');
}
async function dashboard(){
 try{
  if(!session){go("login");return ""}
  const now=new Date().toISOString();
  const {data:access,error:accessError}=await sb.from("course_entitlements").select("course_id,status,expires_at,created_at").eq("student_id",session.user.id).eq("status","active").or("expires_at.is.null,expires_at.gt."+now).order("created_at",{ascending:false});
  if(accessError)throw accessError;
  const courseIds=[...new Set((access||[]).map(x=>x.course_id).filter(Boolean))];
  let grantedCourses=[];
  if(courseIds.length){
   const {data:dbCourses,error:courseError}=await sb.from("courses").select("id,slug,title,description,subject,level,lesson_count,display_order").in("id",courseIds).order("display_order");
   if(courseError)throw courseError;
   const local=new Map(courses.map(c=>[c.id,c])),remote=new Map((dbCourses||[]).map(c=>[c.id,c]));
   grantedCourses=courseIds.map(id=>({...local.get(id),...remote.get(id)})).filter(c=>c.id&&c.slug);
  }
  const {data:completionRows,error:completionError}=await sb.from("student_course_completions").select("course_id,quiz_score,completed_at").eq("student_id",session.user.id);
  if(completionError)throw completionError;
  const completedCourseMap=new Map((completionRows||[]).map(item=>[item.course_id,item]));
  const sortedGrantedCourses=[...grantedCourses].sort((a,b)=>Number(a.display_order||0)-Number(b.display_order||0));
  const courseCardsHtml=sortedGrantedCourses.map((c,index)=>{
   const completed=completedCourseMap.get(c.id),previous=index>0?sortedGrantedCourses[index-1]:null,locked=!!(previous&&!completedCourseMap.has(previous.id));
   const action=locked?'<span class="btn light course-locked-button" aria-disabled="true">🔒 Dhammaystir koorsadii hore</span>':'<a class="btn" href="learning.html#learn/'+encodeURIComponent(c.slug)+'">'+(completed?'Dib u eeg koorsada':'Fur koorsada')+'</a>';
   return '<article class="student-course-card '+(locked?'is-course-locked':'')+'"><div class="student-course-card-top"><span class="eyebrow">'+esc(c.subject||"AL-BAYAAN COURSE")+'</span><span class="pill '+(completed?'active':locked?'pending':'paid')+'">'+(completed?'Dhammaystiran':locked?'Xiran':'La furay')+'</span></div><h3>'+esc(c.title)+'</h3><p class="muted">'+esc(locked?'Koorsadan waxay furmaysaa marka aad dhammaystirto: '+previous.title:(completed?'Waad dhammaystirtay koorsadan. Dhibcaha leyliska: '+completed.quiz_score+'%.':(c.description||"Casharrada koorsada ayaa diyaar kuu ah.")))+'</p><div class="student-course-meta"><span>'+esc(c.level||"Course")+'</span><span>'+Number(c.lesson_count||0)+' cashar</span></div>'+action+'</article>';
  }).join("");
  studentAnnouncementsCache=[];
  studentAnnouncementReadIds=new Set();
  try{
   const [{data:announcements,error:announcementError},{data:reads,error:readError}]=await Promise.all([
    sb.from("announcements").select("id,title,body,published_at,created_at").eq("is_published",true).order("published_at",{ascending:false}).limit(30),
    sb.from("announcement_reads").select("announcement_id").eq("student_id",session.user.id)
   ]);
   if(announcementError)throw announcementError;
   if(readError)throw readError;
   studentAnnouncementsCache=announcements||[];
   studentAnnouncementReadIds=new Set((reads||[]).map(item=>item.announcement_id));
  }catch(notificationError){console.warn("Student announcements could not be loaded",notificationError)}
  const unreadCount=studentAnnouncementsCache.filter(item=>!studentAnnouncementReadIds.has(item.id)).length;
  return shell("My learning","Welcome back, "+esc(profile?.full_name||session.user.user_metadata?.full_name||session.user.user_metadata?.name||profile?.username||"Student")+".",
   '<section class="panel student-profile-summary" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:20px"><div style="width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:var(--brand-soft,#e8f4ee);color:var(--brand,#176b4d);font-size:20px;font-weight:700" aria-hidden="true">'+esc(String(profile?.full_name||session.user.user_metadata?.full_name||session.user.user_metadata?.name||profile?.username||"A").trim().slice(0,1).toUpperCase())+'</div><div style="flex:1;min-width:180px"><span class="eyebrow">ARDAYGA AL-BAYAAN</span><h3 style="margin:4px 0">'+esc(profile?.full_name||session.user.user_metadata?.full_name||session.user.user_metadata?.name||profile?.username||"Arday")+'</h3><p class="muted" style="margin:0">'+esc(profile?.email||session.user.email||"")+'</p></div><span class="pill paid">Akoon firfircoon</span></section>'+'<div class="student-dashboard-notification-anchor"><div class="student-notification-wrap" id="studentNotifications"><button type="button" class="student-notification-bell" id="studentNotificationBell" aria-label="Open notifications" aria-haspopup="dialog" aria-controls="studentNotificationPanel" aria-expanded="false" title="Notifications"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg><span class="student-notification-count" id="studentNotificationCount" '+(unreadCount?"":'hidden')+'>'+unreadCount+'</span></button><div class="student-notification-panel" id="studentNotificationPanel" role="dialog" aria-label="Notifications" hidden><div class="student-notification-panel-head"><strong>Notifications</strong><div class="student-notification-panel-head-actions"><span>'+studentAnnouncementsCache.length+'</span><button type="button" class="student-notification-close" id="studentNotificationClose" aria-label="Close notifications">×</button></div></div><div class="student-notification-panel-body" id="studentNotificationPanelBody"></div></div></div></div>'+
   (profile?.referral_code_used?'<section class="panel student-referral-benefit" style="margin-bottom:18px;border-color:#b8d9c5;background:#f2fbf5"><span class="eyebrow">REFERRAL STUDENT · ARDAY LAGU SOO CASUUMAY</span><h3 style="margin:6px 0">Waxaad haysataa faa’iidada referral-ka</h3><p class="muted" style="margin:0">Code-kaaga: <strong>'+esc(profile.referral_code_used)+'</strong> · Qiimo-dhimistaada: <strong>'+Number(profile.referral_discount_percent||0)+'%</strong>. Qiimo-dhimistan waxaa lagu xisaabinayaa lacagaha waxbarasho ee u qalma.</p></section>':"")+
   '<div class="student-learning-summary"><div><span class="eyebrow">YOUR LEARNING LIBRARY</span><h2>Courses you own</h2><p class="muted">Your granted courses and their learning materials are collected here.</p></div><div class="student-summary-actions"><div class="student-course-count"><strong>'+courseIds.length+'</strong><span>Paid courses</span></div></div></div>' +
   (courseCardsHtml?'<div class="student-learning-grid">'+courseCardsHtml+'</div>':'<div class="panel student-empty"><h3>Your courses will appear here</h3><p class="muted">There are no active course grants on your account yet. Once the college grants a course, it will appear here with a Paid label.</p></div>')
  );
 }catch(error){console.error("Student dashboard load failed",error);return shell("Student dashboard unavailable","Your sign-in is still active.",msg(error?.message||"Your granted courses could not be loaded. Please retry.","error")+'<a class="btn small" href="dashboard.html" style="margin-top:14px">Try again</a>')}
}
function bindStudentNotifications(){
 const wrap=$("#studentNotifications"),bell=$("#studentNotificationBell"),panel=$("#studentNotificationPanel"),body=$("#studentNotificationPanelBody"),count=$("#studentNotificationCount"),close=$("#studentNotificationClose");
 if(!wrap||!bell||!panel||!body)return;
 const unread=()=>studentAnnouncementsCache.filter(a=>!studentAnnouncementReadIds.has(a.id)).length;
 const updateCount=()=>{const value=unread();if(count){count.textContent=String(value);count.hidden=value===0}bell.setAttribute("aria-label",value?value+" unread notifications":"Open notifications");bell.title=value?value+" unread notifications":"Notifications"};
 const closePanel=()=>{panel.hidden=true;bell.setAttribute("aria-expanded","false")};
 const showList=()=>{
  panel.querySelector(".student-notification-panel-head strong").textContent="Notifications";
  body.innerHTML=studentAnnouncementsCache.length?'<div class="student-notification-list">'+studentAnnouncementsCache.map(a=>'<button type="button" class="student-announcement-open '+(studentAnnouncementReadIds.has(a.id)?"is-read":"is-unread")+'" data-id="'+a.id+'"><span class="student-announcement-dot" aria-hidden="true"></span><span><strong>'+esc(a.title)+'</strong><small>'+esc(new Date(a.published_at||a.created_at).toLocaleDateString())+'</small></span><span class="student-announcement-chevron" aria-hidden="true">›</span></button>').join("")+'</div>':'<div class="student-notification-empty">You’re all caught up. New college updates will appear here.</div>';
  body.querySelectorAll(".student-announcement-open").forEach(button=>button.onclick=()=>openAnnouncement(button.dataset.id));
 };
 const openAnnouncement=async id=>{
  const announcement=studentAnnouncementsCache.find(a=>a.id===id);if(!announcement)return;
  body.innerHTML='<div class="student-notification-detail"><button type="button" class="student-notification-back">‹ All notifications</button><h3>'+esc(announcement.title)+'</h3><small>'+esc(new Date(announcement.published_at||announcement.created_at).toLocaleString())+'</small><p>'+esc(announcement.body).replace(/\\n/g,"<br>")+'</p></div>';
  const back=body.querySelector(".student-notification-back");if(back)back.onclick=showList;
  if(!studentAnnouncementReadIds.has(id)){
   const {error}=await sb.from("announcement_reads").insert({announcement_id:id,student_id:session.user.id});
   if(error&&error.code!=="23505"){body.querySelector(".student-notification-detail")?.insertAdjacentHTML("beforeend",msg("This notification could not be marked as read. "+error.message,"error"))}
   else{studentAnnouncementReadIds.add(id);updateCount()}
  }
 };
 bell.onclick=()=>{panel.hidden=!panel.hidden;bell.setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden)showList()};
 if(close)close.onclick=closePanel;
 if(!studentNotificationDismissHandlersBound){
  document.addEventListener("pointerdown",event=>{
   const activeWrap=$("#studentNotifications"),activePanel=$("#studentNotificationPanel"),activeBell=$("#studentNotificationBell");
   if(activeWrap&&activePanel&&!activePanel.hidden&&!activeWrap.contains(event.target)){activePanel.hidden=true;activeBell?.setAttribute("aria-expanded","false")}
  });
  document.addEventListener("keydown",event=>{
   if(event.key!=="Escape")return;
   const activePanel=$("#studentNotificationPanel"),activeBell=$("#studentNotificationBell");
   if(activePanel&&!activePanel.hidden){activePanel.hidden=true;activeBell?.setAttribute("aria-expanded","false");activeBell?.focus()}
  });
  studentNotificationDismissHandlersBound=true;
 }
 updateCount();
}


async function practicePage(){
 if(!session){go("login");return ""}
 if(profile?.role!=="student"&&profile?.role!=="admin")return shell("Practice","",msg("Please sign in with your approved student account.","error"));
 const now=new Date().toISOString();
 const {data:access,error:accessError}=await sb.from("course_entitlements").select("course_id").eq("student_id",session.user.id).eq("status","active").or("expires_at.is.null,expires_at.gt."+now);
 if(accessError)throw accessError;
 const ids=[...new Set((access||[]).map(x=>x.course_id))];
 if(!ids.length&&profile?.role!=="admin")return shell("Practice space","Ku tababar casharrada koorsadaada.",'<div class="practice-empty"><div class="practice-empty-icon">✍️</div><h2>Weli koorso kuu furan ma jirto</h2><p>Marka koorso laguu ansixiyo, waxaad halkan ku tababaran kartaa qoraalka iyo codka.</p><a class="btn" href="dashboard.html">Dashboard-ka ardayga</a></div>');
 const {data:owned,error:ownedError}=ids.length?await sb.from("courses").select("id,slug,title,display_order,created_at").in("id",ids).eq("is_published",true).order("display_order"):{data:[],error:null};
 if(ownedError)throw ownedError;
 const {data:doneRows,error:doneError}=await sb.from("student_course_completions").select("course_id").eq("student_id",session.user.id);
 if(doneError)throw doneError;
 const done=new Set((doneRows||[]).map(x=>x.course_id));
 const sequence=(owned||[]).sort((a,b)=>Number(a.display_order||0)-Number(b.display_order||0)||String(a.created_at||"").localeCompare(String(b.created_at||"")));
 const course=sequence.find(x=>!done.has(x.id))||sequence[sequence.length-1];
 if(!course)return shell("Practice space","",msg("Ma jiro koorso la heli karo hadda.","notice"));
 const {data:lessons,error:lessonError}=await sb.from("lessons").select("id,title,description,video_url,display_order").eq("course_id",course.id).eq("is_published",true).order("display_order");
 if(lessonError)throw lessonError;
 if(!lessons?.length)return shell("Practice space",esc(course.title),msg("Koorsadan casharro diyaar ah weli ma leh.","notice"));
 practiceCourseId=course.id;practiceCourseTitle=course.title||"";const chosen=lessons[0],reference=String(chosen.description||chosen.title||"").replace(/\\n/g,"\n").trim();
 const {data:history,error:historyError}=await sb.from("student_practice_submissions").select("id,lesson_id,practice_type,submission_text,similarity_score,feedback,status,audio_path,created_at").eq("student_id",session.user.id).eq("course_id",course.id).order("created_at",{ascending:false}).limit(20);
 if(historyError)throw historyError;
 const lessonOptions=lessons.map((l,i)=>'<option value="'+esc(l.id)+'" data-reference="'+esc(String(l.description||l.title||"").replace(/\\n/g,"\n").trim())+'" data-video="'+esc(l.video_url||"")+'">'+(i+1)+'. '+esc(l.title)+'</option>').join("");
 const video=chosen.video_url?'<div class="practice-reference-video"><iframe class="video" src="'+esc(youtubeEmbed(chosen.video_url))+'" title="Macallinka: '+esc(chosen.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>':'';
 return shell("Practice space","Ku tababar koorsadaada hadda socota oo keliya — qoraal iyo cod.",'<section class="practice-hero"><div class="practice-hero-mark">AB</div><div><span class="eyebrow">AL-BAYAAN · TABABAR SHAQSI AH</span><h2>'+esc(course.title)+'</h2><p>Casharrada koorsadan oo keliya ayaa kuu furan. Tababarkaaga waxaa lagu kaydinayaa akoonkaaga si aad dib ugu eegto.</p></div><span class="practice-course-pill">🔒 Hal koorso</span></section>'+
 '<section class="practice-workspace"><div class="practice-step-head"><div><span class="eyebrow">TALLAABADA 01</span><h2>Dooro casharka aad ku celcelinayso</h2></div><span class="practice-private-label">🔐 Adiga kuu gaar ah</span></div><label class="practice-field-label" for="practiceLessonSelect">Casharka</label><select id="practiceLessonSelect" class="practice-lesson-select">'+lessonOptions+'</select><div class="practice-reference" id="practiceReference"><div class="practice-reference-head"><span>📖</span><div><strong>Qoraalka casharka</strong><small>Akhri ama cod dheer ku sheeg.</small></div></div><p id="practiceReferenceText">'+esc(reference)+'</p></div><div id="practiceReferenceVideo">'+video+'</div>'+
 '<div class="practice-tabs" role="tablist" aria-label="Nooca tababarka"><button type="button" class="practice-tab is-active" data-practice-tab="text" role="tab" aria-selected="true">✍️ Qoraal</button><button type="button" class="practice-tab" data-practice-tab="voice" role="tab" aria-selected="false">🎙️ Cod</button></div>'+
 '<section class="practice-panel" id="practiceTextPanel"><div class="practice-panel-heading"><div><h3>Ku tababar qoraalka</h3><p>Qor ama ku qor isla qoraalka casharka, kadib taabo Send.</p></div><span class="practice-panel-icon">Aa</span></div><textarea id="practiceTextInput" rows="5" maxlength="12000" placeholder="Halkan ku qor qoraalka aad ku tababaranayso..."></textarea><div class="practice-input-footer"><span id="practiceTextCount">0 xaraf</span><button class="btn" type="button" id="practiceTextSend">Send ↑</button></div><div id="practiceTextMessage" aria-live="polite"></div></section>'+
 '<section class="practice-panel" id="practiceVoicePanel" hidden><div class="practice-panel-heading"><div><h3>Ku tababar codka</h3><p>Duub codkaaga, dhageyso, tirtir ama dir si loo qiimeeyo.</p></div><span class="practice-panel-icon">🎙️</span></div><div class="practice-recorder"><div class="practice-record-orb" id="practiceRecordOrb">🎙️</div><div class="practice-record-state" id="practiceRecordState">Diyaar u ah duubista</div><div class="practice-recorder-actions"><button class="practice-record-btn" id="practiceRecordStart" type="button">● Bilow duubista</button><button class="practice-stop-btn" id="practiceRecordStop" type="button" disabled>■ Jooji</button><button class="practice-delete-btn" id="practiceRecordDelete" type="button" disabled>🗑 Tirtir</button></div><audio id="practiceAudioPreview" controls hidden></audio><div class="practice-transcript"><label for="practiceTranscript">Qoraalka codka laga fahmay</label><textarea id="practiceTranscript" rows="3" placeholder="Marka aad duubto, hadalka la aqoonsaday halkan ayuu kasoo muuqanayaa." readonly></textarea><small>Qiimeynta codku waxay ku salaysan tahay hadalka browser-ku aqoonsado iyo qoraalka casharka; ma aha xukun buuxa oo ku saabsan cod-dhawaaqa.</small></div><div class="practice-input-footer"><span id="practiceAudioDuration">Cod lama duubin</span><button class="btn" id="practiceVoiceSend" type="button" disabled>Send ↑</button></div><div id="practiceVoiceMessage" aria-live="polite"></div></div></section></section>'+
 '<section class="practice-history"><div class="practice-history-head"><div><span class="eyebrow">TAARIIKHDAADA</span><h2>Tababarradii hore</h2><p>Dhageyso ama tirtir codadkii aad hore u dirtay.</p></div><span class="practice-history-count">'+(history||[]).length+' / 20</span></div><div id="practiceHistoryList">'+practiceHistoryMarkup(history||[])+'</div></section>'+
 '<p class="practice-back-link"><a href="dashboard.html">← Ku noqo dashboard-ka ardayga</a></p>');
}
function practiceHistoryMarkup(rows){
 if(!rows.length)return '<div class="practice-history-empty">Weli wax tababar ah ma dirin. Marka aad diyaar noqoto, tababarkaaga koowaad halkan ayuu ka muuqan doonaa.</div>';
 return rows.map((r)=>'<article class="practice-history-item" data-practice-id="'+esc(r.id)+'"><div class="practice-history-icon">'+(r.practice_type==="voice"?"🎙️":"✍️")+'</div><div class="practice-history-body"><div class="practice-history-title"><strong>'+(r.practice_type==="voice"?"Tababar cod":"Tababar qoraal")+'</strong><span class="practice-result-pill '+(Number(r.similarity_score)>=85?"is-correct":"is-retry")+'">'+(r.similarity_score==null?"La sugayo":Number(r.similarity_score)>=85?"✓ Sax": "↻ Ku celi")+'</span></div><p>'+esc(r.feedback||"Tababarka waa la kaydiyey.")+'</p>'+(r.submission_text?'<blockquote>'+esc(r.submission_text.slice(0,500))+'</blockquote>':"")+(r.audio_path?'<button type="button" class="practice-audio-open" data-audio-path="'+esc(r.audio_path)+'">▶ Dhageyso codka la kaydiyey</button>':"")+'<small>'+esc(new Date(r.created_at).toLocaleString())+'</small><div class="practice-history-audio" hidden></div></div><button type="button" class="practice-history-delete" data-delete-practice="'+esc(r.id)+'" data-audio-path="'+esc(r.audio_path||"")+'" aria-label="Tirtir tababarkan">🗑</button></article>').join("");
}
function practiceSimilarity(reference,submission){
 const norm=s=>String(s||"").toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}\s']/gu," ").replace(/\s+/g," ").trim();
 const a=norm(reference).split(" ").filter(Boolean),b=norm(submission).split(" ").filter(Boolean);
 if(!a.length||!b.length)return 0;
 const prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){let diag=prev[0];prev[0]=i;for(let j=1;j<=b.length;j++){const old=prev[j];prev[j]=Math.min(prev[j]+1,prev[j-1]+1,diag+(a[i-1]===b[j-1]?0:1));diag=old}}
 return Math.max(0,Math.round((1-prev[b.length]/Math.max(a.length,b.length))*100));
}
function bindPractice(){
 const select=$("#practiceLessonSelect"),reference=$("#practiceReferenceText"),videoWrap=$("#practiceReferenceVideo"),textInput=$("#practiceTextInput"),textCount=$("#practiceTextCount"),textSend=$("#practiceTextSend"),voiceSend=$("#practiceVoiceSend"),start=$("#practiceRecordStart"),stop=$("#practiceRecordStop"),del=$("#practiceRecordDelete"),audio=$("#practiceAudioPreview"),transcript=$("#practiceTranscript"),state=$("#practiceRecordState"),orb=$("#practiceRecordOrb"),duration=$("#practiceAudioDuration");
 if(!select)return;
 let mode="text",recorder=null,stream=null,chunks=[],recordedBlob=null,recordedUrl=null,recognition=null,recordStart=0,durationTimer=null,recognitionSupported=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 const setMessage=(id,message,ok=false)=>{const el=$("#"+id);if(el)el.innerHTML=message?'<div class="practice-feedback '+(ok?"is-success":"is-error")+'">'+esc(message)+'</div>':""};
 const cleanupStream=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}};
 const clearRecording=()=>{if(recorder&&recorder.state!=="inactive")recorder.stop();if(recognition)try{recognition.stop()}catch{};if(durationTimer)clearInterval(durationTimer);cleanupStream();chunks=[];recordedBlob=null;if(recordedUrl)URL.revokeObjectURL(recordedUrl);recordedUrl=null;audio.removeAttribute("src");audio.hidden=true;transcript.value="";voiceSend.disabled=true;del.disabled=true;stop.disabled=true;start.disabled=false;orb.classList.remove("is-recording");state.textContent="Diyaar u ah duubista";duration.textContent="Cod lama duubin";setMessage("practiceVoiceMessage","")};
 const changeLesson=()=>{const opt=select.selectedOptions[0];reference.textContent=opt?.dataset.reference||opt?.textContent||"";const url=opt?.dataset.video||"";videoWrap.innerHTML=url?'<div class="practice-reference-video"><iframe class="video" src="'+esc(youtubeEmbed(url))+'" title="Macallinka" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>':"";textInput.value="";textCount.textContent="0 xaraf";clearRecording();};
 select.onchange=changeLesson;
 $$(".practice-tab").forEach(tab=>tab.onclick=()=>{mode=tab.dataset.practiceTab;$$(".practice-tab").forEach(t=>{const active=t===tab;t.classList.toggle("is-active",active);t.setAttribute("aria-selected",String(active))});$("#practiceTextPanel").hidden=mode!=="text";$("#practiceVoicePanel").hidden=mode!=="voice"});
 textInput.oninput=()=>{textCount.textContent=textInput.value.length+" xaraf"};
 textSend.onclick=async()=>{const submitted=textInput.value.trim(),ref=reference.textContent.trim();if(!submitted)return setMessage("practiceTextMessage","Fadlan marka hore qoraal geli.");textSend.disabled=true;textSend.textContent="Waa la dirayaa…";try{const score=practiceSimilarity(ref,submitted),feedback=score>=85?"✓ Aad baad ugu dhowaatay qoraalka casharka. Waa sax!":"↻ Isbarbar dhig qoraalka kore iyo kaaga, kadib mar kale ku celi. Isku ekaanshaha: "+score+"%.";const {error}=await sb.from("student_practice_submissions").insert({student_id:session.user.id,course_id:$("#learnPracticeCourseId")?.value||practiceCourseId,lesson_id:select.value,practice_type:"text",reference_text:ref,submission_text:submitted,similarity_score:score,feedback,status:score>=85?"reviewed":"needs_retry"});if(error)throw error;setMessage("practiceTextMessage",feedback,score>=85);textInput.value="";textCount.textContent="0 xaraf";await refreshPracticeHistory()}catch(error){setMessage("practiceTextMessage",error.message||"Qoraalka lama kaydin karin.")}finally{textSend.disabled=false;textSend.textContent="Send ↑"}};
 start.onclick=async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error("Browser-kan ma taageerayo duubista codka. Fadlan isticmaal Chrome cusub.");stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks=[];recordedBlob=null;const mimeCandidates=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"];const preferredType=mimeCandidates.find(type=>MediaRecorder.isTypeSupported?.(type));recorder=preferredType?new MediaRecorder(stream,{mimeType:preferredType}):new MediaRecorder(stream);recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};recorder.onstop=()=>{recordedBlob=new Blob(chunks,{type:recorder.mimeType||"audio/webm"});if(recordedUrl)URL.revokeObjectURL(recordedUrl);recordedUrl=URL.createObjectURL(recordedBlob);audio.src=recordedUrl;audio.hidden=false;voiceSend.disabled=false;del.disabled=false;stop.disabled=true;start.disabled=false;orb.classList.remove("is-recording");state.textContent="Duubista waa diyaar — dhageyso ka hor dirista";cleanupStream();if(recognition)try{recognition.stop()}catch{};if(durationTimer)clearInterval(durationTimer)};recorder.start();recordStart=Date.now();start.disabled=true;stop.disabled=false;del.disabled=true;orb.classList.add("is-recording");state.textContent="Waa la duubayaa…";durationTimer=setInterval(()=>{duration.textContent=Math.floor((Date.now()-recordStart)/1000)+" ilbiriqsi"},500);
 if(recognitionSupported){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;recognition=new SR();recognition.lang=/qur|arab|tajweed/i.test(practiceCourseTitle+" "+(select.selectedOptions[0]?.textContent||""))?"ar-SA":/somali|soomaali/i.test(practiceCourseTitle+" "+(select.selectedOptions[0]?.textContent||""))?"so-SO":"en-US";recognition.continuous=true;recognition.interimResults=true;recognition.onresult=e=>{let out="";for(let i=0;i<e.results.length;i++)out+=e.results[i][0].transcript+" ";transcript.value=out.trim()};recognition.onerror=e=>{if(e.error!=="no-speech")console.warn("Speech transcription:",e.error)};try{recognition.start()}catch(e){console.warn(e)}}else transcript.placeholder="Browser-kan ma taageerayo aqoonsiga hadalka; codka waa la kaydin karaa balse qoraalka waa inaad gacanta ku gelisaa.";setMessage("practiceVoiceMessage","Duub codkaaga si cad, kadib jooji oo dhageyso.",true)}catch(error){cleanupStream();let micPermission="unknown";try{micPermission=(await navigator.permissions.query({name:"microphone"})).state}catch{}const reason=error?.name==="NotAllowedError"?(micPermission==="granted"?"Chrome wuxuu muujinayaa in oggolaanshuhu furan yahay, laakiin duubista waa la xannibay. Fadlan boggan si toos ah uga fur Google Chrome (ha ka furin gudaha app kale), hubi in cinwaanku ku bilaabmo https://, kadib xir tab-ka oo dib u fur.":"Oggolaanshaha makarafoonka wali waa la xannibay. Chrome ka fur cinwaanka boggan → Site settings → Microphone → Allow, kadibna hubi Settings-ka telefoonka → Apps → Chrome → Permissions → Microphone → Allow. Dabadeed dib u fur bogga Practice."):error?.name==="NotFoundError"?"Makarafoon lama helin qalabkan.":error?.name==="NotReadableError"?"Makarafoonka waxaa isticmaalaya app kale ama qalabku ma furi karo. Xir apps-ka kale ee codka isticmaala kadib isku day.":error?.name==="SecurityError"?"Browser-ku wuxuu xannibay makarafoonka sababo amni awgood. Si toos ah uga fur HTTPS-ka Google Chrome.":error?.message||"Makarafoonka lama furi karin. Hubi HTTPS, Chrome iyo oggolaanshaha qalabka.";setMessage("practiceVoiceMessage",reason)}};
 stop.onclick=()=>{if(recorder&&recorder.state!=="inactive")recorder.stop();if(recognition)try{recognition.stop()}catch{};stop.disabled=true};
 del.onclick=()=>clearRecording();
 voiceSend.onclick=async()=>{if(!recordedBlob)return setMessage("practiceVoiceMessage","Marka hore duub codkaaga.");voiceSend.disabled=true;voiceSend.textContent="Waa la dirayaa…";try{const ref=reference.textContent.trim(),said=transcript.value.trim(),score=said?practiceSimilarity(ref,said):null,feedback=score==null?"Codka waa la kaydiyey, balse browser-ku ma soo saarin qoraal lagu qiimeeyo. Isku day Chrome ama geli qoraalka gacanta marka xigta.":score>=85?"✓ Hadalka la aqoonsaday wuxuu si fiican ugu egyahay qoraalka casharka.":"↻ Qoraalka codka laga fahmay wuu ka duwan yahay casharka. Mar kale u akhri si tartiib ah. Isku ekaanshaha: "+score+"%.";
 const ext=(recordedBlob.type||"audio/webm").includes("mp4")?"m4a":(recordedBlob.type||"").includes("ogg")?"ogg":"webm",path=session.user.id+"/"+Date.now()+"-"+crypto.randomUUID()+"."+ext;
 const {error:uploadError}=await sb.storage.from("practice-submissions").upload(path,recordedBlob,{contentType:recordedBlob.type||"audio/webm",upsert:false});if(uploadError)throw uploadError;
 const {error}=await sb.from("student_practice_submissions").insert({student_id:session.user.id,course_id:practiceCourseId,lesson_id:select.value,practice_type:"voice",reference_text:ref,submission_text:said,audio_path:path,similarity_score:score,feedback,status:score==null?"submitted":score>=85?"reviewed":"needs_retry"});
 if(error){await sb.storage.from("practice-submissions").remove([path]);throw error}setMessage("practiceVoiceMessage",feedback,score!==null&&score>=85);clearRecording();await refreshPracticeHistory()
 }catch(error){setMessage("practiceVoiceMessage",error.message||"Codka lama dirin. Mar kale isku day.")}finally{voiceSend.disabled=!recordedBlob;voiceSend.textContent="Send ↑"}};
 async function refreshPracticeHistory(){const {data,error}=await sb.from("student_practice_submissions").select("id,lesson_id,practice_type,submission_text,similarity_score,feedback,status,audio_path,created_at").eq("student_id",session.user.id).eq("course_id",practiceCourseId).order("created_at",{ascending:false}).limit(20);if(error)throw error;$("#practiceHistoryList").innerHTML=practiceHistoryMarkup(data||[]);$(".practice-history-count").textContent=(data||[]).length+" / 20";bindPracticeHistory()}
 function bindPracticeHistory(){ $$(".practice-audio-open").forEach(b=>b.onclick=async()=>{try{const {data,error}=await sb.storage.from("practice-submissions").createSignedUrl(b.dataset.audioPath,600);if(error)throw error;const holder=b.closest(".practice-history-body").querySelector(".practice-history-audio");holder.innerHTML='<audio controls autoplay src="'+esc(data.signedUrl)+'"></audio>';holder.hidden=false}catch(error){alert(error.message||"Codka lama furi karin.")}});$$("[data-delete-practice]").forEach(b=>b.onclick=async()=>{if(!confirm("Ma hubtaa inaad tirtirayso tababarkan?"))return;b.disabled=true;try{if(b.dataset.audioPath){const {error:storageError}=await sb.storage.from("practice-submissions").remove([b.dataset.audioPath]);if(storageError)throw storageError}const {error}=await sb.from("student_practice_submissions").delete().eq("id",b.dataset.deletePractice).eq("student_id",session.user.id);if(error)throw error;await refreshPracticeHistory()}catch(error){alert(error.message||"Tababarka lama tirtiri karin.");b.disabled=false}})}
 bindPracticeHistory();
}
let practiceCourseId="",practiceCourseTitle="";

async function learn(slug){
 if(!session){go("login");return ""}
 let course=courses.find(x=>x.slug===slug);
 const {data:dbCourse,error:courseError}=await sb.from("courses").select("*").eq("slug",slug).maybeSingle();
 if(courseError)throw courseError;
 if(dbCourse)course={...(course||{}),...dbCourse};
 if(!course)return shell("Course not found","",'<a class="btn" href="dashboard.html">Dashboard</a>');
 const now=new Date().toISOString();
 const {data:accessRows,error:accessError}=await sb.from("course_entitlements").select("course_id,status,expires_at").eq("student_id",session.user.id).eq("status","active").or("expires_at.is.null,expires_at.gt."+now);
 if(accessError)throw accessError;
 const ownedIds=[...new Set((accessRows||[]).map(x=>x.course_id))];
 const hasAccess=ownedIds.includes(course.id);
 if(profile?.role!=="admin"&&!hasAccess)return shell("Course access required","You do not currently have approved access to this course.",'<a class="btn" href="dashboard.html">Back to dashboard</a>');
 const {data:ownedCourses,error:ownedCoursesError}=ownedIds.length?await sb.from("courses").select("id,slug,title,display_order,created_at").in("id",ownedIds).eq("is_published",true).order("display_order"): {data:[],error:null};
 if(ownedCoursesError)throw ownedCoursesError;
 const sequence=(ownedCourses||[]).sort((a,b)=>Number(a.display_order||0)-Number(b.display_order||0)||String(a.created_at||"").localeCompare(String(b.created_at||"")));
 const currentIndex=sequence.findIndex(x=>x.id===course.id);
 const previous=currentIndex>0?sequence[currentIndex-1]:null;
 const {data:completionRows,error:completionError}=await sb.from("student_course_completions").select("course_id,quiz_score,completed_at").eq("student_id",session.user.id);
 if(completionError)throw completionError;
 const completedCourses=new Map((completionRows||[]).map(x=>[x.course_id,x]));
 if(profile?.role!=="admin"&&previous&&!completedCourses.has(previous.id))return shell("Course locked","Fadlan marka hore dhammaystir koorsada kaa horraysa, kuna gudub imtixaankeeda.",'<div class="course-lock-card"><div class="course-lock-icon">🔒</div><h2>'+esc(previous.title)+'</h2><p>Koorsadan waa inay dhammaystirtaa ka hor inta aan koorsadan la furin.</p><a class="btn" href="learning.html#learn/'+encodeURIComponent(previous.slug)+'">Ku noqo koorsadii hore</a></div><a class="text-link" href="dashboard.html">Ku laabo dashboard-ka</a>');
 const {data:lessons,error:lessonError}=await sb.from("lessons")
  .select("id,title,description,video_url,display_order,is_published,course_materials!course_materials_lesson_id_fkey(id,title,file_path,file_type,material_url)")
  .eq("course_id",course.id).eq("is_published",true).order("display_order");
 if(lessonError)throw lessonError;
 const {data:progressRows,error:progressError}=await sb.from("student_lesson_progress").select("lesson_id,completed_at").eq("student_id",session.user.id).eq("course_id",course.id);
 if(progressError)throw progressError;
 const completedLessons=new Set((progressRows||[]).map(x=>x.lesson_id));
 const courseCompletion=completedCourses.get(course.id);
 const lessonHtml=(lessons||[]).map((lesson,index)=>{
  const completed=completedLessons.has(lesson.id),locked=profile?.role!=="admin"&&index>0&&!completedLessons.has(lessons[index-1].id);
  if(locked)return '<article class="student-lesson is-lesson-locked"><div class="student-lesson-heading"><span class="lesson-step">'+String(index+1).padStart(2,"0")+'</span><h3>🔒 '+esc(lesson.title)+'</h3></div><p class="muted">Casharkan waa xiran yahay. Marka hore dhammaystir casharka '+index+'.</p><span class="pill pending">Weli ma furna</span></article>';
  return '<article class="student-lesson"><div class="student-lesson-heading"><span class="lesson-step">'+String(index+1).padStart(2,"0")+'</span><h3>'+esc(lesson.title)+'</h3></div>'+lessonContentMarkup(lesson)+(lesson.video_url?'<iframe class="video" src="'+esc(youtubeEmbed(lesson.video_url))+'" title="'+esc(lesson.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>':'<p class="muted">Muuqaalkan weli lama darin.</p>')+((lesson.course_materials||[]).length?'<div class="student-lesson-materials">'+lesson.course_materials.map(courseMaterialMarkup).join("")+'</div>':'')+'<div class="lesson-completion-row"><span class="lesson-completion-state">'+(completed?'✓ Casharkan waa la dhammaystiray':'Markaad casharka barato, calaamadee inuu dhammaaday.')+'</span><button type="button" class="btn small lesson-complete-btn" data-lesson-id="'+lesson.id+'" data-completed="'+(completed?"true":"false")+'" '+(completed?"disabled":"")+'>'+(completed?"✓ Waa dhammaaday":"Casharka waan dhammaystiray")+'</button></div></article>';
 }).join("");
 let quizMarkup="";
 if(courseCompletion){
  quizMarkup='<section class="course-completion-card" id="courseQuizPanel"><div class="course-completion-icon">🏆</div><span class="eyebrow">KOORSADA WAA LA DHAMMAYSTIRAY</span><h2>Hambalyo!</h2><p>Waxaad koorsadan ku gudubtay imtixaanka adigoo helay '+Number(courseCompletion.quiz_score||0)+'%.</p><a class="btn" href="dashboard.html">Ku noqo koorsooyinka</a></section>';
 }else if(lessons?.length&&completedLessons.size===lessons.length){
  const {data:quizData,error:quizError}=await sb.rpc("get_course_quiz",{p_course_id:course.id});
  if(!quizError)quizMarkup=courseQuizMarkup(quizData,course.id);
  else quizMarkup='<section class="course-quiz-card" id="courseQuizPanel"><h2>Leyliska dhammaadka</h2><p class="muted">'+esc(quizError.message||"Leyliska hadda lama soo rari karin.")+'</p><button class="btn small" id="retryCourseQuiz" type="button">Mar kale isku day</button></section>';
 }
 const total=lessons?.length||0,done=completedLessons.size;
 return shell("Learning page",esc(course.title),
  '<div class="course-hero"><div><span class="pill paid">Paid access</span><h2>'+esc(course.title)+'</h2><p class="muted course-progress-caption">'+done+' / '+total+' cashar ayaa la dhammaystiray</p><div class="course-progress-track"><span style="width:'+(total?Math.round(done/total*100):0)+'%"></span></div></div><a class="btn light" href="dashboard.html">Back to my courses</a></div>'+
  '<div id="learnContent" class="student-lesson-list" data-course-id="'+course.id+'" data-total-lessons="'+total+'">'+(lessonHtml||'<div class="empty">The college has not published lessons for this course yet.</div>')+quizMarkup+'</div>');
}
function courseQuizMarkup(quiz,courseId){
 if(quiz?.completed)return '<section class="course-completion-card" id="courseQuizPanel"><div class="course-completion-icon">🏆</div><span class="eyebrow">KOORSADA WAA LA DHAMMAYSTIRAY</span><h2>Hambalyo!</h2><p>Waxaad horay u dhammaysay koorsadan.</p><a class="btn" href="dashboard.html">Ku noqo koorsooyinka</a></section>';
 const questions=Array.isArray(quiz?.questions)?quiz.questions:[];
 if(!questions.length)return '<section class="course-quiz-card" id="courseQuizPanel"><h2>Leyliska dhammaadka</h2><p class="muted">Su’aalaha leyliska weli lama diyaarin. Fadlan la xiriir maamulka.</p></section>';
 return '<section class="course-quiz-card" id="courseQuizPanel"><div class="course-quiz-top"><span class="eyebrow">TALLAABADA UGU DAMBAYSA</span><span class="quiz-pass-mark">75% si aad u gudubto</span></div><h2>Leyliska dhammaadka koorsada</h2><p class="muted">Ka jawaab su’aalaha hoose. Waxaad u baahan tahay ugu yaraan 75% si koorsada loo dhammaystiro loona furo koorsada xigta.</p><form id="courseQuizForm" data-course-id="'+courseId+'">'+questions.map((q,i)=>'<fieldset class="course-quiz-question"><legend><span>'+(i+1)+'.</span> '+esc(q.question)+'</legend><div class="course-quiz-options">'+q.options.map((option,j)=>'<label><input type="radio" name="'+q.id+'" value="'+j+'" required><span>'+esc(option)+'</span></label>').join("")+'</div></fieldset>').join("")+'<button class="btn" type="submit">Gudbi leyliska</button><div id="courseQuizMessage" aria-live="polite"></div></form></section>';
}
async function loadCourseQuizPanel(courseId){
 const content=$("#learnContent");if(!content||$("#courseQuizPanel"))return;
 const {data,error}=await sb.rpc("get_course_quiz",{p_course_id:courseId});
 if(error){content.insertAdjacentHTML("beforeend",'<section class="course-quiz-card" id="courseQuizPanel"><h2>Leyliska dhammaadka</h2><p class="muted">'+esc(error.message||"Leyliska lama soo rari karin.")+'</p><button class="btn small" id="retryCourseQuiz" type="button">Mar kale isku day</button></section>');bindCourseQuiz();return}
 content.insertAdjacentHTML("beforeend",courseQuizMarkup(data,courseId));bindCourseQuiz();
}
function bindCourseQuiz(){
 const retry=$("#retryCourseQuiz");if(retry)retry.onclick=()=>{const panel=$("#courseQuizPanel");if(panel)panel.remove();loadCourseQuizPanel($("#learnContent")?.dataset.courseId)};
 const form=$("#courseQuizForm");if(!form)return;
 form.onsubmit=async event=>{
  event.preventDefault();const button=form.querySelector('button[type="submit"]');if(button){button.disabled=true;button.textContent="Waa la hubinayaa…"}
  const answers={};for(const field of form.querySelectorAll('input[type="radio"]:checked'))answers[field.name]=Number(field.value);
  try{
   const {data,error}=await sb.rpc("submit_course_quiz",{p_course_id:form.dataset.courseId,p_answers:answers});
   if(error)throw error;
   const message=$("#courseQuizMessage");
   if(data?.passed){form.innerHTML='<div class="course-quiz-result success"><div class="course-completion-icon">🎉</div><h3>Waad gudubtay!</h3><p>Waxaad heshay '+data.score+'%. Koorsadan hadda waa la dhammaystiray, koorsada xigtana waa la furi karaa.</p><a class="btn" href="dashboard.html">Fur dashboard-ka</a></div>'}
   else{if(message)message.innerHTML='<div class="notice error">Waxaad heshay '+Number(data?.score||0)+'%. Waxaa loo baahan yahay 75%. Dib u eeg casharrada kadibna mar kale isku day.</div>';if(button){button.disabled=false;button.textContent="Mar kale gudbi"}}
  }catch(error){const message=$("#courseQuizMessage");if(message)message.innerHTML='<div class="notice error">'+esc(error.message||"Leyliska lama gudbin karin.")+'</div>';if(button){button.disabled=false;button.textContent="Mar kale gudbi"}}
 };
}

function youtubeEmbed(url){try{const u=new URL(url);let id=u.hostname.includes("youtu.be")?u.pathname.slice(1):u.searchParams.get("v");if(!id&&u.pathname.includes("/embed/"))id=u.pathname.split("/embed/")[1];return id?"https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id):""}catch{return""}}

async function teachersPage(){
 const offerings=(courses||[]).map(c=>'<label class="application-choice"><input type="checkbox" name="courses" value="'+esc(c.title)+'"> <span><b>'+esc(c.title)+'</b><small>'+esc(c.level||"Course")+' · '+esc(c.subject||"")+'</small></span></label>').join("");
 return shell("Ku biir macallimiinta Al-Bayaan","Codso inaad noqoto macallin ama tababare ka tirsan madasha waxbarashada.",'<div class="application-hero-grid"><article class="panel application-benefit"><span class="eyebrow">TEACH · INSPIRE · GROW</span><h2>Aqoontaada la wadaag ardayda</h2><p>Al-Bayaan College waxay raadineysaa macallimiin xirfad leh oo diyaar u ah casharro tayo leh, online ama goobta waxbarashada.</p><ul><li>Dooro koorsooyinka iyo heerarka aad awooddo.</li><li>Ku dar shahaadooyinka, khibradda iyo muunad cashar.</li><li>Maamulka ayaa dib u eegaya codsiga ka hor inta aan lagu darin macallimiinta.</li></ul><p class="muted">Codsigu lacag ma laha. Ha soo dirin password, PIN ama xog bangi oo sir ah.</p></article><form id="teacherApplicationForm" class="panel stack application-form"><span class="eyebrow">MACALLIN · CODSI CUSUB</span><h2>Foomka macallinka</h2><p class="muted">Xogta leh * waa waajib. Fadlan geli xog sax ah oo la xaqiijin karo.</p><div class="field"><label>Magaca oo buuxa *</label><input name="full_name" required minlength="2" maxlength="120" autocomplete="name"></div><div class="two"><div class="field"><label>Email / Gmail *</label><input name="email" type="email" required maxlength="180" autocomplete="email"></div><div class="field"><label>Telefoon / WhatsApp *</label><input name="phone" type="tel" required minlength="7" maxlength="30" autocomplete="tel" placeholder="+252…"></div><div class="field"><label>Dalka *</label><input name="country" value="Somalia" required maxlength="80" autocomplete="country-name"></div><div class="field"><label>Magaalada</label><input name="city" maxlength="100" autocomplete="address-level2"></div></div><fieldset class="application-options"><legend>Koorsooyinka aad bixin karto * (dooro hal ama ka badan)</legend><div class="application-choice-grid">'+(offerings||'<p class="muted">Koorsooyinka lama soo rari karin hadda. Fadlan dib u cusboonaysii bogga.</p>')+'</div></fieldset><fieldset class="application-options"><legend>Heerarka aad wax bari karto *</legend><div class="application-inline-options"><label><input type="checkbox" name="levels" value="Beginner"> Beginner</label><label><input type="checkbox" name="levels" value="Intermediate"> Intermediate</label><label><input type="checkbox" name="levels" value="Advanced"> Advanced</label><label><input type="checkbox" name="levels" value="All levels"> Dhammaan heerarka</label></div></fieldset><div class="two"><div class="field"><label>Shahaado / aqoon xirfadeed *</label><input name="qualification" required minlength="2" maxlength="160" placeholder="Tusaale: BA English, TESOL, diploma…"></div><div class="field"><label>Khibradda waxbarid (sano)</label><input name="experience_years" type="number" min="0" max="60" step="1" value="0" required></div><div class="field"><label>Habka waxbaridda *</label><select name="teaching_mode" required><option value="online">Online</option><option value="onsite">Goobta / offline</option><option value="hybrid">Labada hab</option></select></div><div class="field"><label>Waqtiga aad heli karto</label><input name="availability" maxlength="180" placeholder="Tusaale: fiidkii, Sabti–Khamiis…"></div><div class="field"><label>Heerka lacagta aad filayso</label><input name="expected_rate" maxlength="100" placeholder="Tusaale: halkii cashar ama mashruuc"></div><div class="field"><label>Portfolio / profile</label><input name="portfolio_url" type="url" maxlength="500" placeholder="https://…"></div></div><fieldset class="application-options"><legend>Luuqadaha aad wax ku dhigi karto</legend><div class="application-inline-options"><label><input type="checkbox" name="languages" value="English" checked> English</label><label><input type="checkbox" name="languages" value="Somali" checked> Soomaali</label><label><input type="checkbox" name="languages" value="Arabic"> Carabi</label><label><input type="checkbox" name="languages" value="Other"> Luuqad kale</label></div></fieldset><div class="field"><label>Link muunad cashar / muuqaal (ikhtiyaari)</label><input name="sample_video_url" type="url" maxlength="500" placeholder="YouTube unlisted, Google Drive ama portfolio"></div><div class="field"><label>Isbarasho, qaabka waxbaridda iyo khibraddaada *</label><textarea name="biography" required minlength="20" maxlength="2500" rows="5" placeholder="Sharax sida aad casharrada u diyaarinayso, nooca ardayda aad wax bari karto, iyo waxa kaa dhigaya macallin ku habboon…"></textarea></div><div class="application-honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></div><button class="btn" type="submit">Gudbi codsiga macallinnimo</button><div id="teacherApplicationMessage" aria-live="polite"></div><p class="muted application-footnote">Markaad gudbiso, codsiga waxaa dib u eegaya maamulka. Oggolaanshaha macallinnimo, qiimaha iyo heshiiska shaqada waxaa lagu xaqiijin doonaa qoraal ahaan.</p></form></div>');
}
async function sharesPage(){
 return shell("Shares & Maalgashi","U muuji xiisahaaga inaad taageerto kobaca Al-Bayaan College.",'<div class="application-hero-grid"><article class="panel application-benefit investment-benefit"><span class="eyebrow">PARTNERSHIP · GROWTH · EDUCATION</span><h2>Maalgashi ku jihaysan waxbarashada</h2><p>Foomkan waxaa loogu talagalay dadka ama hay’adaha doonaya inay kala hadlaan Al-Bayaan fursado iskaashi ama maalgashi oo suuragal ah.</p><div class="investment-pillars"><div><b>01</b><span>Ballaarinta koorsooyinka iyo manhajka</span></div><div><b>02</b><span>Teknoolojiyadda iyo madasha online-ka</span></div><div><b>03</b><span>Wax-soo-saarka casharrada iyo macallimiinta</span></div><div><b>04</b><span>Deeqaha waxbarasho iyo gaarsiinta ardayda</span></div></div><div class="notice">Foomkani waa muujin xiise oo keliya; ma aha dalab maalgashi, heshiis saamiyo, ama ballanqaad faa’iido. Shuruud kasta waxay u baahan tahay qiimeyn, heshiis rasmi ah iyo hubin sharci.</div></article><form id="shareApplicationForm" class="panel stack application-form"><span class="eyebrow">INVESTOR RELATIONS</span><h2>Diiwaangelinta maalgashadaha</h2><p class="muted">Nala wadaag xogta xiriirka iyo nooca iskaashiga aad xiisaynayso.</p><div class="field"><label>Magaca oo buuxa *</label><input name="full_name" required minlength="2" maxlength="120" autocomplete="name"></div><div class="two"><div class="field"><label>Email / Gmail *</label><input name="email" type="email" required maxlength="180" autocomplete="email"></div><div class="field"><label>Telefoon / WhatsApp *</label><input name="phone" type="tel" required minlength="7" maxlength="30" autocomplete="tel" placeholder="+252…"></div><div class="field"><label>Dalka *</label><input name="country" value="Somalia" required maxlength="80" autocomplete="country-name"></div><div class="field"><label>Magaalada</label><input name="city" maxlength="100" autocomplete="address-level2"></div></div><div class="field"><label>Shirkad / hay’ad (ikhtiyaari)</label><input name="organization" maxlength="180" placeholder="Magaca shirkadda ama hay’adda"></div><div class="two"><div class="field"><label>Nooca maalgashadaha *</label><select name="investor_type" required><option value="">Dooro</option><option value="individual">Qof gaar ah</option><option value="business">Ganacsi / shirkad</option><option value="institution">Hay’ad</option><option value="diaspora">Qurbajoog</option><option value="other">Nooc kale</option></select></div><div class="field"><label>Miisaaniyadda aad ka wada hadli karto *</label><select name="investment_range" required><option value="">Dooro qiyaas</option><option value="under_1000">Ka yar $1,000</option><option value="1000_5000">$1,000–$5,000</option><option value="5000_10000">$5,000–$10,000</option><option value="10000_25000">$10,000–$25,000</option><option value="25000_plus">$25,000+</option><option value="discuss">Waxaan rabaa inaan marka hore wada hadalno</option></select></div><div class="field"><label>Goorta aad rabto inaad bilowdo *</label><select name="timeline" required><option value="exploring">Weli waan sahaminayaa</option><option value="0_3_months">0–3 bilood</option><option value="3_6_months">3–6 bilood</option><option value="6_12_months">6–12 bilood</option></select></div><div class="field"><label>Khibrad maalgashi (ikhtiyaari)</label><select name="experience"><option value="">Dooro</option><option value="new">Markii iigu horreysay</option><option value="some">Wax yar ayaan khibrad u leeyahay</option><option value="experienced">Khibrad ayaan leeyahay</option></select></div></div><fieldset class="application-options"><legend>Meelaha aad xiisaynayso * (dooro ugu yaraan hal)</legend><div class="application-choice-grid"><label class="application-choice"><input type="checkbox" name="investment_interest" value="course_production"><span><b>Casharro iyo manhaj</b><small>Duubis, macallimiin iyo koorsooyin cusub</small></span></label><label class="application-choice"><input type="checkbox" name="investment_interest" value="technology"><span><b>Teknoolojiyadda</b><small>Website, mobile learning iyo qalab waxbarasho</small></span></label><label class="application-choice"><input type="checkbox" name="investment_interest" value="marketing"><span><b>Koritaanka iyo suuq-geynta</b><small>Gaarsiinta ardayda iyo kobcinta adeegga</small></span></label><label class="application-choice"><input type="checkbox" name="investment_interest" value="scholarships"><span><b>Deeqaha waxbarasho</b><small>Taageeridda ardayda u baahan fursado</small></span></label><label class="application-choice"><input type="checkbox" name="investment_interest" value="operations"><span><b>Hawlgalka iyo ballaarinta</b><small>Shaqaale, adeegyo iyo hawlgal</small></span></label><label class="application-choice"><input type="checkbox" name="investment_interest" value="other"><span><b>Mid kale</b><small>Fikrad ama iskaashi kale</small></span></label></div></fieldset><div class="field"><label>Faahfaahin ku saabsan xiisahaaga iyo fikradda iskaashiga *</label><textarea name="message" required minlength="20" maxlength="2500" rows="5" placeholder="Maxaad jeclaan lahayd inaad taageerto? Ma leedahay waayo-aragnimo, fikrad ama nooc iskaashi oo gaar ah?"></textarea></div><label class="application-terms"><input type="checkbox" name="source_of_funds_confirmed"> Waxaan xaqiijinayaa in lacag kasta oo mustaqbalka laga wada hadlo ay ka iman doonto ilo sharci ah. (ikhtiyaari hadda; waxaa dib loo xaqiijin karaa marka loo baahdo)</label><label class="application-terms"><input type="checkbox" name="terms_accepted" required><span>Waan fahmay in tani tahay codsi xiriir oo keliya, aanay ahayn heshiis maalgashi ama ballanqaad faa’iido. Waxaan oggolahay in Al-Bayaan ila soo xiriirto si looga wada hadlo codsigayga. *</span></label><div class="application-honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></div><button class="btn" type="submit">Gudbi xiisaha maalgashi</button><div id="shareApplicationMessage" aria-live="polite"></div><p class="muted application-footnote">Xogta codsiga waxaa heli kara oo keliya maamulka loo oggolaaday. Ha soo dirin xog sir ah, PIN, password ama faahfaahin kaar bangi.</p></form></div>');
}

async function affiliatePage(){
 if(!session)return shell("Affiliate Program","Codsi iskaashi oo dhammaystiran.","<div class=\"affiliate-register-layout\">\n<div class=\"affiliate-register-intro\"><span class=\"eyebrow\">AL-BAYAAN COLLEGE · PARTNER PROGRAM</span><h2>Ku biir Affiliate Program</h2><p>Codsigan wuxuu maamulka ka caawinayaa inay fahmaan cidda aad tahay, dadka aad gaarto iyo sida aad u xayeysiin doonto koorsooyinka.</p><ul><li>Akkoon affiliate oo ka duwan akoon arday</li><li>Codsi ay maamulka dib u eegaan</li><li>Referral link iyo dashboard marka lagu aqbalo</li><li>Dooro habka komishanka laguugu soo dirayo</li></ul><p class=\"muted\">Ha gelin PIN, password-ka mobile money ama xog sir ah oo lacagtaada ah.</p></div>\n<form id=\"affiliateRegisterForm\" class=\"panel stack affiliate-register-form\"><h2>Affiliate partner application</h2>\n<p class=\"muted\">QAYBTA 1 · XOGTAADA</p>\n<div class=\"field\"><label>Magaca oo buuxa *</label><input name=\"name\" required minlength=\"2\" maxlength=\"100\" autocomplete=\"name\"></div>\n<div class=\"field\"><label>Email / Gmail *</label><input name=\"email\" type=\"email\" required maxlength=\"150\" autocomplete=\"email\" autocapitalize=\"none\"></div>\n<div class=\"field\"><label>Telefoon / WhatsApp *</label><input name=\"phone\" type=\"tel\" required minlength=\"7\" maxlength=\"25\" autocomplete=\"tel\" placeholder=\"+252…\"></div>\n<div class=\"field\"><label>Dalka aad joogto *</label><input name=\"country\" required maxlength=\"80\" autocomplete=\"country-name\" placeholder=\"Somalia\"></div>\n<div class=\"field\"><label>Magaalada (ikhtiyaari)</label><input name=\"city\" maxlength=\"100\" autocomplete=\"address-level2\"></div>\n<div class=\"field\"><label>Noocaaga / doorkaaga *</label><select name=\"affiliate_type\" required><option value=\"\">Dooro</option><option value=\"content_creator\">Content creator / influencer</option><option value=\"teacher\">Macalin / educator</option><option value=\"student_referrer\">Arday ama qof dadka u gudbiya</option><option value=\"community_leader\">Maamule community / group</option><option value=\"business\">Ganacsi ama hay'ad</option><option value=\"other\">Mid kale</option></select></div>\n<div class=\"affiliate-form-divider\"></div><p class=\"muted\">QAYBTA 2 · WEBSITE, SOCIAL MEDIA IYO DADKA AAD GAARTO</p>\n<div class=\"field\"><label>Website / blog / portfolio (ikhtiyaari)</label><input name=\"website_url\" type=\"url\" maxlength=\"300\" placeholder=\"https://…\"></div>\n<div class=\"field\"><label>YouTube channel (ikhtiyaari)</label><input name=\"social_youtube\" type=\"url\" maxlength=\"300\" placeholder=\"https://youtube.com/@…\"></div>\n<div class=\"field\"><label>Facebook page / profile (ikhtiyaari)</label><input name=\"social_facebook\" type=\"url\" maxlength=\"300\" placeholder=\"https://facebook.com/…\"></div>\n<div class=\"field\"><label>TikTok profile (ikhtiyaari)</label><input name=\"social_tiktok\" type=\"url\" maxlength=\"300\" placeholder=\"https://tiktok.com/@…\"></div>\n<div class=\"field\"><label>Instagram profile (ikhtiyaari)</label><input name=\"social_instagram\" type=\"url\" maxlength=\"300\" placeholder=\"https://instagram.com/…\"></div>\n<div class=\"field\"><label>WhatsApp community / Telegram link (ikhtiyaari)</label><input name=\"social_community\" type=\"url\" maxlength=\"300\" placeholder=\"Link haddii uu jiro\"></div>\n<div class=\"field\"><label>Qiyaasta dadka aad gaarto bishii *</label><select name=\"audience_size\" required><option value=\"\">Dooro qiyaasta</option><option value=\"under_100\">Ka yar 100</option><option value=\"100_500\">100–500</option><option value=\"501_2000\">501–2,000</option><option value=\"2001_10000\">2,001–10,000</option><option value=\"10000_plus\">In ka badan 10,000</option></select></div>\n<fieldset class=\"affiliate-methods\"><legend>Halkee ayaad ku xayeysiin doontaa? * Dooro ugu yaraan hal</legend><label><input type=\"checkbox\" name=\"promotion_methods\" value=\"whatsapp\"> WhatsApp groups / status</label><label><input type=\"checkbox\" name=\"promotion_methods\" value=\"facebook\"> Facebook</label><label><input type=\"checkbox\" name=\"promotion_methods\" value=\"youtube\"> YouTube / muuqaal casharro</label><label><input type=\"checkbox\" name=\"promotion_methods\" value=\"tiktok_instagram\"> TikTok / Instagram</label><label><input type=\"checkbox\" name=\"promotion_methods\" value=\"website_blog\"> Website / blog</label><label><input type=\"checkbox\" name=\"promotion_methods\" value=\"email\"> Email / newsletter</label><label><input type=\"checkbox\" name=\"promotion_methods\" value=\"offline\"> Iskuul ama xiriir toos ah</label><label><input type=\"checkbox\" name=\"promotion_methods\" value=\"other\"> Hab kale</label></fieldset>\n<div class=\"field\"><label>Yaa ah dadka aad rabto inaad gaarto? *</label><textarea name=\"audience_description\" required minlength=\"10\" maxlength=\"1200\" rows=\"3\" placeholder=\"Tusaale: ardayda Qur'aanka, waalidiinta, dadka baranaya luqadaha…\"></textarea></div>\n<div class=\"affiliate-form-divider\"></div><p class=\"muted\">QAYBTA 3 · KHIBRADO IYO QORSHE</p>\n<div class=\"field\"><label>Khibradda suuq-geynta *</label><select name=\"experience_level\" required><option value=\"beginner\">Bilow ah — markii iigu horreysay</option><option value=\"some_experience\">Wax yar ayaan khibrad u leeyahay</option><option value=\"experienced\">Khibrad ayaan leeyahay</option></select></div>\n<div class=\"field\"><label>Khibrad dheeraad ah (ikhtiyaari)</label><textarea name=\"experience_details\" maxlength=\"1200\" rows=\"3\" placeholder=\"Content, kooxo, ganacsi ama wax aad hore u xayeysiisay…\"></textarea></div>\n<div class=\"field\"><label>Sidee ayaad arday ugu keeni doontaa Al-Bayaan? *</label><textarea name=\"referral_plan\" required minlength=\"15\" maxlength=\"1500\" rows=\"4\" placeholder=\"Sharax qorshahaaga xayeysiinta iyo dadka aad gaarto…\"></textarea></div>\n<div class=\"affiliate-form-divider\"></div><p class=\"muted\">QAYBTA 4 · KOMISHAN IYO SHURUUDO</p>\n<div class=\"field\"><label>Habka lacag-qaadashada aad doorbidayso *</label><select name=\"payout_method\" required><option value=\"\">Dooro habka</option><option value=\"evc_plus\">EVC Plus</option><option value=\"zaad\">ZAAD</option><option value=\"edahab\">eDahab</option><option value=\"bank_transfer\">Bank transfer</option><option value=\"paypal\">PayPal (haddii kuu shaqeeyo)</option><option value=\"other\">Hab kale / weli ma go'aansan</option></select></div>\n<div class=\"field\"><label>Magaca ku qoran akoonka lacag-qaadashada (ikhtiyaari)</label><input name=\"payout_account_name\" maxlength=\"100\" placeholder=\"Magaca qofka lacagta qaadanaya\"></div>\n<p class=\"muted\">Lambarka lacag-qaadashada waxaa la codsan karaa marka lagu aqbalo. Ha wadaagin PIN ama password.</p>\n<label class=\"affiliate-terms\"><input type=\"checkbox\" name=\"terms_accepted\" required><span>Waxaan xaqiijinayaa in xogtaydu sax tahay, waanan fahmayaa in codsiga la qiimaynayo. Ma adeegsan doono spam, xog been ah ama xayeysiis marin-habaabin ah. *</span></label>\n<div class=\"field\"><label>Password (ugu yaraan 8 xaraf) *</label><input name=\"password\" type=\"password\" required minlength=\"8\" maxlength=\"128\" autocomplete=\"new-password\"></div>\n<div class=\"field\"><label>Xaqiiji password-ka *</label><input name=\"confirm\" type=\"password\" required minlength=\"8\" maxlength=\"128\" autocomplete=\"new-password\"></div>\n<button class=\"btn\" type=\"submit\">Gudbi codsiga Affiliate</button><div id=\"affiliateRegisterMessage\" aria-live=\"polite\"></div><p class=\"muted\">Akoon affiliate hore u leh? <a href=\"login.html\">Soo gal</a>.</p>\n</form></div>");
 if(profile?.role!=="affiliate")return shell("Affiliate Program","Affiliate-ku wuxuu leeyahay diiwaangelin gaar ah.",'<div class="panel"><p>Waxaad hadda ku jirtaa akoon arday. Ka bax akoonkan si aad u codsato Affiliate Program.</p><button class="btn" id="switchAffiliateAccount" type="button">Ka bax oo codso Affiliate</button></div>');
 const fullName=esc(profile?.full_name||session.user.user_metadata?.full_name||session.user.email||"Affiliate"),status=profile?.account_status||"pending";
 if(status==="pending")return shell("Affiliate Application","Codsigaaga waa la helay.",'<div class="panel affiliate-status-card"><span class="pill pending">PENDING REVIEW</span><h2>Waan ku salaamay, '+fullName+'</h2><p>Codsigaaga oo faahfaahsan wuxuu sugayaa dib-u-eegista maamulka. Dashboard-kan ayaad kala socon kartaa xaaladdiisa.</p><button class="btn light" id="refreshAffiliateStatus" type="button">Hubi xaaladda</button><button class="btn" id="affiliateLogout" type="button">Ka bax</button></div>');
 if(status==="rejected")return shell("Affiliate Application","Codsigaaga waa la dib u eegay.",'<div class="panel affiliate-status-card"><span class="pill pending">NOT APPROVED</span><h2>Waan ku salaamay, '+fullName+'</h2><p>Codsigaaga affiliate hadda lama aqbalin. La xiriir maamulka haddii aad rabto faahfaahin.</p><a class="btn" href="https://wa.me/252656042512?text=Affiliate%20application%20review" target="_blank" rel="noopener noreferrer">La xiriir maamulka</a><button class="btn light" id="affiliateLogout" type="button">Ka bax</button></div>');
 return shell("Affiliate Dashboard","Ku soo dhowow barnaamijka iskaashatada Al-Bayaan College.",'<div class="affiliate-welcome"><div><span class="eyebrow">YOUR AFFILIATE WORKSPACE</span><h2>Ku soo dhowow, '+fullName+'</h2><p>Codsigaaga waa la aqbalay. Halkan ayaad ka maamuli kartaa referral link-gaaga iyo komishanka.</p></div><span class="pill active">APPROVED</span></div><div id="affiliateApp"><div class="loader" role="status">Loading your affiliate dashboard…</div></div>');
}
async function loadAffiliateDashboard(){
 const area=$("#affiliateApp");if(!area||!session)return;
 const {data:dash,error}=await sb.rpc("get_affiliate_dashboard");if(error)throw error;
 if(!dash?.joined){area.innerHTML='<div class="panel affiliate-join"><div class="affiliate-icon">↗</div><h2>Setting up your affiliate workspace</h2><p>Codsigaaga waa la aqbalay. Waxaa la diyaarinayaa referral link-gaaga.</p><div id="affiliateMessage" aria-live="polite"></div></div>';try{const {error}=await sb.rpc("create_affiliate_account");if(error)throw error;return await loadAffiliateDashboard()}catch(e){const m=$("#affiliateMessage");if(m)m.innerHTML=msg(e.message||"Unable to set up affiliate account.","error");return}}
 const [{data:refs,error:refsError},{data:comm,error:commError},{data:settings,error:settingsError}]=await Promise.all([sb.from("affiliate_referrals").select("id,referred_user_id,status,created_at,converted_at").eq("affiliate_user_id",session.user.id).order("created_at",{ascending:false}).limit(100),sb.from("affiliate_commissions").select("id,sale_amount,commission_rate,commission_amount,currency,status,created_at,paid_at").eq("affiliate_user_id",session.user.id).order("created_at",{ascending:false}).limit(100),sb.from("affiliate_settings").select("commission_rate,cookie_days").eq("id",true).maybeSingle()]);if(refsError)throw refsError;if(commError)throw commError;if(settingsError)throw settingsError;
 const link=location.origin+"/courses.html?ref="+encodeURIComponent(dash.referral_code);
 area.innerHTML='<div class="affiliate-dashboard"><div class="affiliate-link-panel"><div><span class="eyebrow">YOUR PERSONAL REFERRAL LINK</span><h2>Share and earn</h2><p>Commission rate: <strong>'+Number(dash.commission_rate||settings?.commission_rate||10)+'%</strong> · Referral attribution window: '+Number(settings?.cookie_days||30)+' days.</p></div><div class="affiliate-share-row"><input id="affiliateLinkInput" readonly value="'+esc(link)+'" aria-label="Your referral link"><button type="button" class="btn" id="copyAffiliateLink">Copy link</button></div><div class="affiliate-code-row"><span>YOUR REFERRAL CODE</span><strong id="affiliateReferralCode">'+esc(dash.referral_code)+'</strong><button type="button" class="btn light small" id="copyAffiliateCode">Copy code</button></div><p id="affiliateMessage" aria-live="polite"></p></div><div class="affiliate-stat-grid"><article class="affiliate-stat"><span>Link clicks</span><strong>'+Number(dash.clicks||0)+'</strong></article><article class="affiliate-stat"><span>Referred accounts</span><strong>'+Number(dash.referrals||0)+'</strong></article><article class="affiliate-stat"><span>Commission earned</span><strong>'+money(dash.commission_total||0)+'</strong></article><article class="affiliate-stat"><span>Paid out</span><strong>'+money(dash.paid_total||0)+'</strong></article><article class="affiliate-stat"><span>Awaiting payout</span><strong>'+money(dash.pending_total||0)+'</strong></article></div><section class="panel affiliate-table-panel"><h2>Your referrals</h2>'+(refs?.length?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Referral</th><th>Status</th></tr></thead><tbody>'+refs.map(r=>'<tr><td>'+date(r.created_at)+'</td><td>Student •••'+esc(String(r.referred_user_id).slice(-5))+'</td><td><span class="pill '+(r.status==="converted"?"active":"pending")+'">'+(r.status==="converted"?"Converted":"Registered")+'</span></td></tr>').join("")+'</tbody></table></div>':'<p class="muted">No referrals yet. Share your link to get started.</p>')+'</section><section class="panel affiliate-table-panel"><h2>Commission history</h2>'+(comm?.length?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Sale</th><th>Commission</th><th>Status</th></tr></thead><tbody>'+comm.map(c=>'<tr><td>'+date(c.created_at)+'</td><td>'+money(c.sale_amount)+'</td><td>'+money(c.commission_amount)+' <small>('+Number(c.commission_rate)+'%)</small></td><td><span class="pill '+(c.status==="paid"?"active":c.status==="rejected"?"pending":"")+'">'+esc(c.status)+'</span></td></tr>').join("")+'</tbody></table></div>':'<p class="muted">Commissions appear here after a referred student’s payment is approved.</p>')+'</section><div class="notice">Komishanka wuxuu marka hore noqonayaa pending. Maamulka ayaa hubinaya oo calaamadinaya lacagaha la bixiyey. Ha samayn xayeysiis marin-habaabin ah, hana iskaa u iibsan adigoo adeegsanaya link-gaaga.</div></div>';const copy=$("#copyAffiliateLink");if(copy)copy.onclick=async()=>{try{await navigator.clipboard.writeText(link);$("#affiliateMessage").innerHTML=msg("Referral link copied!","success")}catch{$("#affiliateLinkInput").select();$("#affiliateMessage").innerHTML=msg("Select and copy your referral link.","info")}};const copyCode=$("#copyAffiliateCode");if(copyCode)copyCode.onclick=async()=>{try{await navigator.clipboard.writeText(dash.referral_code);$("#affiliateMessage").innerHTML=msg("Referral code copied!","success")}catch{const range=document.createRange();range.selectNodeContents($("#affiliateReferralCode"));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);$("#affiliateMessage").innerHTML=msg("Select and copy your referral code.","info")}};
}
async function resetPage(){return shell("Password assistance","For account security, password resets are handled by the college administrator.",'<div class="panel" style="max-width:480px;margin:auto"><p class="muted">Please contact the college administrator and provide your username. The administrator can issue a temporary password after verifying your identity.</p><a class="btn" href="login.html">Back to sign in</a></div>')}

async function bootstrapPage(){if(!session){go("login");return}const {data:ready,error}=await sb.rpc("admin_bootstrap_available");if(error)return shell("Administrator setup","",msg("Bootstrap is currently unavailable: "+error.message,"error"));if(!ready)return shell("Administrator setup","The one-time bootstrap is closed. An administrator already exists or the bootstrap was used.",'<a class="btn" href="login.html">Return to sign in</a>');return shell("First administrator setup","Create the first and only administrator account. Sign in with the account you want to own the academy platform.",'<div class="panel" style="max-width:530px;margin:auto"><div class="notice">This is a one-time setup. After a successful activation, this code cannot be used again.</div><p class="muted">Signed in as <b>'+esc(profile?.username||"Administrator")+'</b></p><form id="bootstrapForm" class="stack"><div class="field"><label>Private one-time bootstrap code</label><input type="password" name="code" autocomplete="off" required minlength="30"></div><button class="btn">Activate first administrator</button><div id="bootstrapMsg"></div></form></div>')}
function adminPageMeta(tab){
 const pages={
  overview:["Overview","Your college administration at a glance."],
  "course-content":["Course Content","Create courses and manage each course’s lessons and learning links or PDFs."],
  packages:["Packages","Manage packages and the courses included in each offer."],
  students:["Students","Search and manage approved student accounts."],
  "account-requests":["Account Requests","Review new student registrations before approving their accounts."],
  payments:["Payments","Review submitted payments and manage payment decisions."],
  announcements:["Announcements","Publish short updates students can open from their notification bell."],
  website:["Website","Update the public college homepage in English and Somali."],
  settings:["Settings","Manage payment account details and your administrator password."],
  "activity-history":["Activity History","Review recorded administrator actions across the LMS."],
  "affiliates":["Affiliate Program","Review commissions, mark payouts, and set the commission rate."],
  teachers:["Teacher applications","Review instructor applications, qualifications, subjects, and teaching samples."],
  shares:["Investor / Shares applications","Review prospective investor interest, budget ranges, and contact details."],
  "support-chat":["Student Support Chat","Reply directly to students inside the website."]
 };
 return pages[tab]||pages.overview;
}
function hasUnsavedCourseChanges(){
 const panel=$("#courseEditorPanel"),create=$("#newCourseForm");
 return !!((panel&&panel.querySelector('form[data-dirty="true"]'))||(create&&!create.hidden)||(create&&create.dataset.dirty==="true"));
}
function clearCourseEditor(){
 activeCourseId=null;
 courseEditorRequest++;
 const panel=$("#courseEditorPanel");
 if(panel){panel.hidden=true;panel.innerHTML="";}
 $$(".open-course-content").forEach(b=>b.classList.remove("active"));
}
async function adminPage(){
 if(!session){go("login");return ""}
 if(profile?.role!=="admin")return shell("Admin dashboard","Administrator access is required.",msg("This account does not have administrator permissions.","error"));
 const groups=[
  {label:"",items:[["overview","Overview"]]},
  {label:"Learning",items:[["course-content","Course Content"],["packages","Packages"]]},
  {label:"Students",items:[["students","Students"],["account-requests","Account Requests"]]},
  {label:"Finance",items:[["payments","Payments"],["affiliates","Affiliates"],["shares","Investor / Shares"]]},
  {label:"People",items:[["teachers","Teacher Applications"]]},
  {label:"Communication",items:[["announcements","Announcements"],["support-chat","Student Support Chat"]]},
  {label:"Website",items:[["website","Website"]]},
  {label:"System",items:[["settings","Settings"],["activity-history","Activity History"]]}
 ];
 const meta=adminPageMeta(currentTab);
 const nav=groups.map(group=>'<div class="admin-nav-group">'+(group.label?'<div class="admin-nav-caption">'+group.label+'</div>':"")+
  group.items.map(([key,label])=>'<button type="button" class="admin-nav-btn '+(currentTab===key?"active":"")+'" data-tab="'+key+'" '+(currentTab===key?'aria-current="page"':"")+'><span>'+label+'</span></button>').join("")+'</div>').join("");
 return '<section class="admin-page"><div class="admin-layout"><aside class="admin-sidebar"><div class="admin-sidebar-top"><span class="admin-workspace-mark" aria-hidden="true">AB</span><div><span class="admin-sidebar-kicker">AL-BAYAAN COLLEGE</span><strong>Administration</strong><small>College workspace</small></div></div><nav class="admin-nav" aria-label="Administrator sections">'+nav+'</nav><div class="admin-sidebar-foot"><span class="admin-role-mark">A</span><span><b>Administrator</b><small>Full access</small></span></div></aside><section class="admin-main"><header class="admin-main-head"><div><h1 id="adminPageTitle">'+meta[0]+'</h1><p id="adminPageDescription">'+meta[1]+'</p></div><a class="admin-site-link" href="index.html" target="_blank" rel="noopener noreferrer">View college site <span aria-hidden="true">↗</span></a></header><div id="adminArea"><div class="loader" role="status">Loading '+esc(meta[0])+'…</div></div></section></div></section>';
}

async function loadAdmin(){const area=$("#adminArea");if(!area)return;area.innerHTML='<div class="loader" role="status">Loading '+esc(currentTab)+'…</div>';try{if(currentTab==="overview"){
 const [{count:courseCount,error:courseError},{count:studentCount,error:studentError},{count:pendingPaymentCount,error:paymentError},{count:activeEntitlementCount,error:entitlementError},{count:pendingAffiliateCount,error:affiliateError}]=await Promise.all([
  sb.from("courses").select("id",{count:"exact",head:true}).eq("is_published",true),
  sb.from("profiles").select("id",{count:"exact",head:true}).eq("role","student"),
  sb.from("payment_requests").select("id",{count:"exact",head:true}).eq("status","pending"),
  sb.from("course_entitlements").select("id",{count:"exact",head:true}).eq("status","active"),
  sb.from("affiliate_applications").select("id",{count:"exact",head:true}).eq("status","pending")
 ]);
 const queryError=courseError||studentError||paymentError||entitlementError||affiliateError;
 if(queryError)throw queryError;
 area.innerHTML='<div class="admin-overview"><div class="admin-overview-heading"><div><h2>College at a glance</h2><p>Live totals from your learning platform.</p></div><span class="admin-live-label"><i aria-hidden="true"></i>Live data</span></div><div class="statgrid admin-statgrid"><article class="stat admin-stat"><span class="admin-stat-label">Published courses</span><b>'+(courseCount||0)+'</b><small>Available in the course catalogue</small></article><article class="stat admin-stat"><span class="admin-stat-label">Student accounts</span><b>'+(studentCount||0)+'</b><small>Registered student profiles</small></article><article class="stat admin-stat admin-stat-pending"><span class="admin-stat-label">Pending payments</span><b>'+(pendingPaymentCount||0)+'</b><small>Requests awaiting review</small></article><article class="stat admin-stat admin-stat-pending"><span class="admin-stat-label">Affiliate applications</span><b>'+(pendingAffiliateCount||0)+'</b><small>Waiting for your review</small><button type="button" class="admin-quick-link" data-tab="affiliates" data-label="Affiliates">Review applications →</button></article><article class="stat admin-stat"><span class="admin-stat-label">Active enrollments</span><b>'+(activeEntitlementCount||0)+'</b><small>Approved course entitlements</small></article></div><div class="admin-overview-grid"><section class="admin-overview-panel admin-payment-panel"><div class="admin-overview-panel-head"><div><span class="admin-panel-kicker">PAYMENTS</span><h3>Payment review</h3></div><span class="admin-queue-count">'+(pendingPaymentCount||0)+' pending</span></div><div class="admin-payment-summary"><strong>'+(pendingPaymentCount||0)+'</strong><div><h4>'+(pendingPaymentCount?"Requests need your attention":"You are all caught up")+'</h4><p>'+(pendingPaymentCount?"Review each payment reference and proof before approving a student’s course access.":"There are no payment requests waiting for review right now.")+'</p></div></div><button type="button" class="btn admin-primary-action admin-quick-link" data-tab="payments" data-label="Payments">Open payment requests <span aria-hidden="true">→</span></button></section><section class="admin-overview-panel admin-workflow-panel"><span class="admin-panel-kicker">IMPORTANT WORKFLOW</span><h3>Approval is not enrollment</h3><p>Approving a student account does not grant access to every course. Review the student’s course request and payment separately, then approve the relevant enrollment.</p><div class="admin-workflow-rule"><span aria-hidden="true">01</span><span>Approve the student account</span></div><div class="admin-workflow-rule"><span aria-hidden="true">02</span><span>Review payment and course request</span></div><div class="admin-workflow-rule"><span aria-hidden="true">03</span><span>Approve the course entitlement</span></div></section></div><section class="admin-quick-access"><div><h3>Quick access</h3><p>Jump straight to a common task.</p></div><div class="admin-quick-links"><button type="button" class="admin-quick-link" data-tab="affiliates" data-label="Affiliates"><span><b>Review affiliate applications</b><small>'+(pendingAffiliateCount||0)+' waiting for admin review</small></span><span aria-hidden="true">→</span></button><button type="button" class="admin-quick-link" data-tab="students" data-label="Students"><span><b>Manage students</b><small>Review accounts and course access</small></span><span aria-hidden="true">→</span></button><button type="button" class="admin-quick-link" data-tab="course-content" data-label="Course Content"><span><b>Course Content</b><small>Manage courses and lessons</small></span><span aria-hidden="true">→</span></button><button type="button" class="admin-quick-link" data-tab="website" data-label="Website"><span><b>Update website</b><small>Edit the public college homepage</small></span><span aria-hidden="true">→</span></button></div></section></div>'
}
if(currentTab==="payments"){
 const {data,error}=await sb.from("payment_requests").select("*,student:profiles!payment_requests_student_id_fkey(full_name,username),reviewer:profiles!payment_requests_reviewed_by_fkey(full_name,username),payment_methods(display_name)").order("submitted_at",{ascending:false});
 if(error)throw error;
 area.innerHTML='<div class="tablewrap"><table class="table"><thead><tr><th>Student</th><th>Offering</th><th>Amount</th><th>Method</th><th>Reference</th><th>Proof</th><th>Status</th><th>Review</th></tr></thead><tbody>'+
 (data||[]).map(p=>{const proof=p.proof_file_path?'<div class="actions"><button class="btn light small proof" data-path="'+esc(p.proof_file_path)+'">View</button>'+(["approved","rejected"].includes(String(p.status||"").trim().toLowerCase())?'<button class="btn danger small delete-proof" data-id="'+p.id+'" data-path="'+esc(p.proof_file_path)+'">Delete photo</button>':"")+'</div>':'<span class="muted">Photo removed</span>';return '<tr><td>'+esc(p.student?.full_name||p.student?.username||p.student_id)+'</td><td>'+esc(courses.find(c=>c.id===p.course_id)?.title||packages.find(x=>x.id===p.package_id)?.name||"")+'</td><td>'+money(p.amount)+'</td><td>'+esc(p.payment_methods?.display_name||"")+'</td><td>'+esc(p.transaction_reference)+'</td><td>'+proof+'</td><td><span class="pill '+esc(p.status)+'">'+esc(p.status)+'</span></td><td>'+(p.status==="pending"?'<div class="actions"><button class="btn small approve" data-id="'+p.id+'">Approve</button><button class="btn danger small reject" data-id="'+p.id+'">Reject</button></div>':'—')+'</td></tr>'}).join("")+'</tbody></table></div><p class="muted" style="margin-top:12px">Payment records remain in the system after a reviewed screenshot is deleted.</p>';
}
if(currentTab==="course-content"){await renderCourseContentAdmin(area)}


if(currentTab==="students")await loadStudentAdminPage(area,false);
if(currentTab==="account-requests")await loadStudentAdminPage(area,true);
if(currentTab==="packages"){const [{data:dbPackages,error:packageError},{data:pcs,error:mapError}]=await Promise.all([sb.from("packages").select("*").order("display_order"),sb.from("package_courses").select("package_id,course_id")]);if(packageError||mapError)throw packageError||mapError;area.innerHTML='<div class="grid">'+(dbPackages||[]).map(p=>'<div class="package"><h3>'+esc(p.name)+'</h3><div class="field"><label>Package name</label><input class="package-name" data-id="'+p.id+'" value="'+esc(p.name)+'"></div><div class="field"><label>Price (USD)</label><input class="package-price" data-id="'+p.id+'" type="number" min="0.01" step="0.01" value="'+p.price+'"></div><div class="field"><label>Description</label><textarea class="package-description" data-id="'+p.id+'" rows="2">'+esc(p.description||"")+'</textarea></div><div class="field"><label>Included courses</label><select class="package-courses" multiple size="6" data-id="'+p.id+'">'+courses.map(c=>'<option value="'+c.id+'" '+((pcs||[]).some(x=>x.package_id===p.id&&x.course_id===c.id)?"selected":"")+'>'+esc(c.title)+'</option>').join("")+'</select></div><button class="btn save-package" data-id="'+p.id+'">Save package</button></div>').join("")+'</div><p class="muted" style="margin-top:12px">Package names, prices, descriptions and included courses are managed here. Public package pages render immediately and refresh these values in the background.</p>'}

if(currentTab==="announcements")await renderAnnouncementsAdmin(area);
if(currentTab==="activity-history")await renderActivityHistory(area);
 if(currentTab==="affiliates")await renderAffiliateAdmin(area);
if(currentTab==="teachers")await renderPeopleApplicationsAdmin(area,"teachers");
if(currentTab==="shares")await renderPeopleApplicationsAdmin(area,"shares");
if(currentTab==="support-chat")await renderAdminSupportChat(area);
if(currentTab==="website"){const {data,error}=await sb.from("site_content").select("*").eq("id",true).maybeSingle();if(error)throw error;if(!data)throw new Error("Homepage content is unavailable.");area.innerHTML='<div class="panel"><h3>Homepage content</h3><p class="muted">Edit the public homepage copy in English and Somali. The live page keeps its static content visible and refreshes these fields in the background.</p><form id="siteContentForm" class="stack"><div class="two"><div class="field"><label>Hero title · English</label><input name="hero_title_en" value="'+esc(data.hero_title_en)+'" required></div><div class="field"><label>Hero title · Somali</label><input name="hero_title_so" value="'+esc(data.hero_title_so)+'" required></div><div class="field"><label>Hero subtitle · English</label><input name="hero_subtitle_en" value="'+esc(data.hero_subtitle_en)+'" required></div><div class="field"><label>Hero subtitle · Somali</label><input name="hero_subtitle_so" value="'+esc(data.hero_subtitle_so)+'" required></div></div><div class="field"><label>Hero description · English</label><textarea name="hero_description_en" rows="3" required>'+esc(data.hero_description_en)+'</textarea></div><div class="field"><label>Hero description · Somali</label><textarea name="hero_description_so" rows="3" required>'+esc(data.hero_description_so)+'</textarea></div><div class="two"><div class="field"><label>Introduction heading · English</label><input name="intro_title_en" value="'+esc(data.intro_title_en)+'" required></div><div class="field"><label>Introduction heading · Somali</label><input name="intro_title_so" value="'+esc(data.intro_title_so)+'" required></div></div><div class="field"><label>Introduction description · English</label><textarea name="intro_description_en" rows="4" required>'+esc(data.intro_description_en)+'</textarea></div><div class="field"><label>Introduction description · Somali</label><textarea name="intro_description_so" rows="4" required>'+esc(data.intro_description_so)+'</textarea></div><button class="btn">Save homepage content</button><div id="siteContentMsg" aria-live="polite"></div></form></div>'}if(currentTab==="settings"){await loadPaymentMethods();area.innerHTML='<div class="grid"><div class="panel"><h3>Payment methods</h3>'+methods.map(m=>'<div class="lesson"><b>'+esc(m.display_name)+'</b><div class="field"><label>Account number</label><input class="method-number" data-id="'+m.id+'" value="'+esc(m.account_reference)+'"></div></div>').join("")+'<button class="btn" id="saveMethods">Save payment methods</button><div id="settingsMsg"></div></div><div class="panel"><h3>Administrator password</h3><form id="adminPassword" class="stack"><div class="field"><label>New password</label><input type="password" name="password" minlength="8" required></div><div class="field"><label>Confirm password</label><input type="password" name="confirm" minlength="8" required></div><button class="btn">Update password</button><div id="adminPassMsg"></div></form><p class="muted">Update your own login password from this section.</p></div></div>'}
bindAdmin();}catch(error){console.error("Admin dashboard load failed",error);area.innerHTML=msg("Dashboard section could not be loaded. "+(error?.message||"Please retry."),"error") + '<button class="btn small" id="retryAdminLoad" type="button">Try again</button>';const retry=$("#retryAdminLoad");if(retry)retry.onclick=()=>loadAdmin();}}
function safeCourseUrl(value){try{const u=new URL(String(value||"").trim());if(u.protocol!=="https:"&&u.protocol!=="http:")return "";return u.href}catch{return""}}
function isYouTubeCourseUrl(value){try{const host=new URL(value).hostname.toLowerCase();return ["youtube.com","www.youtube.com","m.youtube.com","youtu.be","www.youtu.be","youtube-nocookie.com","www.youtube-nocookie.com"].includes(host)}catch{return false}}
function courseMaterialMarkup(m){
 const url=safeCourseUrl(m.material_url||""),embed=url&&isYouTubeCourseUrl(url)?youtubeEmbed(url):"";
 let html='<article class="course-resource"><h4>'+esc(m.title||"Course material")+'</h4>';
 if(embed)html+='<iframe class="video" src="'+esc(embed)+'" title="'+esc(m.title||"Course video")+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
 if(url&&!embed)html+='<a class="btn light small" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open link</a>';
 if(m.file_path)html+='<button type="button" class="btn light small material" data-path="'+esc(m.file_path)+'">'+(String(m.file_type||"").includes("pdf")?"Open PDF":"Open file")+'</button>';
 return html+'</article>';
}
function courseMaterialMime(file){
 const supported=["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.oasis.opendocument.text","application/vnd.oasis.opendocument.presentation","application/vnd.oasis.opendocument.spreadsheet","application/rtf","text/plain","text/csv","image/jpeg","image/png","image/webp","audio/mpeg","audio/mp4","audio/wav","audio/ogg","video/mp4","video/webm","video/quicktime"];
 const byExt={pdf:"application/pdf",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",xls:"application/vnd.ms-excel",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",odt:"application/vnd.oasis.opendocument.text",odp:"application/vnd.oasis.opendocument.presentation",ods:"application/vnd.oasis.opendocument.spreadsheet",rtf:"application/rtf",txt:"text/plain",csv:"text/csv",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime"};
 const ext=(file.name||"").split(".").pop().toLowerCase(),mime=supported.includes(file.type)?file.type:(byExt[ext]||file.type);
 if(!supported.includes(mime))throw new Error("Unsupported file type. Use a PDF, Office document, image, audio or video file.");
 if(file.size>50*1024*1024)throw new Error("Files must be 50 MB or smaller.");return mime;
}
async function uploadCourseMaterialFile(courseId,file,lessonId){
 const mime=courseMaterialMime(file),safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-120),folder=lessonId||"course",path=courseId+"/"+folder+"/"+crypto.randomUUID()+"-"+safeName;
 const {error}=await sb.storage.from("course-materials").upload(path,file,{contentType:mime,upsert:false});if(error)throw error;return {path,mime};
}
async function renderCourseContentAdmin(area){
 const {data:dbCourses,error}=await sb.from("courses").select("*").order("display_order");
 if(error)throw error;
 if(activeCourseId&&!dbCourses.some(c=>c.id===activeCourseId))activeCourseId=null;
 area.innerHTML='<div class="course-content-toolbar"><div><h2>Manage your courses</h2><p class="muted">Create a course or open one to edit its details and lessons.</p></div><button type="button" class="btn" id="toggleNewCourse">+ Add course</button></div>'+
 '<form id="newCourseForm" class="panel course-create-panel" hidden><div class="admin-card-heading"><div><h3>Create a course</h3><p class="muted">Add the course details. Lessons can be added after the course is created.</p></div><button type="button" class="btn light small" id="cancelNewCourse">Close</button></div><input type="hidden" name="lesson_count" value="0"><input type="hidden" name="display_order" value="'+dbCourses.length+'"><div class="two"><div class="field"><label>Course title</label><input name="title" required maxlength="120"></div><div class="field"><label>URL slug</label><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="course-name"></div><div class="field"><label>Subject</label><input name="subject" required></div><div class="field"><label>Category</label><input name="category" required></div><div class="field"><label>Level</label><select name="level" required><option value="Beginner">Beginner</option><option value="Intermediate">Intermediate</option><option value="Advanced">Advanced</option></select><small class="muted">School, Secondary and University belong in the Category field.</small></div><div class="field"><label>Price (USD)</label><input name="price" type="number" min="0.01" step="0.01" required></div><div class="field"><label>Thumbnail image URL (optional)</label><input name="image" type="url" placeholder="https://..."><small class="muted">Use a clear, landscape course image.</small></div><div class="field"><label>Thumbnail alt text (optional)</label><input name="image_alt" maxlength="180" placeholder="Describe the course image"></div><div class="field"><label>Duration</label><input name="duration_value" type="number" min="1" required></div><div class="field"><label>Duration unit</label><select name="duration_unit"><option value="weeks">Weeks</option><option value="months">Months</option></select></div></div><div class="field"><label>Course description</label><textarea name="description" rows="3" required></textarea></div><button class="btn" type="submit">Create course</button><div id="courseCreateMsg" aria-live="polite"></div></form>'+
 '<section class="admin-course-section course-catalogue-section"><div class="admin-card-heading"><div><h3>Courses</h3><p class="muted">'+dbCourses.length+' courses in the catalogue</p></div></div>'+
 (dbCourses.length?'<div class="admin-course-grid">'+dbCourses.map(c=>'<article class="admin-course-card '+(activeCourseId===c.id?"is-selected":"")+'"><div class="admin-course-title-row"><div><h4>'+esc(c.title)+'</h4><p class="muted">'+esc(c.subject||"Course")+' · '+esc(c.level||"")+' · '+money(c.price)+'</p></div><span class="pill '+(c.is_published?"active":"revoked")+'">'+(c.is_published?"Published":"Hidden")+'</span></div><p class="muted">'+esc(c.description||"")+'</p><div class="actions"><button type="button" class="btn small open-course-content '+(activeCourseId===c.id?"active":"")+'" data-id="'+c.id+'">'+(activeCourseId===c.id?"Close course":"Open course")+'</button><button type="button" class="btn light small toggle-course-publish" data-id="'+c.id+'" data-state="'+(c.is_published?"hide":"publish")+'">'+(c.is_published?"Unpublish":"Publish")+'</button></div></article>').join("")+'</div>':'<div class="empty">No courses have been created yet. Use Add course to create the first one.</div>')+
 '<p class="muted" style="margin-top:14px">Courses with payment records or student access should be unpublished rather than deleted.</p></section>'+
 '<div id="courseEditorPanel" class="course-editor-panel" '+(activeCourseId?"":"hidden")+'></div>';
 const createToggle=$("#toggleNewCourse"),createForm=$("#newCourseForm");
 if(createToggle&&createForm)createToggle.onclick=()=>{createForm.hidden=!createForm.hidden;if(!createForm.hidden)createForm.scrollIntoView({behavior:"smooth",block:"start"})};
 if($("#cancelNewCourse"))$("#cancelNewCourse").onclick=()=>{if(createForm.dataset.dirty==="true"&&!confirm("Discard the unsaved course details?"))return;createForm.reset();createForm.dataset.dirty="false";createForm.hidden=true};
 if(createForm)createForm.addEventListener("input",()=>{createForm.dataset.dirty="true"});
 if(createForm)createForm.onsubmit=async event=>{
  event.preventDefault();
  const form=event.currentTarget,f=new FormData(form),button=form.querySelector('button[type="submit"]');
  const payload={title:String(f.get("title")||"").trim(),slug:String(f.get("slug")||"").trim().toLowerCase(),subject:String(f.get("subject")||"").trim(),category:String(f.get("category")||"").trim(),level:String(f.get("level")||"Beginner"),price:Number(f.get("price")),duration_value:Number(f.get("duration_value")),duration_unit:String(f.get("duration_unit")||"weeks"),lesson_count:0,display_order:Number(f.get("display_order")||0),description:String(f.get("description")||"").trim(),image:String(f.get("image")||"").trim()||null,image_alt:String(f.get("image_alt")||"").trim()||null,is_published:true};
  if(!payload.title||!payload.slug||!payload.subject||!payload.category||!Number.isFinite(payload.price)||payload.price<=0||!Number.isFinite(payload.duration_value)||payload.duration_value<1){setMessage("courseCreateMsg","Check the course title, slug, subject, category, price and duration.","error");return}
  button.disabled=true;
  try{
   const {data:created,error:createError}=await sb.from("courses").insert(payload).select("id").single();
   if(createError)throw createError;
   await logAdminActivity("course_created","course",created.id,{title:payload.title});
   activeCourseId=created.id;
   await refreshPublicCourses();
   await renderCourseContentAdmin(area);
  }catch(error){setMessage("courseCreateMsg",error?.message||"Course creation failed.","error");button.disabled=false}
 };
 $$(".open-course-content").forEach(button=>button.onclick=()=>openCourseEditor(button.dataset.id));
 $$(".toggle-course-publish").forEach(button=>button.onclick=async()=>{
  const publish=button.dataset.state==="publish";
  if(!confirm((publish?"Publish":"Unpublish")+" this course?"))return;
  button.disabled=true;
  try{
   const {error}=await sb.from("courses").update({is_published:publish,updated_at:new Date().toISOString()}).eq("id",button.dataset.id);
   if(error)throw error;
   await logAdminActivity(publish?"course_published":"course_unpublished","course",button.dataset.id,{});
   await refreshPublicCourses();await renderCourseContentAdmin(area);
  }catch(error){alert(error?.message||"The course status could not be updated.");button.disabled=false}
 });
 if(activeCourseId)await openCourseEditor(activeCourseId,true);
}
async function openCourseEditor(courseId,restore=false){
 const panel=$("#courseEditorPanel");if(!panel)return;
 if(panel.hidden===false&&activeCourseId===courseId&&!restore){
  if(hasUnsavedCourseChanges()&&!confirm("This course has unsaved changes. Discard them and close the editor?"))return;
  clearCourseEditor();return;
 }
 if(!restore&&hasUnsavedCourseChanges()){
  if(!confirm("There are unsaved course changes. Discard them and open this course?"))return;
  const newForm=$("#newCourseForm");if(newForm&&newForm.dataset.dirty==="true"){newForm.reset();newForm.dataset.dirty="false";newForm.hidden=true;}
 }
 activeCourseId=courseId;
 const request=++courseEditorRequest;
 panel.hidden=false;
 panel.innerHTML='<div class="panel"><div class="loader" role="status">Loading course details…</div></div>';
 $$(".open-course-content").forEach(b=>{const selected=b.dataset.id===courseId;b.classList.toggle("active",selected);b.textContent=selected?"Close course":"Open course";});
 panel.scrollIntoView({behavior:"smooth",block:"start"});
 const {data:course,error}=await sb.from("courses").select("*").eq("id",courseId).single();
 if(request!==courseEditorRequest||activeCourseId!==courseId)return;
 if(error){panel.innerHTML='<div class="panel">'+msg(error.message||"The course could not be loaded.","error")+'</div>';return}
 const levels=["Beginner","Intermediate","Advanced"];if(course.level&&!levels.includes(course.level))levels.push(course.level);
 panel.innerHTML='<div class="panel course-editor-card"><div class="admin-card-heading"><div><span class="course-editor-kicker">COURSE DETAILS</span><h3 id="courseEditorHeading">'+esc(course.title)+'</h3><p class="muted">Update the course information and manage its lessons below.</p></div><button type="button" class="btn light small" id="closeCourseEditor">Close course</button></div>'+
 '<form id="courseEditForm" class="stack" data-dirty="false"><div class="two"><div class="field"><label>Course title</label><input name="title" required maxlength="120" value="'+esc(course.title)+'"></div><div class="field"><label>URL slug</label><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value="'+esc(course.slug)+'"></div><div class="field"><label>Subject</label><input name="subject" required value="'+esc(course.subject||"")+'"></div><div class="field"><label>Category</label><input name="category" required value="'+esc(course.category||"")+'"></div><div class="field"><label>Level</label><select name="level" required>'+levels.map(v=>'<option value="'+esc(v)+'" '+(course.level===v?"selected":"")+'>'+esc(v)+'</option>').join("")+'</select></div><div class="field"><label>Price (USD)</label><input name="price" type="number" min="0.01" step="0.01" required value="'+esc(course.price)+'"></div><div class="field"><label>Thumbnail image URL (optional)</label><input name="image" type="url" placeholder="https://..." value="'+esc(course.image||"")+'"><small class="muted">Use a clear, landscape course image.</small></div><div class="field"><label>Thumbnail alt text (optional)</label><input name="image_alt" maxlength="180" value="'+esc(course.image_alt||"")+'"></div><div class="field"><label>Duration</label><input name="duration_value" type="number" min="1" required value="'+esc(course.duration_value)+'"></div><div class="field"><label>Duration unit</label><select name="duration_unit"><option value="weeks" '+(course.duration_unit==="weeks"?"selected":"")+'>Weeks</option><option value="months" '+(course.duration_unit==="months"?"selected":"")+'>Months</option></select></div></div><div class="field"><label>Course description</label><textarea name="description" rows="3" required>'+esc(course.description||"")+'</textarea></div><div class="actions"><button class="btn" type="submit">Save course details</button></div><div id="courseEditorMessage" aria-live="polite"></div></form>'+
 '<div id="courseContentWorkspace" class="course-content-inline"><div class="loader" role="status">Loading lessons…</div></div></div>';
 panel.oninput=panel.onchange=event=>{const form=event.target.closest("form");if(form)form.dataset.dirty="true"};
 const close=()=>{if(hasUnsavedCourseChanges()&&!confirm("Discard unsaved course or lesson changes?"))return;clearCourseEditor()};
 $("#closeCourseEditor").onclick=close;
 $("#courseEditForm").onsubmit=async event=>{
  event.preventDefault();const form=event.currentTarget,f=new FormData(form),button=form.querySelector('button[type="submit"]');
  const payload={title:String(f.get("title")||"").trim(),slug:String(f.get("slug")||"").trim().toLowerCase(),subject:String(f.get("subject")||"").trim(),category:String(f.get("category")||"").trim(),level:String(f.get("level")||""),price:Number(f.get("price")),duration_value:Number(f.get("duration_value")),duration_unit:String(f.get("duration_unit")||"weeks"),description:String(f.get("description")||"").trim(),image:String(f.get("image")||"").trim()||null,image_alt:String(f.get("image_alt")||"").trim()||null,updated_at:new Date().toISOString()};
  if(!payload.title||!payload.slug||!payload.subject||!payload.category||!Number.isFinite(payload.price)||payload.price<=0||!Number.isFinite(payload.duration_value)||payload.duration_value<1){setMessage("courseEditorMessage","Check the course title, slug, subject, category, price and duration.","error");return}
  button.disabled=true;
  try{
   const {error}=await sb.from("courses").update(payload).eq("id",courseId);
   if(error)throw error;
   form.dataset.dirty="false";
   await logAdminActivity("course_updated","course",courseId,{title:payload.title});
   await refreshPublicCourses();
   const heading=$("#courseEditorHeading");if(heading)heading.textContent=payload.title;
   await loadCourseContentWorkspace(courseId);
   setMessage("courseEditorMessage","Course details saved.","success");
  }catch(error){setMessage("courseEditorMessage",error?.message||"The course could not be saved.","error");button.disabled=false}
 };
 await loadCourseContentWorkspace(courseId);
}
async function loadCourseContentWorkspace(courseId){
 const workspace=$("#courseContentWorkspace");if(!workspace||activeCourseId!==courseId)return;
 workspace.innerHTML='<div class="loader" role="status">Loading lessons…</div>';
 const [{data:course,error:courseError},{data:lessons,error:lessonError}]=await Promise.all([
  sb.from("courses").select("id,title").eq("id",courseId).single(),
  sb.from("lessons").select("id,title,description,video_provider,video_url,display_order,is_published,course_materials!course_materials_lesson_id_fkey(id,title,file_path,file_type,material_url)").eq("course_id",courseId).order("display_order")
 ]);
 if(activeCourseId!==courseId||!$("#courseContentWorkspace"))return;
 if(courseError||lessonError){workspace.innerHTML=msg((courseError||lessonError).message,"error");return}
 const lessonRows=lessons||[];
 workspace.innerHTML='<section class="lesson-manager"><div class="lesson-manager-heading"><div><h3>Lessons</h3><p class="muted">Each lesson has a name and may include a URL link or PDF.</p></div><span class="lesson-count-label">'+lessonRows.length+' lessons</span></div>'+
 '<form id="newLessonForm" class="lesson-create-form" data-dirty="false"><div class="field"><label>Lesson name</label><input name="title" required maxlength="160" placeholder="Enter the lesson name"></div><div class="two"><div class="field"><label>URL link (optional)</label><input name="material_url" type="url" placeholder="https://..."></div><div class="field"><label>PDF document (optional)</label><input name="file" type="file" accept=".pdf,application/pdf"><small class="muted">PDF only · Maximum 50 MB</small></div></div><button type="submit" class="btn">Add lesson</button><div id="newLessonMessage" aria-live="polite"></div></form>'+
 (lessonRows.length?'<div class="admin-lesson-list">'+lessonRows.map((lesson,index)=>{
  const materials=Array.isArray(lesson.course_materials)?lesson.course_materials:[];
  const material=materials[0]||null;
  const url=material?.material_url||lesson.video_url||"";
  const pdf=materials.find(m=>m.file_path)||null;
  const state=lesson.is_published?"Published":"Hidden";
  return '<article class="admin-lesson-item"><div class="admin-lesson-summary"><div class="admin-lesson-number">'+String(index+1).padStart(2,"0")+'</div><div class="admin-lesson-copy"><h4>'+esc(lesson.title)+'</h4><p>'+esc(url?"URL attached":(pdf?"PDF attached":"No attachment"))+' · '+state+'</p></div><div class="admin-lesson-actions"><button type="button" class="btn light small edit-lesson-toggle" data-id="'+lesson.id+'">Edit</button><button type="button" class="btn light small toggle-lesson-publish" data-id="'+lesson.id+'" data-state="'+(lesson.is_published?"hide":"publish")+'">'+(lesson.is_published?"Unpublish":"Publish")+'</button><button type="button" class="btn danger small delete-lesson" data-id="'+lesson.id+'">Delete</button></div></div>'+
  '<form class="lesson-edit-form stack" data-id="'+lesson.id+'" data-dirty="false" hidden><div class="field"><label>Lesson name</label><input name="title" required maxlength="160" value="'+esc(lesson.title)+'"></div><div class="two"><div class="field"><label>URL link (optional)</label><input name="material_url" type="url" value="'+esc(url)+'" placeholder="https://..."></div><div class="field"><label>Replace PDF (optional)</label><input name="file" type="file" accept=".pdf,application/pdf"><small class="muted">'+(pdf?"A PDF is currently attached.":"No PDF attached.")+'</small></div></div>'+(pdf?'<label class="lesson-remove-pdf"><input type="checkbox" name="remove_pdf"> Remove current PDF</label>':"")+'<div class="actions"><button type="submit" class="btn small">Save lesson</button><button type="button" class="btn light small cancel-lesson-edit">Cancel</button>'+(pdf?'<button type="button" class="btn light small view-lesson-pdf" data-path="'+esc(pdf.file_path)+'">Open current PDF</button>':"")+'</div><div class="lesson-edit-message" aria-live="polite"></div></form></article>';
 }).join("")+'</div>':'<div class="empty">No lessons yet. Add the first lesson above.</div>')+'</section>';
 const newForm=$("#newLessonForm");
 if(newForm)newForm.addEventListener("input",()=>{newForm.dataset.dirty="true"});
 if(newForm)newForm.onsubmit=async event=>{
  event.preventDefault();const form=event.currentTarget,f=new FormData(form),button=form.querySelector('button[type="submit"]');
  const title=String(f.get("title")||"").trim(),rawUrl=String(f.get("material_url")||"").trim(),url=rawUrl?safeCourseUrl(rawUrl):null,file=f.get("file");
  if(!title)return setMessage("newLessonMessage","Enter a lesson name.","error");
  if(rawUrl&&!url)return setMessage("newLessonMessage","Enter a valid HTTP or HTTPS URL.","error");
  if(file&&file.size&&(!/\.pdf$/i.test(file.name)|| (file.type&&file.type!=="application/pdf")||file.size>50*1024*1024))return setMessage("newLessonMessage","Choose a PDF document no larger than 50 MB.","error");
  button.disabled=true;let uploaded=null,newLessonId=null;
  try{
   const {data:created,error:createError}=await sb.from("lessons").insert({course_id:courseId,section_id:null,title,description:null,video_provider:null,video_url:null,display_order:lessonRows.length,is_published:true}).select("id").single();
   if(createError)throw createError;
   newLessonId=created.id;
   let filePath=null,fileType=null;
   if(file&&file.size){uploaded=await uploadCourseMaterialFile(courseId,file,newLessonId);filePath=uploaded.path;fileType="application/pdf"}
   if(url||filePath){
    const {error:materialError}=await sb.from("course_materials").insert({course_id:courseId,lesson_id:newLessonId,title,material_url:url,file_path:filePath,file_type:fileType||(url?"text/uri-list":null)});
    if(materialError)throw materialError;
   }
   form.reset();form.dataset.dirty="false";
   await logAdminActivity("lesson_created","lesson",newLessonId,{course_id:courseId,title});
   await loadCourseContentWorkspace(courseId);
  }catch(error){
   if(uploaded?.path)await sb.storage.from("course-materials").remove([uploaded.path]);
   if(newLessonId)await sb.from("lessons").delete().eq("id",newLessonId);
   setMessage("newLessonMessage",error?.message||"The lesson could not be added.","error");
   button.disabled=false;
  }
 };
 $$(".edit-lesson-toggle").forEach(button=>button.onclick=()=>{
  const form=$$('.lesson-edit-form').find(x=>x.dataset.id===button.dataset.id);
  if(form)form.hidden=!form.hidden;
 });
 $$(".cancel-lesson-edit").forEach(button=>button.onclick=()=>{
  const form=button.closest("form");if(!form)return;
  if(form.dataset.dirty==="true"&&!confirm("Discard the unsaved lesson changes?"))return;
  loadCourseContentWorkspace(courseId);
 });
 $$(".lesson-edit-form").forEach(form=>form.onsubmit=async event=>{
  event.preventDefault();const f=new FormData(form),button=form.querySelector('button[type="submit"]'),id=form.dataset.id;
  const lesson=lessonRows.find(item=>item.id===id);if(!lesson)return;
  const materials=Array.isArray(lesson.course_materials)?lesson.course_materials:[];
  const existing=materials[0]||null,oldPath=existing?.file_path||null;
  const title=String(f.get("title")||"").trim(),rawUrl=String(f.get("material_url")||"").trim(),url=rawUrl?safeCourseUrl(rawUrl):null,file=f.get("file"),removePdf=f.get("remove_pdf")==="on";
  if(!title){form.querySelector(".lesson-edit-message").innerHTML=msg("Enter a lesson name.","error");return}
  if(rawUrl&&!url){form.querySelector(".lesson-edit-message").innerHTML=msg("Enter a valid HTTP or HTTPS URL.","error");return}
  if(file&&file.size&&(!/\.pdf$/i.test(file.name)||(file.type&&file.type!=="application/pdf")||file.size>50*1024*1024)){form.querySelector(".lesson-edit-message").innerHTML=msg("Choose a PDF document no larger than 50 MB.","error");return}
  button.disabled=true;let uploaded=null;
  try{
   const {error:titleError}=await sb.from("lessons").update({title,updated_at:new Date().toISOString()}).eq("id",id);
   if(titleError)throw titleError;
   if(file&&file.size){uploaded=await uploadCourseMaterialFile(courseId,file,id)}
   const nextPath=uploaded?.path||(removePdf?null:oldPath);
   const nextUrl=url||null;
   if(nextUrl||nextPath){
    const materialPayload={course_id:courseId,lesson_id:id,title,material_url:nextUrl,file_path:nextPath,file_type:nextPath?"application/pdf":(nextUrl?"text/uri-list":null)};
    let materialResult;
    if(existing)materialResult=await sb.from("course_materials").update(materialPayload).eq("id",existing.id);
    else materialResult=await sb.from("course_materials").insert(materialPayload);
    if(materialResult.error)throw materialResult.error;
   }else if(existing){
    const {error:deleteError}=await sb.from("course_materials").delete().eq("id",existing.id);
    if(deleteError)throw deleteError;
   }
   if(oldPath&&(uploaded||removePdf)&&oldPath!==uploaded?.path){
    const removed=await sb.storage.from("course-materials").remove([oldPath]);
    if(removed.error)console.warn("Old lesson PDF could not be removed after update",removed.error);
   }
   form.dataset.dirty="false";
   await logAdminActivity("lesson_updated","lesson",id,{course_id:courseId,title});
   await loadCourseContentWorkspace(courseId);
  }catch(error){
   if(uploaded?.path)await sb.storage.from("course-materials").remove([uploaded.path]);
   form.querySelector(".lesson-edit-message").innerHTML=msg(error?.message||"The lesson could not be saved.","error");
   button.disabled=false;
  }
 });
 $$(".view-lesson-pdf").forEach(button=>button.onclick=async()=>{
  const tab=window.open("about:blank","_blank");if(!tab)return alert("Please allow pop-ups to open course materials.");tab.opener=null;
  const {data,error}=await sb.storage.from("course-materials").createSignedUrl(button.dataset.path,600);
  if(error){tab.close();return alert(error.message)}tab.location.href=data.signedUrl;
 });
 $$(".toggle-lesson-publish").forEach(button=>button.onclick=async()=>{
  const publish=button.dataset.state==="publish";
  if(!confirm((publish?"Publish":"Unpublish")+" this lesson?"))return;
  button.disabled=true;
  const {error}=await sb.from("lessons").update({is_published:publish,updated_at:new Date().toISOString()}).eq("id",button.dataset.id);
  if(error){alert(error.message);button.disabled=false;return}
  await logAdminActivity(publish?"lesson_published":"lesson_unpublished","lesson",button.dataset.id,{course_id:courseId});
  await loadCourseContentWorkspace(courseId);
 });
 $$(".delete-lesson").forEach(button=>button.onclick=async()=>{
  if(!confirm("Delete this lesson and its attached PDF or URL? This action cannot be undone."))return;
  const id=button.dataset.id;
  const {count,error:progressError}=await sb.from("lesson_progress").select("id",{count:"exact",head:true}).eq("lesson_id",id);
  if(progressError)return alert(progressError.message);
  if(count){alert("This lesson has existing learning records. Unpublish it instead so those records remain intact.");return}
  const {data:resources,error:resourceError}=await sb.from("course_materials").select("id,file_path").eq("lesson_id",id);
  if(resourceError)return alert(resourceError.message);
  const paths=(resources||[]).map(item=>item.file_path).filter(Boolean);
  if(paths.length){
   const removed=await sb.storage.from("course-materials").remove(paths);
   if(removed.error)return alert("The attached PDF could not be removed: "+removed.error.message);
  }
  const {error:materialDeleteError}=await sb.from("course_materials").delete().eq("lesson_id",id);
  if(materialDeleteError)return alert(materialDeleteError.message);
  const {error}=await sb.from("lessons").delete().eq("id",id);
  if(error)return alert(error.message);
  await logAdminActivity("lesson_deleted","lesson",id,{course_id:courseId,title:lessonRows.find(item=>item.id===id)?.title||""});
  await loadCourseContentWorkspace(courseId);
 });
}

function activateStudentPanel(name,loadingText){
 const request=++studentPanelRequest;
 activeStudentPanel=name;
 const panel=name==="grant"?$("#studentActionPanel"):$("#studentAccess");
 const other=name==="grant"?$("#studentAccess"):$("#studentActionPanel");
 if(other){other.hidden=true;other.innerHTML="";}
 if(!panel)return {panel:null,request};
 panel.hidden=false;
 panel.innerHTML='<div class="panel"><div class="loader" role="status">'+esc(loadingText)+'</div></div>';
 panel.scrollIntoView({behavior:"smooth",block:"nearest"});
 return {panel,request};
}
function isStudentPanelCurrent(name,request){return activeStudentPanel===name&&studentPanelRequest===request}
function closeStudentPanels(){
 studentPanelRequest++;
 activeStudentPanel=null;
 ["#studentActionPanel","#studentAccess"].forEach(selector=>{const panel=$(selector);if(panel){panel.hidden=true;panel.innerHTML="";}});
}
async function adminAction(action,extra={}){
 try{
  const {data:{session:s},error:sessionError}=await sb.auth.getSession();
  if(sessionError)throw sessionError;
  if(!s?.access_token)return {error:"Your session has expired. Sign in again."};
  const {data,error}=await sb.functions.invoke("admin-users",{body:{action,...extra},headers:{Authorization:"Bearer "+s.access_token}});
  if(error){
   const detail=await edgeFunctionErrorMessage(error,"Administrator request failed.");
   const status=Number(error?.context?.status||0);
   if(status===401){
    await sb.auth.signOut({scope:"local"});
    session=null;profile=null;stopRealtimeSync();
    location.replace("login.html");
    return {error:"Your administrator session is no longer valid. Please sign in again."};
   }
   return {error:detail};
  }
  return data||{error:"The administrator service returned an empty response."};
 }catch(error){
  console.error("Administrator action failed",error);
  return {error:error?.message||"Administrator request failed. Please retry."};
 }
}

async function logAdminActivity(action,entityType,entityId,details={}){
 const result=await adminAction("log_activity",{log_action:action,entity_type:entityType,entity_id:entityId,details});
 if(result.error)console.warn("Admin activity could not be recorded:",result.error);
 return result;
}
function renderStudentSearchPage(area,isRequests){
 const page=isRequests?currentAccountRequestPage:currentStudentPage;
 const search=isRequests?currentAccountRequestSearch:currentStudentSearch;
 return adminAction("list_users",{page,per_page:50,status:isRequests?"pending":"approved",search});
}
async function loadStudentAdminPage(area,isRequests){
 const page=isRequests?currentAccountRequestPage:currentStudentPage;
 const result=await renderStudentSearchPage(area,isRequests);
 if(result.error){area.innerHTML=msg(result.error,"error")+'<button class="btn small" id="retryStudents" type="button">Try again</button>';const retry=$("#retryStudents");if(retry)retry.onclick=()=>loadAdmin();return}
 const rows=(result.users||[]).filter(u=>u.role==="student");
 const searchValue=isRequests?currentAccountRequestSearch:currentStudentSearch;
 const total=Number(result.total??rows.length);
 const heading=isRequests?"Account Requests":"Students";
 const intro=isRequests?"Review new student registrations before approving their accounts.":"Search approved student accounts and manage their access.";
 const searchForm='<form id="studentSearchForm" class="student-search-form"><div class="field"><label for="studentSearchInput">'+(isRequests?"Search account requests":"Search students")+'</label><input id="studentSearchInput" name="search" type="search" maxlength="80" placeholder="Search by full name or username" value="'+esc(searchValue)+'"></div><button type="submit" class="btn">Search</button>'+(searchValue?'<button type="button" class="btn light" id="clearStudentSearch">Clear</button>':"")+'</form>';
 let table="";
 if(isRequests){
  table=rows.length?'<div class="tablewrap"><table class="table"><thead><tr><th>Student</th><th>Username</th><th>Registered</th><th>Request</th></tr></thead><tbody>'+rows.map(u=>'<tr><td><strong>'+esc(u.full_name||"—")+'</strong></td><td>'+esc(u.username||"—")+'</td><td>'+date(u.created_at)+'</td><td><div class="actions"><button type="button" class="btn small approve-student" data-id="'+u.id+'">Approve</button><button type="button" class="btn danger small reject-student" data-id="'+u.id+'">Reject</button></div></td></tr>').join("")+'</tbody></table></div>':'<div class="empty">'+(searchValue?"No pending requests match that search.":"There are no account requests waiting for review.")+'</div>';
 }else{
  table=rows.length?'<div class="student-list-only"><div class="tablewrap"><table class="table"><thead><tr><th>Student</th><th>Username</th><th>Login</th><th>Registered</th><th>Actions</th></tr></thead><tbody>'+rows.map(u=>'<tr><td><strong>'+esc(u.full_name||"—")+'</strong></td><td>'+esc(u.username||"—")+'</td><td><span class="pill '+(u.banned?"revoked":"active")+'">'+(u.banned?"Suspended":"Enabled")+'</span></td><td>'+date(u.created_at)+'</td><td><div class="actions"><button class="btn light small access-user" data-id="'+u.id+'">Grant course</button><button class="btn light small view-access" data-id="'+u.id+'">Manage access</button><button class="btn light small edit-user" data-id="'+u.id+'" data-name="'+esc(u.full_name)+'" data-username="'+esc(u.username)+'">Edit</button><button class="btn light small reset-user" data-id="'+u.id+'">Reset password</button><button class="btn '+(u.banned?"small":"danger small")+' suspend-user" data-id="'+u.id+'" data-state="'+(u.banned?"restore":"suspend")+'">'+(u.banned?"Restore":"Suspend")+'</button><button class="btn danger small delete-user" data-id="'+u.id+'">Delete</button></div></td></tr>').join("")+'</tbody></table></div></div>':'<div class="empty">'+(searchValue?"No approved students match that search.":"No approved student accounts yet.")+'</div>';
 }
 const previousId=isRequests?"accountRequestsPrev":"studentsPrev",nextId=isRequests?"accountRequestsNext":"studentsNext";
 const previousHandler=isRequests?"accountRequests":"students";
 area.innerHTML='<div class="student-directory-heading"><div><h2>'+heading+'</h2><p class="muted">'+intro+'</p></div><span class="student-total">'+total+' '+(isRequests?"requests":"students")+'</span></div>'+searchForm+table+
 '<div class="student-pagination"><button type="button" class="btn light small" id="'+previousId+'" '+(page<=1?"disabled":"")+'>Previous</button><span>Page '+page+(total? " of "+Math.max(1,Math.ceil(total/50)):"")+'</span><button type="button" class="btn light small" id="'+nextId+'" '+(result.has_more?"":"disabled")+'>Next</button></div>'+
 '<div id="studentMsg" aria-live="polite"></div><div id="studentActionPanel" class="student-action-panel" hidden></div><div id="studentAccess" class="student-action-panel" hidden></div>';
 const form=$("#studentSearchForm");
 if(form)form.onsubmit=e=>{e.preventDefault();const value=String(new FormData(form).get("search")||"").trim();if(isRequests){currentAccountRequestSearch=value;currentAccountRequestPage=1}else{currentStudentSearch=value;currentStudentPage=1}loadAdmin()};
 const clear=$("#clearStudentSearch");
 if(clear)clear.onclick=()=>{if(isRequests){currentAccountRequestSearch="";currentAccountRequestPage=1}else{currentStudentSearch="";currentStudentPage=1}loadAdmin()};
 const prev=$("#"+previousId),next=$("#"+nextId);
 if(prev)prev.onclick=()=>{if(page>1){if(isRequests)currentAccountRequestPage--;else currentStudentPage--;loadAdmin()}};
 if(next)next.onclick=()=>{if(result.has_more){if(isRequests)currentAccountRequestPage++;else currentStudentPage++;loadAdmin()}};
}
async function renderAnnouncementsAdmin(area){
 const {data,error}=await sb.from("announcements").select("*").order("updated_at",{ascending:false});
 if(error)throw error;
 area.innerHTML='<div class="admin-section-intro"><h2>Student announcements</h2><p class="muted">Create short updates. Published announcements appear in the student notification bell.</p></div>'+
 '<form id="announcementCreateForm" class="panel announcement-compose"><h3>New announcement</h3><div class="field"><label>Title</label><input name="title" required maxlength="160" placeholder="Announcement title"></div><div class="field"><label>Message</label><textarea name="body" rows="4" maxlength="6000" required placeholder="Write a short message for students"></textarea></div><button type="submit" class="btn">Save draft</button><div id="announcementCreateMessage" aria-live="polite"></div></form>'+
 '<section class="announcement-list"><div class="admin-card-heading"><div><h3>Announcements</h3><p class="muted">'+data.length+' saved announcements</p></div></div>'+
 (data.length?data.map(a=>'<article class="announcement-admin-item"><div class="announcement-admin-top"><div><span class="pill '+(a.is_published?"active":"revoked")+'">'+(a.is_published?"Published":"Draft")+'</span><small class="muted">'+date(a.updated_at)+'</small></div><div class="actions"><button type="button" class="btn light small announcement-toggle" data-id="'+a.id+'" data-state="'+(a.is_published?"hide":"publish")+'">'+(a.is_published?"Unpublish":"Publish")+'</button><button type="button" class="btn danger small announcement-delete" data-id="'+a.id+'">Delete</button></div></div><form class="announcement-edit-form stack" data-id="'+a.id+'"><div class="field"><label>Title</label><input name="title" required maxlength="160" value="'+esc(a.title)+'"></div><div class="field"><label>Message</label><textarea name="body" rows="3" maxlength="6000" required>'+esc(a.body)+'</textarea></div><button type="submit" class="btn light small">Save changes</button><div class="announcement-edit-message" aria-live="polite"></div></form></article>').join(""):'<div class="empty">No announcements yet. Save a draft, then publish it when ready.</div>')+'</section>';
 const create=$("#announcementCreateForm");
 if(create)create.onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,f=new FormData(form),button=form.querySelector('button[type="submit"]');
  const title=String(f.get("title")||"").trim(),body=String(f.get("body")||"").trim();
  if(!title||!body)return setMessage("announcementCreateMessage","Enter both a title and a message.","error");
  button.disabled=true;
  try{
   const {data:created,error:createError}=await sb.from("announcements").insert({title,body,is_published:false,created_by:session.user.id}).select("id").single();
   if(createError)throw createError;
   await logAdminActivity("announcement_created","announcement",created.id,{title});
   await renderAnnouncementsAdmin(area);
   const message=$("#adminArea");if(message)message.insertAdjacentHTML("afterbegin",msg("Announcement draft saved.","success"));
  }catch(error){setMessage("announcementCreateMessage",error?.message||"The announcement could not be saved.","error");button.disabled=false}
 };
 $$(".announcement-edit-form").forEach(form=>form.onsubmit=async e=>{
  e.preventDefault();const f=new FormData(form),button=form.querySelector('button[type="submit"]'),id=form.dataset.id;
  const title=String(f.get("title")||"").trim(),body=String(f.get("body")||"").trim();
  if(!title||!body){form.querySelector(".announcement-edit-message").innerHTML=msg("Enter both a title and a message.","error");return}
  button.disabled=true;
  try{
   const {error:updateError}=await sb.from("announcements").update({title,body,updated_at:new Date().toISOString()}).eq("id",id);
   if(updateError)throw updateError;
   await logAdminActivity("announcement_updated","announcement",id,{title});
   await renderAnnouncementsAdmin(area);
   area.insertAdjacentHTML("afterbegin",msg("Announcement updated.","success"));
  }catch(error){form.querySelector(".announcement-edit-message").innerHTML=msg(error?.message||"The announcement could not be updated.","error");button.disabled=false}
 });
 $$(".announcement-toggle").forEach(button=>button.onclick=async()=>{
  const publish=button.dataset.state==="publish",id=button.dataset.id;
  if(!confirm((publish?"Publish":"Unpublish")+" this announcement?"))return;
  button.disabled=true;
  try{
   const announcement=data.find(item=>item.id===id);
   const payload={is_published:publish,updated_at:new Date().toISOString()};
   if(publish)payload.published_at=new Date().toISOString();
   const {error:updateError}=await sb.from("announcements").update(payload).eq("id",id);
   if(updateError)throw updateError;
   await logAdminActivity(publish?"announcement_published":"announcement_unpublished","announcement",id,{title:announcement?.title||""});
   await renderAnnouncementsAdmin(area);
  }catch(error){alert(error?.message||"The announcement status could not be changed.");button.disabled=false}
 });
 $$(".announcement-delete").forEach(button=>button.onclick=async()=>{
  if(!confirm("Delete this announcement? Students will no longer see it."))return;
  const id=button.dataset.id,title=data.find(item=>item.id===id)?.title||"";
  button.disabled=true;
  try{
   const {error:deleteError}=await sb.from("announcements").delete().eq("id",id);
   if(deleteError)throw deleteError;
   await logAdminActivity("announcement_deleted","announcement",id,{title});
   await renderAnnouncementsAdmin(area);
  }catch(error){alert(error?.message||"The announcement could not be deleted.");button.disabled=false}
 });
}

async function renderAdminTestimonials(area){
 const {data,error}=await sb.from("student_testimonials").select("id,display_name,course_name,feedback,rating,consent_to_publish,is_approved,created_at").order("created_at",{ascending:false}).limit(100);
 if(error){console.warn("Student testimonials admin list unavailable",error);return}
 const section=document.createElement("section");section.className="admin-section announcement-list";section.id="adminTestimonialsReview";
 section.innerHTML='<div class="admin-card-heading"><div><h3>Student feedback & testimonials</h3><p class="muted">Review genuine student submissions. Only approved comments with publishing consent appear on the public homepage.</p></div></div>'+
 (data.length?data.map(t=>'<article class="announcement-admin-item"><div class="announcement-admin-top"><div><span class="pill '+(t.is_approved&&t.consent_to_publish?'active':'revoked')+'">'+(t.is_approved&&t.consent_to_publish?'Published':'Awaiting approval')+'</span><small class="muted">'+date(t.created_at)+'</small></div><div class="actions">'+(!t.is_approved?'<button type="button" class="btn small testimonial-approve" data-id="'+t.id+'">Approve & publish</button>':'<button type="button" class="btn light small testimonial-hide" data-id="'+t.id+'">Unpublish</button>')+'<button type="button" class="btn danger small testimonial-delete" data-id="'+t.id+'">Delete</button></div></div><p><strong>'+esc(t.display_name)+'</strong> · '+esc(t.course_name||"No course specified")+' · '+Number(t.rating||5)+'/5</p><p>'+esc(t.feedback)+'</p><small class="muted">'+(t.consent_to_publish?'Consent to publish: yes':'Consent to publish: no')+'</small></article>').join(""):'<div class="empty">No student feedback has been submitted yet.</div>');
 area.appendChild(section);
 section.querySelectorAll(".testimonial-approve").forEach(btn=>btn.onclick=async()=>{if(!confirm("Approve and publish this student testimonial?"))return;btn.disabled=true;const {error}=await sb.from("student_testimonials").update({is_approved:true,approved_at:new Date().toISOString()}).eq("id",btn.dataset.id).eq("consent_to_publish",true);if(error){alert(error.message);btn.disabled=false;return}await renderAnnouncementsAdmin(area)});
 section.querySelectorAll(".testimonial-hide").forEach(btn=>btn.onclick=async()=>{btn.disabled=true;const {error}=await sb.from("student_testimonials").update({is_approved:false,approved_at:null}).eq("id",btn.dataset.id);if(error){alert(error.message);btn.disabled=false;return}await renderAnnouncementsAdmin(area)});
 section.querySelectorAll(".testimonial-delete").forEach(btn=>btn.onclick=async()=>{if(!confirm("Delete this student testimonial?"))return;btn.disabled=true;const {error}=await sb.from("student_testimonials").delete().eq("id",btn.dataset.id);if(error){alert(error.message);btn.disabled=false;return}await renderAnnouncementsAdmin(area)});
 await renderAdminTestimonials(area);
}

async function renderAffiliateAdmin(area){
 const [{data:applicants,error:applicantError},{data:applications,error:applicationError},{data:accounts,error:accountError},{data:commissions,error:commissionError},{data:settings,error:settingsError}]=await Promise.all([
 sb.from("profiles").select("id,email,full_name,account_status,created_at").eq("role","affiliate").order("created_at",{ascending:false}),
 sb.from("affiliate_applications").select("*").order("created_at",{ascending:false}),
 sb.from("affiliate_accounts").select("user_id,referral_code,status,created_at").order("created_at",{ascending:false}),
 sb.from("affiliate_commissions").select("id,affiliate_user_id,referred_user_id,payment_request_id,sale_amount,commission_rate,commission_amount,currency,status,created_at").order("created_at",{ascending:false}).limit(200),
 sb.from("affiliate_settings").select("*").eq("id",true).single()
 ]);
 if(applicantError)throw applicantError;if(applicationError)throw applicationError;if(accountError)throw accountError;if(commissionError)throw commissionError;if(settingsError)throw settingsError;
 const appByUser=new Map((applications||[]).map(a=>[a.user_id,a]));
 const detail=a=>{const links=a.social_links||{},social=Object.entries(links).filter(([k,v])=>v).map(([k,v])=>'<div><strong>'+esc(k)+':</strong> <a href="'+esc(v)+'" target="_blank" rel="noopener noreferrer">'+esc(v)+'</a></div>').join("")||'<span class="muted">No social links provided</span>';return '<details class="affiliate-application-details"><summary>View full application</summary><div class="affiliate-detail-grid"><div><strong>Phone / WhatsApp</strong><p>'+esc(a.phone||"—")+'</p></div><div><strong>Location</strong><p>'+esc([a.city,a.country].filter(Boolean).join(", ")||"—")+'</p></div><div><strong>Affiliate type</strong><p>'+esc(a.affiliate_type||"—")+'</p></div><div><strong>Audience size</strong><p>'+esc(a.audience_size||"—")+'</p></div><div class="wide"><strong>Website / social channels</strong><p>'+(a.website_url?'<a href="'+esc(a.website_url)+'" target="_blank" rel="noopener noreferrer">'+esc(a.website_url)+'</a>':"No website provided")+'</p>'+social+'</div><div class="wide"><strong>Promotion methods</strong><p>'+esc((a.promotion_methods||[]).join(", ")||"—")+'</p></div><div class="wide"><strong>Target audience</strong><p>'+esc(a.audience_description||"—")+'</p></div><div><strong>Marketing experience</strong><p>'+esc(a.experience_level||"—")+'</p></div><div class="wide"><strong>Experience details</strong><p>'+esc(a.experience_details||"—")+'</p></div><div class="wide"><strong>Referral plan</strong><p>'+esc(a.referral_plan||"—")+'</p></div><div><strong>Payout preference</strong><p>'+esc(a.payout_method||"—")+'</p></div><div><strong>Payout account name</strong><p>'+esc(a.payout_account_name||"Not supplied")+'</p></div><div><strong>Terms accepted</strong><p>'+(a.terms_accepted?"Yes":"No")+'</p></div></div></details>'};
 const rows=(applicants||[]).map(a=>{const ap=appByUser.get(a.id),status=ap?.status||a.account_status;return '<tr><td>'+esc(a.full_name||ap?.full_name||"Affiliate applicant")+'</td><td>'+esc(a.email||"—")+'</td><td>'+date(ap?.created_at||a.created_at)+'</td><td><span class="pill '+(status==="approved"?"active":"pending")+'">'+esc(status)+'</span></td><td>'+(ap?detail(ap):'<span class="muted">Legacy application — no details form found</span>')+'</td><td>'+(status==="pending"?'<button class="btn small affiliate-application-action" data-id="'+a.id+'" data-status="approved">Approve</button> <button class="btn light small affiliate-application-action" data-id="'+a.id+'" data-status="rejected">Reject</button>':status==="rejected"?'<button class="btn small affiliate-application-action" data-id="'+a.id+'" data-status="approved">Approve</button>':'<button class="btn light small affiliate-application-action" data-id="'+a.id+'" data-status="rejected">Suspend</button>')+'</td></tr>'}).join("");
 area.innerHTML='<div class="panel affiliate-admin-settings"><h2>Affiliate settings</h2><form id="affiliateSettingsForm" class="affiliate-settings-form"><label>Commission rate (%)<input type="number" name="rate" min="0" max="100" step="0.5" required value="'+Number(settings.commission_rate)+'"></label><label>Referral window (days)<input type="number" name="days" min="1" max="365" step="1" required value="'+Number(settings.cookie_days)+'"></label><label>New student discount (%)<input type="number" name="discount" min="0" max="50" step="0.5" required value="'+Number(settings.referral_discount_percent??10)+'"></label><button class="btn">Save settings</button><span id="affiliateAdminMessage" aria-live="polite"></span></form></div>'+
 '<section class="panel affiliate-table-panel"><h2>Affiliate applications ('+(applicants||[]).length+')</h2><p class="muted">Dib u eeg xogta qofka, audience-kiisa, hababka xayeysiinta iyo qorshaha referral-ka. Xogtani waxay gaar u tahay maamulka.</p><div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Submitted</th><th>Status</th><th>Application details</th><th>Review</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>'+
 '<section class="panel affiliate-table-panel"><h2>Affiliate accounts ('+(accounts||[]).length+')</h2><div class="table-wrap"><table><thead><tr><th>Affiliate ID</th><th>Referral code</th><th>Status</th><th>Joined</th></tr></thead><tbody>'+((accounts||[]).map(a=>'<tr><td>'+esc(a.user_id.slice(-8))+'</td><td>'+esc(a.referral_code)+'</td><td>'+esc(a.status)+'</td><td>'+date(a.created_at)+'</td></tr>').join(""))+'</tbody></table></div></section>'+
 '<section class="panel affiliate-table-panel"><h2>Commission review</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Affiliate</th><th>Sale</th><th>Commission</th><th>Status</th><th>Action</th></tr></thead><tbody>'+((commissions||[]).map(c=>'<tr><td>'+date(c.created_at)+'</td><td>'+esc(c.affiliate_user_id.slice(-8))+'</td><td>'+money(c.sale_amount)+'</td><td>'+money(c.commission_amount)+'</td><td>'+esc(c.status)+'</td><td>'+(c.status==="pending"?'<button class="btn small affiliate-commission-action" data-id="'+c.id+'" data-status="approved">Approve</button> <button class="btn light small affiliate-commission-action" data-id="'+c.id+'" data-status="rejected">Reject</button>':c.status==="approved"?'<button class="btn small affiliate-commission-action" data-id="'+c.id+'" data-status="paid">Mark paid</button>':"—")+'</td></tr>').join(""))+'</tbody></table></div></section>';
 const form=$("#affiliateSettingsForm");if(form)form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),rate=Number(fd.get("rate")),days=Number(fd.get("days")),discount=Number(fd.get("discount"));if(!Number.isFinite(discount)||discount<0||discount>50){setMessage("affiliateAdminMessage","Qiimo-dhimistu waa inay u dhexeysaa 0% iyo 50%.","error");return}const {error}=await sb.from("affiliate_settings").update({commission_rate:rate,cookie_days:days,referral_discount_percent:discount,updated_at:new Date().toISOString()}).eq("id",true);const m=$("#affiliateAdminMessage");if(m)m.innerHTML=msg(error?error.message:"Affiliate settings saved.",error?"error":"success")};
 document.querySelectorAll(".affiliate-application-action").forEach(b=>b.onclick=async()=>{const status=b.dataset.status;if(!confirm("Set this affiliate application to "+status+"?"))return;b.disabled=true;const app=appByUser.get(b.dataset.id);if(status==="rejected"&&app){const reason=prompt("Optional rejection reason (visible to applicant):","");if(reason===null){b.disabled=false;return}const {error}=await sb.from("affiliate_applications").update({status,reviewed_at:new Date().toISOString(),reviewed_by:session.user.id,rejection_reason:reason||null,updated_at:new Date().toISOString()}).eq("user_id",b.dataset.id);if(error){alert(error.message);b.disabled=false;return}}else if(app){const {error}=await sb.from("affiliate_applications").update({status,reviewed_at:new Date().toISOString(),reviewed_by:session.user.id,rejection_reason:null,updated_at:new Date().toISOString()}).eq("user_id",b.dataset.id);if(error){alert(error.message);b.disabled=false;return}}const {error}=await sb.from("profiles").update({account_status:status,updated_at:new Date().toISOString()}).eq("id",b.dataset.id).eq("role","affiliate");if(error){alert(error.message);b.disabled=false;return}await logAdminActivity("affiliate_application_"+status,"profile",b.dataset.id,{status});await renderAffiliateAdmin(area)});
 document.querySelectorAll(".affiliate-commission-action").forEach(b=>b.onclick=async()=>{const status=b.dataset.status;if(!confirm("Set this commission to "+status+"?"))return;const update={status,reviewed_at:new Date().toISOString(),admin_note:null};if(status==="paid")update.paid_at=new Date().toISOString();const {error}=await sb.from("affiliate_commissions").update(update).eq("id",b.dataset.id);if(error)alert(error.message);else await renderAffiliateAdmin(area)});
}


async function renderPeopleApplicationsAdmin(area,type){
 const isTeacher=type==="teachers",table=isTeacher?"teacher_applications":"share_applications",title=isTeacher?"Teacher applications":"Investor / Shares applications";
 const {data,error}=await sb.from(table).select("*").order("created_at",{ascending:false}).limit(500);if(error)throw error;
 const statusLabel=s=>({pending:"Pending",reviewing:"Reviewing",approved:"Approved",rejected:"Rejected",contacted:"Contacted",closed:"Closed"}[s]||s);
 const rows=(data||[]).map(a=>{
  const contact='<div><b>'+esc(a.full_name)+'</b><br><a href="mailto:'+esc(a.email)+'">'+esc(a.email)+'</a><br><a href="https://wa.me/'+esc(String(a.phone||"").replace(/[^0-9]/g,""))+'" target="_blank" rel="noopener noreferrer">'+esc(a.phone)+'</a><br><small>'+esc([a.city,a.country].filter(Boolean).join(", "))+'</small></div>';
  const detail=isTeacher?'<details><summary>View qualifications & course details</summary><div class="affiliate-detail-grid"><div><b>Courses</b><p>'+esc((a.courses||[]).join(", ")||"—")+'</p></div><div><b>Levels</b><p>'+esc((a.levels||[]).join(", ")||"—")+'</p></div><div><b>Qualification</b><p>'+esc(a.qualification||"—")+'</p></div><div><b>Experience</b><p>'+Number(a.experience_years||0)+' years</p></div><div><b>Teaching mode</b><p>'+esc(a.teaching_mode||"—")+'</p></div><div><b>Languages</b><p>'+esc((a.languages||[]).join(", ")||"—")+'</p></div><div><b>Availability / expected rate</b><p>'+esc(a.availability||"—")+' / '+esc(a.expected_rate||"—")+'</p></div><div><b>Sample video</b><p>'+(a.sample_video_url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(a.sample_video_url)+'">Open sample</a>':"—")+'</p></div><div><b>Portfolio</b><p>'+(a.portfolio_url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(a.portfolio_url)+'">Open portfolio</a>':"—")+'</p></div><div class="wide"><b>Biography / teaching plan</b><p>'+esc(a.biography||"—")+'</p></div></div></details>':'<details><summary>View investment interest</summary><div class="affiliate-detail-grid"><div><b>Investor type</b><p>'+esc(a.investor_type||"—")+'</p></div><div><b>Investment range</b><p>'+esc(a.investment_range||"—")+'</p></div><div><b>Preferred timeline</b><p>'+esc(a.timeline||"—")+'</p></div><div><b>Experience</b><p>'+esc(a.experience||"—")+'</p></div><div><b>Organization</b><p>'+esc(a.organization||"—")+'</p></div><div><b>Funds confirmation</b><p>'+(a.source_of_funds_confirmed?"Confirmed":"Not confirmed")+'</p></div><div class="wide"><b>Areas of interest</b><p>'+esc((a.investment_interest||[]).join(", "))+'</p></div><div class="wide"><b>Message</b><p>'+esc(a.message||"—")+'</p></div></div></details>';
  const options=isTeacher?[["reviewing","Mark reviewing"],["approved","Approve"],["rejected","Reject"]]:[["reviewing","Mark reviewing"],["contacted","Mark contacted"],["closed","Close"],["rejected","Reject"]];
  const actions=options.filter(([s])=>s!==a.status).map(([s,l])=>'<button type="button" class="btn '+(s==="rejected"?"danger":"light")+' small people-application-action" data-id="'+a.id+'" data-status="'+s+'">'+l+'</button>').join(" ");
  return '<tr><td>'+contact+'</td><td>'+detail+'</td><td><span class="pill '+(a.status==="approved"||a.status==="closed"?"active":a.status==="rejected"?"revoked":"pending")+'">'+esc(statusLabel(a.status))+'</span><br><small>'+date(a.created_at)+'</small></td><td><div class="actions">'+actions+'</div>'+(a.admin_notes?'<p class="muted">Note: '+esc(a.admin_notes)+'</p>':"")+'</td></tr>';
 }).join("");
 area.innerHTML='<section class="panel affiliate-table-panel"><div class="admin-card-heading"><div><h2>'+title+' ('+(data||[]).length+')</h2><p class="muted">'+(isTeacher?"Review course selection, qualifications, experience, availability and sample lessons.":"Review prospective partners, stated budget ranges and areas of interest. This form does not promise returns or constitute an investment offer.")+'</p></div><button type="button" class="btn light small" id="refreshPeopleApplications">Refresh</button></div><div class="table-wrap"><table><thead><tr><th>Applicant / contact</th><th>Application details</th><th>Status / date</th><th>Admin review</th></tr></thead><tbody>'+(rows||'<tr><td colspan="4">No applications have been submitted yet.</td></tr>')+'</tbody></table></div></section>';
 const refresh=$("#refreshPeopleApplications");if(refresh)refresh.onclick=()=>renderPeopleApplicationsAdmin(area,type);
 document.querySelectorAll(".people-application-action").forEach(button=>button.onclick=async()=>{const status=button.dataset.status;if(!confirm("Change this application status to "+status+"?"))return;const note=prompt("Optional internal note for the admin:", "");if(note===null)return;button.disabled=true;const {error:updateError}=await sb.from(table).update({status,admin_notes:note.trim()||null,reviewed_by:session.user.id,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",button.dataset.id);if(updateError){alert(updateError.message);button.disabled=false;return}await logAdminActivity(type+"_application_"+status,table,button.dataset.id,{status});await renderPeopleApplicationsAdmin(area,type)});
}


async function renderAdminSupportChat(area){
 if(adminSupportTimer){clearInterval(adminSupportTimer);adminSupportTimer=null}
 const {data:conversations,error}=await sb.from("support_conversations").select("id,student_id,subject,status,created_at,updated_at,last_message_at").order("last_message_at",{ascending:false}).limit(150);
 if(error)throw error;
 const ids=[...new Set((conversations||[]).map(c=>c.student_id))];
 let profilesById=new Map();
 if(ids.length){const {data:people,error:peopleError}=await sb.from("profiles").select("id,full_name,username").in("id",ids);if(peopleError)throw peopleError;profilesById=new Map((people||[]).map(p=>[p.id,p]))}
 if(!adminSupportConversationId||(conversations||[]).every(c=>c.id!==adminSupportConversationId))adminSupportConversationId=(conversations||[]).find(c=>c.status==="open")?.id||(conversations||[])[0]?.id||null;
 const selected=(conversations||[]).find(c=>c.id===adminSupportConversationId);
 const list=(conversations||[]).map(c=>{const p=profilesById.get(c.student_id)||{},active=c.id===adminSupportConversationId;return '<button type="button" class="ab-admin-chat-item '+(active?"is-selected":"")+'" data-support-admin-select="'+c.id+'"><span class="ab-admin-chat-avatar">'+esc(String(p.full_name||p.username||"S").trim().slice(0,1).toUpperCase())+'</span><span class="ab-admin-chat-preview"><strong>'+esc(p.full_name||p.username||"Student")+'</strong><small>'+esc(c.subject||"Student support")+'</small><small>'+esc(c.status==="open"?"Open conversation":"Closed conversation")+'</small></span><time>'+date(c.last_message_at)+'</time></button>'}).join("");
 let messages=[];
 if(selected){const {data,error:messageError}=await sb.from("support_messages").select("id,sender_id,sender_role,content,created_at").eq("conversation_id",selected.id).order("created_at",{ascending:true}).limit(200);if(messageError)throw messageError;messages=data||[]}
 const messageMarkup=messages.map(m=>'<div class="ab-admin-message '+(m.sender_role==="admin"?"is-admin":"")+'"><span>'+esc(m.sender_role==="admin"?"You · Admin":m.sender_role==="student"?(profilesById.get(m.sender_id)?.full_name||"Student"):"AI helper")+'</span><p>'+esc(m.content)+'</p><time>'+esc(new Date(m.created_at).toLocaleString())+'</time></div>').join("");
 area.innerHTML='<section class="panel ab-admin-support"><div class="ab-admin-support-heading"><div><span class="eyebrow">STUDENT RELATIONS</span><h2>Student Support Chat</h2><p class="muted">Answer students directly inside Al-Bayaan College. Refresh runs automatically while this tab is open.</p></div><button type="button" class="btn light small" id="abAdminChatRefresh">Refresh</button></div><div class="ab-admin-chat-layout"><aside class="ab-admin-chat-list"><h3>Conversations <span>'+(conversations||[]).length+'</span></h3>'+(list||'<p class="muted">No student messages yet. New conversations will appear here.</p>')+'</aside><section class="ab-admin-chat-thread">'+(selected?'<div class="ab-admin-thread-head"><div><h3>'+esc(profilesById.get(selected.student_id)?.full_name||profilesById.get(selected.student_id)?.username||"Student")+'</h3><p class="muted">'+esc(selected.subject)+' · '+esc(selected.status)+'</p></div>'+(selected.status==="open"?'<button type="button" class="btn light small" id="abAdminCloseChat">Close conversation</button>':'<button type="button" class="btn small" id="abAdminReopenChat">Reopen</button>')+'</div><div class="ab-admin-thread-messages" id="abAdminThreadMessages">'+(messageMarkup||'<p class="muted">Say hello to start the conversation.</p>')+'</div>'+(selected.status==="open"?'<form id="abAdminReplyForm" class="ab-admin-reply"><textarea name="content" rows="2" maxlength="4000" required placeholder="Write a reply…"></textarea><button type="submit" class="btn">Send reply</button><span id="abAdminReplyStatus" aria-live="polite"></span></form>':'<p class="notice">This conversation is closed. Reopen it to send another reply.</p>'):'<div class="ab-admin-chat-empty"><div class="ab-support-orb">✦</div><h3>Choose a conversation</h3><p>Select a student on the left to read and reply.</p></div>')+'</section></div></section>';
 area.querySelectorAll("[data-support-admin-select]").forEach(b=>b.onclick=()=>{adminSupportConversationId=b.dataset.supportAdminSelect;renderAdminSupportChat(area).catch(e=>{area.innerHTML=msg(e.message||"Unable to load support messages.","error")})});
 const refresh=$("#abAdminChatRefresh");if(refresh)refresh.onclick=()=>renderAdminSupportChat(area);
 const reply=$("#abAdminReplyForm");if(reply)reply.onsubmit=async e=>{e.preventDefault();const button=reply.querySelector("button"),content=String(new FormData(reply).get("content")||"").trim();if(!content||!selected)return;button.disabled=true;try{const {error:insertError}=await sb.from("support_messages").insert({conversation_id:selected.id,sender_id:session.user.id,sender_role:"admin",content});if(insertError)throw insertError;const now=new Date().toISOString();const {error:updateError}=await sb.from("support_conversations").update({updated_at:now,last_message_at:now}).eq("id",selected.id);if(updateError)throw updateError;await logAdminActivity("support_chat_reply","support_conversations",selected.id,{});await renderAdminSupportChat(area)}catch(e){setMessage("abAdminReplyStatus",e.message||"Could not send reply.","error");button.disabled=false}};
 const close=$("#abAdminCloseChat"),reopen=$("#abAdminReopenChat");for(const [button,status] of [[close,"closed"],[reopen,"open"]])if(button)button.onclick=async()=>{button.disabled=true;const {error:statusError}=await sb.from("support_conversations").update({status,updated_at:new Date().toISOString()}).eq("id",selected.id);if(statusError){alert(statusError.message);button.disabled=false;return}await renderAdminSupportChat(area)};
 if(params().page==="admin")adminSupportTimer=setInterval(()=>{if(params().page==="admin"&&currentTab==="support-chat"&&!$(".ab-admin-reply textarea:focus"))renderAdminSupportChat(area).catch(e=>console.warn("Support chat refresh failed",e))},7000);
}

async function renderActivityHistory(area){
 const {data,error}=await sb.from("audit_logs").select("id,actor_id,action,entity_type,entity_id,details,created_at,actor:profiles!audit_logs_actor_id_fkey(full_name,username)").order("created_at",{ascending:false}).limit(100);
 if(error)throw error;
 area.innerHTML='<div class="admin-section-intro"><h2>Activity history</h2><p class="muted">The latest 100 recorded administrator actions.</p></div>'+
 (data?.length?'<div class="tablewrap"><table class="table admin-activity-table"><thead><tr><th>Administrator</th><th>Action</th><th>Record</th><th>Details</th><th>Date</th></tr></thead><tbody>'+data.map(row=>'<tr><td><strong>'+esc(row.actor?.full_name||row.actor?.username||"Administrator")+'</strong></td><td><span class="activity-action">'+esc(String(row.action||"").replaceAll("_"," "))+'</span></td><td>'+esc(row.entity_type||"—")+(row.entity_id?'<small class="muted activity-entity-id">'+esc(row.entity_id)+'</small>':"")+'</td><td>'+esc(JSON.stringify(row.details||{}))+'</td><td>'+esc(new Date(row.created_at).toLocaleString())+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">No administrator activity has been recorded yet.</div>');
}
async function fillContentSelects(){const [{data:secs,error:sectionError},{data:lessons,error:lessonError}]=await Promise.all([sb.from("course_sections").select("id,title,course_id").order("display_order"),sb.from("lessons").select("id,title,section_id").order("display_order")]);if(sectionError)throw sectionError;if(lessonError)throw lessonError;const a=$("#lessonSection"),b=$("#materialLesson");if(a)a.innerHTML=(secs||[]).map(s=>'<option value="'+s.id+'">'+esc(s.title)+'</option>').join("");if(b)b.innerHTML=(lessons||[]).map(l=>'<option value="'+l.id+'">'+esc(l.title)+'</option>').join("")}
function setMessage(id,text,type="notice"){const e=$("#"+id);if(e)e.innerHTML=msg(text,type)}
function scrollAdminToTop(){if(params().page!=="admin")return;const main=$(".admin-main");if(main)main.scrollTo({top:0,behavior:"auto"})}
function captureAffiliateCode(){const params=new URLSearchParams(location.search),raw=params.get("ref");if(raw&&/^[a-z0-9]{6,20}$/i.test(raw)){const code=raw.toUpperCase();if(localStorage.getItem("albayaan-affiliate-ref")!==code){localStorage.setItem("albayaan-affiliate-ref",code);localStorage.setItem("albayaan-affiliate-ref-at",String(Date.now()))}}}
async function processAffiliateTracking(){const code=localStorage.getItem("albayaan-affiliate-ref");if(!code||!sb)return;try{const {data:settings}=await sb.from("affiliate_settings").select("cookie_days").eq("id",true).maybeSingle();const at=Number(localStorage.getItem("albayaan-affiliate-ref-at")||0),days=Number(settings?.cookie_days||30);if(!at||Date.now()-at>days*86400000){localStorage.removeItem("albayaan-affiliate-ref");localStorage.removeItem("albayaan-affiliate-ref-at");return}let visitor=localStorage.getItem("albayaan-affiliate-visitor");if(!visitor){visitor=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2));localStorage.setItem("albayaan-affiliate-visitor",visitor)}await sb.rpc("record_affiliate_click",{p_code:code,p_visitor_key:visitor});if(session&&profile?.account_status==="approved")await sb.rpc("attribute_affiliate_referral",{p_code:code})}catch(error){console.warn("Affiliate referral attribution could not be recorded",error)}}
async function render(){const {page,slug}=params();captureAffiliateCode();document.body.classList.toggle("admin-workspace-active",page==="admin");if((page==="login"||page==="register")&&new URLSearchParams(location.search).get("oauth")==="google"){try{await ensureSupabase();await identify();if(session){if(profile?.role!=="admin"){try{const {error:welcomeError}=await sb.functions.invoke("albayaan-welcome-email",{body:{}});if(welcomeError)console.warn("Al-Bayaan welcome email could not be sent:",welcomeError.message||welcomeError)}catch(welcomeError){console.warn("Al-Bayaan welcome email service is not configured yet:",welcomeError)}}location.replace(profile?.role==="admin"?"admin.html#admin/overview":"dashboard.html");return}}catch(error){console.warn("Google OAuth callback could not be completed",error)}}const adminTabs=["overview","payments","course-content","students","account-requests","packages","announcements","website","settings","activity-history","affiliates","teachers","shares","support-chat"];if(page==="admin"&&slug){currentTab=slug==="courses"?"course-content":(adminTabs.includes(slug)?slug:"overview")}const backendPages=["reset","checkout","dashboard","learn","practice","bootstrap","admin","affiliate","teachers","shares"];if(backendPages.includes(page)){try{await ensureSupabase();await identify();await processAffiliateTracking();if(page==="login"&&session){location.replace(profile?.role==="admin"?"admin.html#admin/overview":"dashboard.html");return}if(page==="dashboard"&&profile?.role==="admin"){location.replace("admin.html#admin/overview");return}}catch(error){console.error("Dashboard authentication or profile lookup failed",error);app.innerHTML=shell("Learning service unavailable","",msg(error.message||"The learning service could not be reached. Please retry.","error")+'<button class="btn small" id="retryPageRender" type="button">Try again</button>');$("#retryPageRender").onclick=()=>render().catch(showRenderError);applyLanguage();return}}else if(page==="courses"||page==="course"){refreshPublicCourses().catch(error=>console.warn("Optional public course access lookup unavailable",error));ensureSupabase().then(async()=>{await identify();await processAffiliateTracking()}).catch(error=>console.warn("Optional account navigation state unavailable",error))}else{ensureSupabase().then(async()=>{await identify();await processAffiliateTracking()}).catch(error=>console.warn("Optional account navigation state unavailable",error))}if(page==="package"||page==="checkout"){await Promise.all([refreshPublicCourses(),refreshPublicPackages()])}let view="";if(page==="home")view=app.querySelector(".hero")?null:await home();else if(page==="courses")view=await coursesPage();else if(page==="packages")view=packagesPage();else if(page==="payments")view=await paymentsPage();else if(page==="course")view=await courseDetail(decodeURIComponent(slug));else if(page==="package")view=await packageDetail(decodeURIComponent(slug));else if(page==="login")view=authForm(false);else if(page==="register")view=authForm(true);else if(page==="reset")view=await resetPage();else if(page==="checkout"){const a=slug.split("/");view=await checkout(a[0],a[1])}else if(page==="dashboard")view=await dashboard();else if(page==="learn")view=await learn(decodeURIComponent(slug));else if(page==="practice")view=await practicePage();else if(page==="affiliate")view=await affiliatePage();else if(page==="teachers")view=await teachersPage();else if(page==="shares")view=await sharesPage();else if(page==="bootstrap")view=await bootstrapPage();else if(page==="admin")view=await adminPage();else view=await home();if(view!==null)app.innerHTML=view;if(page==="home"&&["about","services","teachers","student-stories","faq","contact","courses"].includes(location.hash.slice(1))){requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:"smooth",block:"start"}))}if(page==="package")await loadPackageInclusions(decodeURIComponent(slug));bindPage(page);if(page==="admin"&&profile?.role==="admin"){await refreshPublicCourses();await refreshPublicPackages();await loadAdmin()}applyLanguage();if(page==="home"){loadPublicSiteContent().then(typeHomeHeroText);refreshHomeImpactStats();}startPublicPresence();if(page==="packages")refreshPublicPackages();$("#links").classList.remove("open");if(page==="admin")scrollAdminToTop();}
function bindPage(page){
if(page==="courses"){$("#courseSearch").oninput=filterCourses;$("#courseFilter").onchange=filterCourses}
if(page==="login"||page==="register"){const googleButton=$("#googleAuthButton");if(googleButton)googleButton.onclick=async()=>{googleButton.disabled=true;googleButton.textContent="Connecting to Google…";setMessage("googleAuthMessage","Waxaa lagu xirayaa Google si ammaan ah…","info");try{await ensureSupabase();const redirectTo="https://al-bayaan-clone.vercel.app/login.html?oauth=google";const {error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo,queryParams:{prompt:"select_account"}}});if(error)throw error;}catch(error){setMessage("googleAuthMessage",error.message||"Google sign-in is not ready yet. Please try again.","error");googleButton.disabled=false;googleButton.textContent="Continue with Google";}};if($("#authForm"))$("#authForm").onsubmit=async e=>{
 e.preventDefault();
 const form=e.currentTarget,f=new FormData(form),email=String(f.get("email")||"").trim().toLowerCase(),password=String(f.get("password")||"");
 const submit=form.querySelector('button[type="submit"]');
 if(page==="register"&&password!==f.get("confirm"))return setMessage("authMessage","Passwords do not match.","error");
 if(submit)submit.disabled=true;
 try{
  await ensureSupabase();
  if(page==="register"){
   const referralCode=String(f.get("referral_code")||localStorage.getItem("albayaan-affiliate-ref")||"").trim().toUpperCase();if(referralCode){const {data:validation,error:validationError}=await sb.rpc("validate_affiliate_referral_code",{p_code:referralCode});if(validationError)throw validationError;if(!validation?.valid)throw new Error("Referral code-ku sax ma aha ama ma shaqaynayo. Hubi code-ka oo mar kale isku day.");localStorage.setItem("albayaan-affiliate-ref",referralCode);localStorage.setItem("albayaan-affiliate-ref-at",String(Date.now()));}const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:String(f.get("name")||"").trim(),referral_code:referralCode||null}}});
   if(error)throw error;
   if(data?.session){
    await identify();
    setMessage("authMessage","Diiwaangelintu way guulaysatay. Sug oggolaanshaha maamulka Al-Bayaan.","success");
   }else{
    setMessage("authMessage","Codsigaaga waa la diray. Hubi Gmail-kaaga haddii xaqiijin lagaa rabo, kadib sug oggolaanshaha maamulka.","success");
   }
   form.reset();
  }else{
   const {data,error}=await sb.auth.signInWithPassword({email,password});
   if(error)throw error;
   await identify();
   if(profile?.role!=="affiliate"&&profile?.account_status!=="approved"){
    await sb.auth.signOut();session=null;profile=null;
    throw new Error("Akoonkaaga wali admin-ku ma oggolaan. Fadlan sug oggolaanshaha.");
   }
   if(profile?.role==="affiliate"){location.replace("affiliate.html");return}
   if(profile?.role==="admin"){currentTab="overview";location.replace("admin.html#admin/overview")}
   else{const returnPath=params().slug;if(returnPath.startsWith("checkout/"))location.replace("checkout.html#"+returnPath);else location.replace("dashboard.html")}
   return;
  }
 }catch(error){setMessage("authMessage",error.message||"Codsiga lama dhammaystiri karin.","error")}
 finally{if(submit)submit.disabled=false}
};}

if(page==="teachers"){
 const form=$("#teacherApplicationForm");
 if(form)form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),val=k=>String(fd.get(k)||"").trim(),arr=k=>fd.getAll(k).map(v=>String(v).trim()).filter(Boolean);if(val("website"))return;const coursesChosen=arr("courses"),levels=arr("levels"),languages=arr("languages");if(!coursesChosen.length)return setMessage("teacherApplicationMessage","Fadlan dooro ugu yaraan hal koorso.","error");if(!levels.length)return setMessage("teacherApplicationMessage","Fadlan dooro heerka aad wax bari karto.","error");const payload={full_name:val("full_name"),email:val("email").toLowerCase(),phone:val("phone"),country:val("country")||"Somalia",city:val("city")||null,courses:coursesChosen,levels,qualification:val("qualification"),experience_years:Number(val("experience_years")||0),teaching_mode:val("teaching_mode"),languages:languages.length?languages:["English","Somali"],sample_video_url:val("sample_video_url")||null,portfolio_url:val("portfolio_url")||null,availability:val("availability")||null,expected_rate:val("expected_rate")||null,biography:val("biography"),status:"pending"};const button=form.querySelector('button[type="submit"]');if(button){button.disabled=true;button.textContent="Gudbinaya codsiga…"}try{await ensureSupabase();const {error}=await sb.from("teacher_applications").insert(payload);if(error)throw error;form.reset();setMessage("teacherApplicationMessage","Codsigaaga macallinnimo waa la helay. Maamulka Al-Bayaan ayaa dib u eegi doona shahaadooyinka, maaddooyinka iyo muunadda casharka. Tani weli ma aha aqbalaad macallinnimo.","success")}catch(error){setMessage("teacherApplicationMessage",error.message||"Codsiga lama gudbin karin. Fadlan mar kale isku day.","error")}finally{if(button){button.disabled=false;button.textContent="Gudbi codsiga macallinnimo"}}};
}
if(page==="shares"){
 const form=$("#shareApplicationForm");
 if(form)form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),val=k=>String(fd.get(k)||"").trim(),arr=k=>fd.getAll(k).map(v=>String(v).trim()).filter(Boolean);if(val("website"))return;const interests=arr("investment_interest");if(!interests.length)return setMessage("shareApplicationMessage","Fadlan dooro ugu yaraan hal meel oo aad xiisaynayso.","error");if(fd.get("terms_accepted")!=="on")return setMessage("shareApplicationMessage","Fadlan aqbal ogeysiiska iyo shuruudaha.","error");const payload={full_name:val("full_name"),email:val("email").toLowerCase(),phone:val("phone"),country:val("country")||"Somalia",city:val("city")||null,organization:val("organization")||null,investor_type:val("investor_type"),investment_range:val("investment_range"),investment_interest:interests,experience:val("experience")||null,timeline:val("timeline"),source_of_funds_confirmed:fd.get("source_of_funds_confirmed")==="on",message:val("message"),terms_accepted:true,status:"pending"};const button=form.querySelector('button[type="submit"]');if(button){button.disabled=true;button.textContent="Gudbinaya xogta…"}try{await ensureSupabase();const {error}=await sb.from("share_applications").insert(payload);if(error)throw error;form.reset();setMessage("shareApplicationMessage","Waad ku mahadsan tahay xiisaha aad u muujisay Al-Bayaan College. Xogtaadu waxay gaartay maamulka si ay kula soo xiriiraan. Tani ma aha heshiis maalgashi, mana jirto faa’iido la ballanqaaday.","success")}catch(error){setMessage("shareApplicationMessage",error.message||"Xogta lama gudbin karin. Fadlan mar kale isku day.","error")}finally{if(button){button.disabled=false;button.textContent="Gudbi xiisaha maalgashi"}}};
}
if(page==="affiliate"){
 const form=$("#affiliateRegisterForm");
 if(form)form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),name=String(fd.get("name")||"").trim(),email=String(fd.get("email")||"").trim().toLowerCase(),password=String(fd.get("password")||""),methods=fd.getAll("promotion_methods");if(password!==fd.get("confirm"))return setMessage("affiliateRegisterMessage","Passwords do not match.","error");if(!methods.length)return setMessage("affiliateRegisterMessage","Fadlan dooro ugu yaraan hal hab oo aad ku xayeysiinayso.","error");const val=k=>String(fd.get(k)||"").trim();const application={phone:val("phone"),country:val("country"),city:val("city"),affiliate_type:val("affiliate_type"),website_url:val("website_url"),social_links:{youtube:val("social_youtube"),facebook:val("social_facebook"),tiktok:val("social_tiktok"),instagram:val("social_instagram"),community:val("social_community")},audience_size:val("audience_size"),promotion_methods:methods,audience_description:val("audience_description"),experience_level:val("experience_level"),experience_details:val("experience_details"),referral_plan:val("referral_plan"),payout_method:val("payout_method"),payout_account_name:val("payout_account_name"),terms_accepted:fd.get("terms_accepted")==="on"};const button=form.querySelector('button[type="submit"]');if(button){button.disabled=true;button.textContent="Submitting application…"}try{await ensureSupabase();const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:name,account_type:"affiliate",affiliate_application:application}}});if(error)throw error;if(!data?.user)throw new Error("Supabase ma xaqiijin in akoonka la sameeyay. Xogta lama dirin; fadlan isku day mar kale ama la xiriir maamulka.");if(!data.session&&Array.isArray(data.user.identities)&&data.user.identities.length===0)throw new Error("Email-kan hore ayuu uga diiwaangashan yahay Al-Bayaan. Codsigan lama kaydin. Fadlan isticmaal email cusub, ama ku gal akoonkaagii hore.");if(data?.session){await identify();const {data:savedApplication,error:saveError}=await sb.from("affiliate_applications").select("id").eq("user_id",data.user.id).maybeSingle();if(saveError)throw saveError;if(!savedApplication)throw new Error("Akoonka waa la sameeyay, laakiin codsiga Affiliate-ka lama kaydin. Fadlan ha ku celin diiwaangelinta; la xiriir maamulka si loo saxo.");form.reset();await render()}else{form.reset();setMessage("affiliateRegisterMessage","Codsigaaga waa la gudbiyey oo akoonka waa la sameeyay. Hubi email-kaaga haddii xaqiijin lagaa rabo; codsigaagu wuxuu Admin-ka uga muuqan doonaa marka xaqiijinta Supabase dhammaato.","success")}}catch(error){setMessage("affiliateRegisterMessage",error.message||"Codsiga affiliate lama gudbin karin.","error")}finally{if(button){button.disabled=false;button.textContent="Gudbi codsiga Affiliate"}}};
 const switchButton=$("#switchAffiliateAccount");if(switchButton)switchButton.onclick=async()=>{await sb.auth.signOut();session=null;profile=null;location.href="affiliate.html"};
 const refreshButton=$("#refreshAffiliateStatus");if(refreshButton)refreshButton.onclick=async()=>{refreshButton.disabled=true;try{await identify();await render()}catch(error){alert(error.message||"Could not refresh status")}finally{refreshButton.disabled=false}};
 const logoutButton=$("#affiliateLogout");if(logoutButton)logoutButton.onclick=async()=>{await sb.auth.signOut();session=null;profile=null;location.href="affiliate.html"};
}
if(page==="reset"&&$("#newPasswordForm"))$("#newPasswordForm").onsubmit=async e=>{e.preventDefault();try{await ensureSupabase();const f=new FormData(e.currentTarget),password=f.get("password");if(password!==f.get("confirm"))return setMessage("newPasswordMsg","Passwords do not match.","error");const {error}=await sb.auth.updateUser({password});if(error)return setMessage("newPasswordMsg",error.message,"error");setMessage("newPasswordMsg","Password updated. You can now sign in with your new password.","success");setTimeout(()=>go("dashboard"),1200)}catch(error){setMessage("newPasswordMsg",error.message,"error")}};
if(page==="checkout"){const referralInput=$("#checkoutReferralCode"),applyReferral=$("#applyCheckoutReferral");if(applyReferral)applyReferral.onclick=async()=>{const code=String(referralInput?.value||"").trim().toUpperCase();if(!code){setMessage("checkoutReferralMessage","Fadlan geli referral code-ka.","error");return}applyReferral.disabled=true;applyReferral.textContent="Checking…";try{const checkoutParts=params().slug.split("/"),checkoutType=checkoutParts[0],checkoutId=checkoutParts[1];const {data,error}=await sb.rpc("apply_affiliate_referral_code",{p_code:code});if(error)throw error;if(!data?.valid||!data?.applied)throw new Error(data?.message||"Referral code-ka lama adeegsan karin.");profile={...profile,referral_code_used:data.referral_code||code,referral_discount_percent:Number(data.discount_percent||0)};const offeringNow=checkoutType==="course"?courses.find(x=>x.id===checkoutId):packages.find(x=>x.id===checkoutId);const original=Number(offeringNow?.price||0);const discount=Math.round((original*Number(data.discount_percent||0)/100+Number.EPSILON)*100)/100;const total=Math.round((original-discount+Number.EPSILON)*100)/100;const row=$("#checkoutDiscountRow"),value=$("#checkoutDiscountValue"),totalNode=$("#checkoutTotal");if(row)row.hidden=discount<=0;if(value)value.textContent="-"+money(discount)+" ("+Number(data.discount_percent||0)+"%)";if(totalNode)totalNode.textContent=money(total);setMessage("checkoutReferralMessage","Waa la aqbalay! Waxaad heshay "+Number(data.discount_percent||0)+"% qiimo-dhimis.","success");if(referralInput)referralInput.value=code;}catch(error){setMessage("checkoutReferralMessage",error.message||"Referral code-ka lama xaqiijin karin.","error")}finally{applyReferral.disabled=false;applyReferral.textContent="Apply code"}};if((profile?.referral_code_used||localStorage.getItem("albayaan-affiliate-ref"))&&applyReferral)applyReferral.click();const paymentForm=$("#payForm");if(paymentForm)paymentForm.onsubmit=submitPayment;const manualButton=$("#showManualPayment"),manualPanel=$("#manualPaymentPanel");if(manualButton&&manualPanel)manualButton.onclick=()=>{manualPanel.hidden=!manualPanel.hidden;manualButton.textContent=manualPanel.hidden?"Use manual payment instead":"Hide manual payment";};const sifaloButton=$("#sifaloPayButton");if(sifaloButton)sifaloButton.onclick=async()=>{const parts=params().slug.split("/");const type=parts[0],id=parts[1];if(!type||!id)return setMessage("sifaloPayMessage","Please select a course again before paying.","error");sifaloButton.disabled=true;sifaloButton.textContent="Connecting securely…";try{const {data,error}=await sb.functions.invoke("sifalo-checkout",{body:{action:"create",type,id}});if(error)throw error;if(!data?.checkout_url)throw new Error(data?.message||"Secure checkout is not configured yet. Please use manual payment or contact the college.");location.assign(data.checkout_url)}catch(error){let paymentError=error?.message||"Secure checkout is temporarily unavailable.";try{const response=error?.context;if(response&&typeof response.clone==="function"){const details=await response.clone().json();if(details?.error)paymentError=details.error;}}catch(_){}setMessage("sifaloPayMessage",paymentError,"error");sifaloButton.disabled=false;sifaloButton.innerHTML='Try secure payment again <span aria-hidden="true">↗</span>'}};}
if(page==="payments")$$(".payment-copy-btn").forEach(button=>button.onclick=()=>copyPaymentNumber(button));
if(page==="dashboard")bindStudentNotifications();
if(page==="affiliate")loadAffiliateDashboard().catch(error=>{const area=$("#affiliateApp");if(area)area.innerHTML=msg(error.message||"Affiliate dashboard failed to load.","error")});
if(page==="practice")bindPractice();
if(page==="learn"){
 $$(".material").forEach(b=>b.onclick=async()=>{const tab=window.open("about:blank","_blank");if(!tab)return alert("Please allow pop-ups to open course materials.");tab.opener=null;const {data,error}=await sb.storage.from("course-materials").createSignedUrl(b.dataset.path,600);if(error){tab.close();return alert(error.message)}tab.location.href=data.signedUrl});
 $$(".lesson-complete-btn").forEach(button=>button.onclick=async()=>{
  if(button.dataset.completed==="true")return;
  button.disabled=true;button.textContent="Waa la kaydinayaa…";
  const content=$("#learnContent"),courseId=content?.dataset.courseId,lessonId=button.dataset.lessonId;
  const {error}=await sb.from("student_lesson_progress").insert({student_id:session.user.id,course_id:courseId,lesson_id:lessonId});
  if(error&&error.code!=="23505"){button.disabled=false;button.textContent="Mar kale isku day";alert(error.message||"Casharka lama calaamadin karin.");return}
  button.dataset.completed="true";button.textContent="✓ Waa dhammaaday";
  const state=button.closest(".lesson-completion-row")?.querySelector(".lesson-completion-state");if(state)state.textContent="✓ Casharkan waa la dhammaystiray";
  const done=content.querySelectorAll('.lesson-complete-btn[data-completed="true"]').length,total=Number(content.dataset.totalLessons||0);
  const caption=$(".course-progress-caption"),bar=$(".course-progress-track span");if(caption)caption.textContent=done+" / "+total+" cashar ayaa la dhammaystiray";if(bar)bar.style.width=(total?Math.round(done/total*100):0)+"%";
  if(total>0&&done===total)await loadCourseQuizPanel(courseId);
  location.reload();
 });
 bindCourseQuiz();
}
if(page==="bootstrap")$("#bootstrapForm").onsubmit=async e=>{e.preventDefault();const code=new FormData(e.currentTarget).get("code");const {error}=await sb.rpc("bootstrap_first_admin",{p_code:code});if(error)setMessage("bootstrapMsg",error.message,"error");else{await identify();setMessage("bootstrapMsg","First administrator activated. Bootstrap is permanently locked.","success");setTimeout(()=>go("admin"),900)}};
if(page==="admin"){$$(".admin-nav-btn, .admin-quick-link").forEach(b=>b.onclick=()=>{
 const nextTab=b.dataset.tab;
 if(!nextTab||nextTab===currentTab)return;
 if(currentTab==="course-content"&&hasUnsavedCourseChanges()&&!confirm("The open course has unsaved changes. Discard them and leave Course Content?"))return;
 if(currentTab==="course-content")clearCourseEditor();
 currentTab=nextTab;
 if(nextTab==="students"){currentStudentPage=1}
 if(nextTab==="account-requests"){currentAccountRequestPage=1}
 history.replaceState(null,"",location.pathname+"#admin/"+nextTab);
 $$(".admin-nav-btn").forEach(x=>{x.classList.toggle("active",x.dataset.tab===nextTab);if(x.dataset.tab===nextTab)x.setAttribute("aria-current","page");else x.removeAttribute("aria-current")});
 const meta=adminPageMeta(nextTab),heading=$("#adminPageTitle"),description=$("#adminPageDescription");
 if(heading)heading.textContent=meta[0];
 if(description)description.textContent=meta[1];
 scrollAdminToTop();
 loadAdmin().then(scrollAdminToTop)
})}
}
function $$(s){return [...document.querySelectorAll(s)]}
function filterCourses(){const q=$("#courseSearch").value.toLowerCase(),l=$("#courseFilter").value;const filtered=courses.filter(c=>(!l||c.level===l)&&[c.title,c.subject,c.description].join(" ").toLowerCase().includes(q));$("#courseGrid").innerHTML=filtered.length?filtered.map(courseCard).join(""):'<div class="empty">No matching courses.</div>'}
let paymentSubmitting=false;
async function submitPayment(e){
 e.preventDefault();
 if(paymentSubmitting)return;
 const form=e.currentTarget,fields=new FormData(form),file=fields.get("proof"),button=form.querySelector('button[type="submit"]');
 if(!file||!file.size)return setMessage("payMessage","Choose a payment image smaller than 5 MB.","error");
 if(file.size>5*1024*1024)return setMessage("payMessage","Choose a payment image smaller than 5 MB.","error");
 if(!["image/jpeg","image/png","image/webp"].includes(file.type))return setMessage("payMessage","Upload a JPG, PNG or WebP image.","error");
 const {slug}=params(),[type,id]=slug.split("/");
 if(type!=="course"&&type!=="package")return setMessage("payMessage","The selected offering is invalid. Return to the course page and try again.","error");
 const originalLabel=button?.textContent||"Submit payment request";
 const path=session.user.id+"/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
 let uploaded=false;
 paymentSubmitting=true;
 if(button){button.disabled=true;button.setAttribute("aria-busy","true");button.innerHTML='<span class="inline-spinner" aria-hidden="true"></span>Submitting…'}
 form.setAttribute("aria-busy","true");
 const message=$("#payMessage");
 if(message)message.innerHTML='<div class="notice payment-progress" role="status" aria-live="polite"><span class="inline-spinner" aria-hidden="true"></span><span>Submitting your payment request securely. Please wait…</span></div>';
 try{
  const {error:uploadError}=await sb.storage.from("payment-proofs").upload(path,file,{contentType:file.type,upsert:false});
  if(uploadError)throw uploadError;
  uploaded=true;
  const args={p_course_id:type==="course"?id:null,p_package_id:type==="package"?id:null,p_payment_method_id:fields.get("method"),p_transaction_reference:fields.get("reference"),p_proof_file_path:path};
  const {error}=await sb.rpc("submit_payment_request",args);
  if(error)throw error;
  uploaded=false;
  form.reset();
  setMessage("payMessage","Payment request submitted successfully. The college will verify your transaction before granting access.","success");
 }catch(error){
  if(uploaded){
   const status=Number(error?.status||error?.context?.status||0);
   if(status>=400&&status<500)await sb.storage.from("payment-proofs").remove([path]).catch(()=>{});
  }
  setMessage("payMessage",error?.message||"Your payment request could not be submitted. Please check your connection and try again.","error");
 }finally{
  paymentSubmitting=false;
  form.removeAttribute("aria-busy");
  if(button){button.disabled=false;button.removeAttribute("aria-busy");button.textContent=originalLabel}
 }
}
async function changePassword(e){e.preventDefault();const p=new FormData(e.currentTarget).get("password");const {error}=await sb.auth.updateUser({password:p});setMessage("passwordMsg",error?.message||"Your password has been updated.","success")}
function bindAdmin(){
$$(".proof").forEach(b=>b.onclick=async()=>{const {data,error}=await sb.storage.from("payment-proofs").createSignedUrl(b.dataset.path,600);if(error)return alert(error.message);window.open(data.signedUrl,"_blank","noopener")});
$$(".delete-proof").forEach(b=>b.onclick=async()=>{if(!confirm("Permanently delete this payment screenshot? The payment record and review history will remain."))return;const label=b.textContent;b.disabled=true;b.setAttribute("aria-busy","true");b.innerHTML='<span class="inline-spinner" aria-hidden="true"></span>Deleting…';try{const result=await adminAction("delete_payment_proof",{payment_request_id:b.dataset.id});if(result.error)throw new Error(result.error);await loadAdmin()}catch(error){alert(error.message||"The payment screenshot could not be deleted.");b.disabled=false;b.removeAttribute("aria-busy");b.textContent=label}});

$$(".approve").forEach(b=>b.onclick=async()=>{if(!confirm("Confirm the payment against the transaction record?"))return;const {error}=await sb.rpc("approve_payment_request",{p_request_id:b.dataset.id,p_note:null});if(error)alert(error.message);else await render()});
$$(".reject").forEach(b=>b.onclick=async()=>{const note=prompt("Reason for rejection (optional):");if(note===null)return;const {error}=await sb.rpc("reject_payment_request",{p_request_id:b.dataset.id,p_note:note});if(error)alert(error.message);else await render()});
if($("#sectionForm"))$("#sectionForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const {error}=await sb.from("course_sections").insert({course_id:f.get("course_id"),title:f.get("title"),display_order:0,is_published:true});setMessage("sectionMsg",error?.message||"Section created.","success");await fillContentSelects()};
if($("#lessonForm"))$("#lessonForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const {data:section}=await sb.from("course_sections").select("course_id").eq("id",f.get("section_id")).single();const {error}=await sb.from("lessons").insert({course_id:section.course_id,section_id:f.get("section_id"),title:f.get("title"),description:f.get("description"),video_provider:f.get("video_url")?"youtube":null,video_url:f.get("video_url")||null,is_published:true});setMessage("lessonMsg",error?.message||"Lesson created.","success");await fillContentSelects()};
if($("#materialForm"))$("#materialForm").onsubmit=async e=>{
 e.preventDefault();
 const form=e.currentTarget,f=new FormData(form),lessonId=String(f.get("lesson_id")||""),file=f.get("file");
 const submit=form.querySelector("button");
 const supported=["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.oasis.opendocument.text","application/vnd.oasis.opendocument.presentation","application/vnd.oasis.opendocument.spreadsheet","application/rtf","text/plain","text/csv","image/jpeg","image/png","image/webp","audio/mpeg","audio/mp4","audio/wav","audio/ogg","video/mp4","video/webm","video/quicktime"];
 const extension=(file?.name||"").split(".").pop().toLowerCase();
 const mimeFallback={pdf:"application/pdf",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",xls:"application/vnd.ms-excel",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",odt:"application/vnd.oasis.opendocument.text",odp:"application/vnd.oasis.opendocument.presentation",ods:"application/vnd.oasis.opendocument.spreadsheet",rtf:"application/rtf",txt:"text/plain",csv:"text/csv",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime"};
 const detectedMime=file?.type||"";const mime=supported.includes(detectedMime)?detectedMime:(mimeFallback[extension]||detectedMime);
 if(!file||!file.size)return setMessage("materialMsg","Choose a course material file first.","error");
 if(file.size>50*1024*1024)return setMessage("materialMsg","This file exceeds the 50 MB upload limit.","error");
 if(!supported.includes(mime))return setMessage("materialMsg","This file type is not supported. Choose a PDF, Office document, image, audio or video file.","error");
 if(submit)submit.disabled=true;
 let uploadedPath=null;
 try{
  const {data:l,error:lessonError}=await sb.from("lessons").select("course_id").eq("id",lessonId).single();
  if(lessonError)throw lessonError;
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-120);
  const path=l.course_id+"/"+lessonId+"/"+crypto.randomUUID()+"-"+safeName;
  const upload=await sb.storage.from("course-materials").upload(path,file,{contentType:mime,upsert:false});
  if(upload.error)throw upload.error;
  uploadedPath=path;
  const {error:insertError}=await sb.from("course_materials").insert({course_id:l.course_id,lesson_id:lessonId,title:String(f.get("title")||"").trim(),file_path:path,file_type:mime});
  if(insertError)throw insertError;
  setMessage("materialMsg","Course material uploaded successfully.","success");
  form.reset();
 }catch(error){
  if(uploadedPath)await sb.storage.from("course-materials").remove([uploadedPath]);
  setMessage("materialMsg",error?.message||"The material could not be uploaded. Please retry.","error");
 }finally{if(submit)submit.disabled=false;}
};
$$(".approve-student").forEach(b=>b.onclick=async()=>{if(!confirm("Approve this student account?"))return;const r=await adminAction("approve_student",{user_id:b.dataset.id});if(r.error)alert(r.error);else await loadAdmin()});
$$(".reject-student").forEach(b=>b.onclick=async()=>{if(!confirm("Reject this registration? The student will not be able to sign in."))return;const r=await adminAction("reject_student",{user_id:b.dataset.id});if(r.error)alert(r.error);else await loadAdmin()});
$$(".edit-user").forEach(b=>b.onclick=async()=>{const name=prompt("Student full name:",b.dataset.name||"");if(name===null)return;const username=prompt("Student username:",b.dataset.username||"");if(username===null)return;const r=await adminAction("update_student",{user_id:b.dataset.id,full_name:name,username});if(r.error)alert(r.error);else{setMessage("studentMsg","Student details updated.","success");await loadAdmin()}});
$$(".reset-user").forEach(b=>b.onclick=async()=>{if(!confirm("Generate a temporary password for this student?"))return;const r=await adminAction("reset_student_password",{user_id:b.dataset.id});if(r.error)return alert(r.error);alert("Temporary password for this student:\n\n"+r.temporary_password+"\n\nCopy it now and share it securely. The student should change it after signing in.")});
$$(".delete-user").forEach(b=>b.onclick=async()=>{if(!confirm("Permanently delete this student account? This is only possible when the student has no payment or course records. Otherwise suspend the account."))return;const r=await adminAction("delete_student",{user_id:b.dataset.id});if(r.error)alert(r.error);else await loadAdmin()});
$$(".suspend-user").forEach(b=>b.onclick=async()=>{if(!confirm((b.dataset.state==="suspend"?"Suspend":"Restore")+" this student account?"))return;const r=await adminAction(b.dataset.state+"_user",{user_id:b.dataset.id});if(r.error)alert(r.error);else await loadAdmin()});
$$(".access-user").forEach(button=>button.onclick=async()=>{
 const {panel,request}=activateStudentPanel("grant","Loading available courses…");if(!panel)return;
 const [{data:existing,error:existingError},{data:allCourses,error:courseError}]=await Promise.all([sb.from("course_entitlements").select("course_id,status,expires_at").eq("student_id",button.dataset.id),sb.from("courses").select("id,title,subject,level,price,is_published").order("display_order")]);
 if(!isStudentPanelCurrent("grant",request))return;
 if(existingError||courseError){panel.innerHTML='<div class="panel">'+msg((existingError||courseError).message,"error")+'</div>';return}
 const now=Date.now(),alreadyPaid=new Set((existing||[]).filter(x=>x.status==="active"&&(!x.expires_at||new Date(x.expires_at).getTime()>now)).map(x=>x.course_id)),available=allCourses||[];
 panel.innerHTML='<div class="panel grant-course-panel"><div class="admin-card-heading"><div><span class="eyebrow">STUDENT ENROLMENT</span><h3>Grant course access</h3><p class="muted">Select one or more courses. Every successful grant appears as Paid in the student dashboard.</p></div><button class="btn light small" type="button" id="closeGrantPanel">Close</button></div><form id="grantAccessForm"><div class="grant-course-grid">'+(available.length?available.map(c=>'<label class="grant-course-option '+(alreadyPaid.has(c.id)?"is-paid":"")+'"><input type="checkbox" class="grant-course-choice" value="'+c.id+'" '+(alreadyPaid.has(c.id)?"checked disabled":"")+'><span class="grant-course-copy"><strong>'+esc(c.title)+'</strong><small>'+esc(c.subject||"Course")+' · '+esc(c.level||"")+' · '+money(c.price)+'</small><span class="grant-course-state">'+(alreadyPaid.has(c.id)?'<span class="pill paid">Already paid</span>':'Available to grant')+'</span></span></label>').join(""):'<div class="empty">No courses are available to grant.</div>')+'</div><div class="grant-course-footer"><span class="muted">Select as many courses as needed.</span><button class="btn" type="submit" '+(available.length?"":"disabled")+'>Grant selected courses</button></div><div id="grantAccessMessage" aria-live="polite"></div></form></div>';
 $("#closeGrantPanel").onclick=closeStudentPanels;
 $("#grantAccessForm").onsubmit=async event=>{
  event.preventDefault();const form=event.currentTarget,submit=form.querySelector('button[type="submit"]'),selected=[...form.querySelectorAll(".grant-course-choice:checked:not(:disabled)")];
  if(!selected.length)return setMessage("grantAccessMessage","Choose at least one course that is not already granted.","error");
  submit.disabled=true;let granted=0,failures=[];
  for(const choice of selected){const {error:grantError}=await sb.rpc("admin_grant_course_access",{p_student_id:button.dataset.id,p_course_id:choice.value});if(grantError)failures.push(grantError.message||"A course could not be granted.");else{granted++;choice.disabled=true;const state=choice.closest(".grant-course-option")?.querySelector(".grant-course-state");if(state)state.innerHTML='<span class="pill paid">Paid · Granted</span>';choice.closest(".grant-course-option")?.classList.add("is-paid")}}
  setMessage("grantAccessMessage",granted+" course"+(granted===1?"":"s")+" granted successfully."+(failures.length?" "+failures.join(" "):""),failures.length?"error":"success");submit.disabled=false;
 };
});
$$(".view-access").forEach(b=>b.onclick=async()=>{
 const {panel,request}=activateStudentPanel("access","Loading course access…");if(!panel)return;
 const {data,error}=await sb.from("course_entitlements").select("id,status,expires_at,starts_at,course_id").eq("student_id",b.dataset.id).order("created_at",{ascending:false});
 if(!isStudentPanelCurrent("access",request))return;
 if(error){panel.innerHTML='<div class="panel">'+msg(error.message,"error")+'</div>';return}
 panel.innerHTML='<div class="panel"><div class="admin-card-heading"><div><span class="eyebrow">STUDENT ACCESS</span><h3>Manage course access</h3><p class="muted">Review and revoke this student’s existing course permissions.</p></div><button type="button" class="btn light small" id="closeAccessPanel">Close</button></div>'+(data?.length?'<div class="tablewrap"><table class="table"><thead><tr><th>Course</th><th>Status</th><th>Access</th><th>Action</th></tr></thead><tbody>'+data.map(e=>'<tr><td>'+esc(courses.find(c=>c.id===e.course_id)?.title||"Course")+'</td><td><span class="pill '+(e.status==="active"?"active":"revoked")+'">'+esc(e.status)+'</span></td><td>Permanent</td><td>'+(e.status==="active"?'<button class="btn danger small revoke-access" data-id="'+e.id+'">Revoke</button>':'—')+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">No course access records.</div>')+'</div>';
 $("#closeAccessPanel").onclick=closeStudentPanels;
 $$(".revoke-access").forEach(rb=>rb.onclick=async()=>{
  if(!confirm("Revoke this student's access to this course?"))return;
  const {error:revokeError}=await sb.from("course_entitlements").update({status:"revoked",revoked_at:new Date().toISOString()}).eq("id",rb.dataset.id);
  if(revokeError)setMessage("studentMsg",revokeError.message,"error");
  else if(isStudentPanelCurrent("access",request))b.click();
 });
});

$$(".save-package").forEach(b=>b.onclick=async()=>{const id=b.dataset.id,select=$('.package-courses[data-id="'+id+'"]'),chosen=[...select.selectedOptions].map(x=>x.value),name=$('.package-name[data-id="'+id+'"]').value.trim(),price=Number($('.package-price[data-id="'+id+'"]').value),description=$('.package-description[data-id="'+id+'"]').value.trim();if(!name||!Number.isFinite(price)||price<=0)return alert("Enter a valid package name and price.");const update=await sb.from("packages").update({name,price,description,updated_at:new Date().toISOString()}).eq("id",id);if(update.error)return alert(update.error.message);const del=await sb.from("package_courses").delete().eq("package_id",id);if(del.error)return alert(del.error.message);if(chosen.length){const ins=await sb.from("package_courses").insert(chosen.map(course_id=>({package_id:id,course_id})));if(ins.error)return alert(ins.error.message)}await logAdminActivity("package_updated","package",id,{name,price,course_count:chosen.length});await refreshPublicPackages();await loadAdmin()});
if($("#saveMethods"))$("#saveMethods").onclick=async()=>{let error=null;for(const input of $$(".method-number")){const r=await sb.from("payment_methods").update({account_reference:input.value}).eq("id",input.dataset.id);if(r.error)error=r.error}if(!error)await logAdminActivity("payment_methods_updated","payment_method",null,{updated_count:$(".method-number").length});setMessage("settingsMsg",error?.message||"Payment methods updated.","success");await loadPaymentMethods()};

if($("#courseCreateForm"))$("#courseCreateForm").onsubmit=async event=>{event.preventDefault();const form=event.currentTarget,f=new FormData(form),payload={title:String(f.get("title")).trim(),slug:String(f.get("slug")).trim().toLowerCase(),subject:String(f.get("subject")).trim(),category:String(f.get("category")).trim(),level:String(f.get("level")),price:Number(f.get("price")),duration_value:Number(f.get("duration_value")),duration_unit:String(f.get("duration_unit")),lesson_count:Number(f.get("lesson_count")||0),display_order:Number(f.get("display_order")||0),description:String(f.get("description")).trim(),is_published:true};if(!payload.title||!payload.slug||!Number.isFinite(payload.price)||payload.price<=0||!Number.isFinite(payload.duration_value)||payload.duration_value<1)return setMessage("courseCreateMsg","Check the course title, slug, price and duration.","error");const button=form.querySelector('button[type="submit"]');button.disabled=true;try{const {error}=await sb.from("courses").insert(payload);if(error)throw error;await refreshPublicCourses();await loadAdmin();const a=$("#adminArea");if(a)a.insertAdjacentHTML("afterbegin",msg("Course created and published. Open it to add levels and lessons.","success"))}catch(error){setMessage("courseCreateMsg",error?.message||"Course creation failed.","error");button.disabled=false}};
$$(".edit-course").forEach(button=>button.onclick=()=>openCourseEditor(button.dataset.id));


$$(".toggle-course").forEach(button=>button.onclick=async()=>{const publish=button.dataset.state==="publish";if(!confirm((publish?"Publish":"Unpublish")+" this course?"))return;const {error}=await sb.from("courses").update({is_published:publish,updated_at:new Date().toISOString()}).eq("id",button.dataset.id);if(error)alert(error.message);else{await refreshPublicCourses();await loadAdmin()}});
if($("#siteContentForm"))$("#siteContentForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget),payload={};for(const key of ["hero_title_en","hero_title_so","hero_subtitle_en","hero_subtitle_so","hero_description_en","hero_description_so","intro_title_en","intro_title_so","intro_description_en","intro_description_so"])payload[key]=String(f.get(key)||"").trim();payload.updated_at=new Date().toISOString();const {error}=await sb.from("site_content").update(payload).eq("id",true);if(!error)await logAdminActivity("homepage_content_updated","site_content",null,{});setMessage("siteContentMsg",error?.message||"Homepage content updated.",error?"error":"success")};
if($("#adminPassword"))$("#adminPassword").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget),p=f.get("password");if(p!==f.get("confirm"))return setMessage("adminPassMsg","Passwords do not match.","error");const {error}=await sb.auth.updateUser({password:p});setMessage("adminPassMsg",error?.message||"Administrator password updated.","success")};
}
const year=$("#year");if(year)year.textContent=new Date().getFullYear();const menuButton=$("#menu"),mainLinks=$("#links");menuButton.onclick=()=>{const open=!mainLinks.classList.contains("open");mainLinks.classList.toggle("open",open);menuButton.setAttribute("aria-expanded",String(open))};$("#logoutBtn").onclick=async()=>{try{await ensureSupabase();const {error}=await sb.auth.signOut();if(error)return alert(error.message);session=null;profile=null;location.assign("index.html");}catch(error){alert(error.message)}};$("#language").onclick=()=>{lang=lang==="en"?"so":"en";localStorage.setItem("albayaan-language",lang);render()};
mainLinks.addEventListener("click",event=>{const link=event.target.closest("a[href]");if(!link)return;event.preventDefault();mainLinks.classList.remove("open");menuButton.setAttribute("aria-expanded","false");location.assign(link.href)});
function showRenderError(error){console.error("Page render failed",error);app.innerHTML=shell("Unable to load","",msg(error?.message||"The page could not be loaded. Please retry.","error")+'<button class="btn small" id="retryPageRender" type="button">Try again</button>');const retry=$("#retryPageRender");if(retry)retry.onclick=()=>render().catch(showRenderError)}window.addEventListener("hashchange",()=>render().catch(showRenderError));window.addEventListener("pageshow",()=>{if(params().page==="admin")scrollAdminToTop()});render().catch(showRenderError);
})();

/* Persistent light/dark appearance preference; presentation-only, no API calls. */
(()=>{const root=document.documentElement;let saved="light";try{saved=localStorage.getItem("albayaan-theme")||"light"}catch(_){}const paint=mode=>{root.dataset.theme=mode;const b=document.getElementById("themeToggle");if(b){b.textContent=mode==="dark"?"☀ Light":"☾ Dark";b.setAttribute("aria-label",mode==="dark"?"Switch to light mode":"Switch to dark mode")}try{localStorage.setItem("albayaan-theme",mode)}catch(_){}};const mount=()=>{const nav=document.querySelector(".navright");if(!nav||document.getElementById("themeToggle"))return;const b=document.createElement("button");b.type="button";b.id="themeToggle";b.className="theme-toggle";b.addEventListener("click",()=>paint(root.dataset.theme==="dark"?"light":"dark"));const menu=nav.querySelector(".mobile-menu");nav.insertBefore(b,menu||null);paint(root.dataset.theme||saved)};paint(saved);if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount()})();



/* Al-Bayaan College PWA: show install help automatically on every web visit. */
(()=> {
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("/service-worker.js").catch(err => console.warn("PWA offline support unavailable", err)), { once: true });
  }
  let installPrompt = null;
  let card = null;
  let promptShown = false;
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const makeCard = () => {
    if (card || isStandalone() || promptShown) return;
    promptShown = true;
    card = document.createElement("aside");
    card.id = "albayaanPwaInstall";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-label", "Install Al-Bayaan College");
    card.style.cssText = "position:fixed;z-index:99999;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:min(360px,calc(100vw - 32px));box-sizing:border-box;padding:16px;border:1px solid rgba(148,163,184,.35);border-radius:20px;background:var(--card-bg,#fff);color:var(--text,#162E4B);box-shadow:0 16px 48px rgba(15,23,42,.24);font:inherit";
    card.innerHTML = '<div style="display:flex;align-items:center;gap:12px"><div style="width:56px;height:56px;box-sizing:border-box;padding:4px;display:grid;place-items:center;flex:none;border-radius:16px;background:linear-gradient(145deg,#162E4B,#2466a0);box-shadow:0 4px 12px rgba(22,46,75,.22)"><img src="/pwa-icon.svg" alt="Al-Bayaan College" width="48" height="48" style="width:48px;height:48px;object-fit:contain;border-radius:12px;background:#fff"></div><div style="min-width:0;flex:1"><strong style="display:block;font-size:15px;line-height:1.35">Ku rakib Al-Bayaan College</strong><span style="display:block;font-size:12px;line-height:1.5;opacity:.8;margin-top:3px">Ku isticmaal sida app, si degdeg ahna uga gal koorsooyinkaaga.</span></div><button type="button" data-pwa-close aria-label="Xir" style="border:0;background:transparent;color:inherit;font-size:22px;cursor:pointer;padding:2px 6px">×</button></div><div style="display:flex;gap:8px;margin-top:14px"><button type="button" data-pwa-install style="flex:1;border:0;border-radius:12px;padding:11px 14px;background:#1769aa;color:#fff;font-weight:700;cursor:pointer">Ku rakib app-ka</button><button type="button" data-pwa-later style="border:1px solid #cbd5e1;border-radius:12px;padding:11px 12px;background:transparent;color:inherit;cursor:pointer">Mar dambe</button></div><p data-pwa-help style="display:none;font-size:12px;line-height:1.55;margin:10px 0 0;opacity:.85"></p>';
    document.body.appendChild(card);
    const close = () => { card?.remove(); card = null; };
    card.querySelector("[data-pwa-close]").addEventListener("click", close);
    card.querySelector("[data-pwa-later]").addEventListener("click", close);
    card.querySelector("[data-pwa-install]").addEventListener("click", async () => {
      if (installPrompt) {
        installPrompt.prompt();
        const result = await installPrompt.userChoice.catch(() => null);
        installPrompt = null;
        if (result && result.outcome === "accepted") close();
      } else {
        const help = card.querySelector("[data-pwa-help]");
        help.style.display = "block";
        help.textContent = /iPhone|iPad|iPod/i.test(navigator.userAgent)
          ? 'Safari: taabo Share (□↑), kadib dooro “Add to Home Screen”.'
          : 'Fur menu-ga browser-ka (⋮), kadib dooro “Install app” ama “Add to Home screen”. Haddii uusan muuqan, browser-kan ama boggan weli ma buuxin shuruudaha rakibidda.';
      }
    });
  };
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
  });
  window.addEventListener("appinstalled", () => { card?.remove(); card = null; installPrompt = null; });
  // Always show once per page visit, except when already running as an installed app.
  const showOnVisit = () => { if (!isStandalone()) window.setTimeout(makeCard, 900); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showOnVisit, { once: true });
  else showOnVisit();
})();


/* Official social media links in the shared site footer. */
(()=> {
  const mountOfficialSocials=()=>{
    const footer=document.querySelector(".site-footer .footer-main");
    if(!footer||footer.querySelector(".ab-social-section"))return;
    const shell=footer.querySelector(".footer-content")||footer.querySelector(".shell");
    if(!shell)return;
    const section=document.createElement("section");
    section.className="ab-social-section";
    section.setAttribute("aria-label","Official Al-Bayaan College social media");
    section.innerHTML=`
      <div class="ab-social-heading">
        <span class="ab-social-kicker">STAY CONNECTED</span>
        <h2>Nagala Soco Baraha Rasmiga ah</h2>
        <p>La xiriir Al-Bayaan College oo nagala soco wararkii ugu dambeeyey.</p>
      </div>
      <div class="ab-social-links">
        <a class="ab-social-link ab-social-telegram" href="https://t.me/AL_bayaanonline" target="_blank" rel="noopener noreferrer" aria-label="Al-Bayaan College Telegram channel">
          <span class="ab-social-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21.7 3.4 18.5 20c-.2 1.2-.9 1.5-1.8.9l-5-3.7-2.4 2.3c-.3.3-.6.6-1.2.6l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.2L6.1 13.7 1.2 12.2c-1.1-.3-1.1-1.1.2-1.6L20.5 3.1c.9-.3 1.6.2 1.2.3Z" fill="currentColor"/></svg></span>
          <span><strong>Telegram</strong><small>Ku biir channel-keena</small></span><span class="ab-social-arrow" aria-hidden="true">↗</span>
        </a>
        <a class="ab-social-link ab-social-tiktok" href="https://www.tiktok.com/@albayaan.pro?_r=1&_t=ZS-9CbgVqaNCXV" target="_blank" rel="noopener noreferrer" aria-label="Al-Bayaan College TikTok account">
          <span class="ab-social-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M19.6 7.1a6.8 6.8 0 0 1-4.1-1.4v8.1a6.3 6.3 0 1 1-5.4-6.2v3.5a2.9 2.9 0 1 0 1.9 2.7V2h3.5c.2 2.3 1.7 4.2 4.1 4.8v.3Z" fill="currentColor"/></svg></span>
          <span><strong>TikTok</strong><small>Daawo muuqaalladeenna</small></span><span class="ab-social-arrow" aria-hidden="true">↗</span>
        </a>
        <span class="ab-social-link ab-social-facebook ab-social-pending" role="note" aria-label="Facebook page link coming soon">
          <span class="ab-social-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.2H7.7V13h2.7v8h3.1Z" fill="currentColor"/></svg></span>
          <span><strong>Facebook</strong><small>Link-ga rasmiga ah wuu soo socdaa</small></span><span class="ab-social-arrow" aria-hidden="true">…</span>
        </span>
      </div>`;
    const style=document.createElement("style");
    style.textContent=`
      .ab-social-section{max-width:1180px;margin:0 auto;padding:32px 24px 26px;border-top:1px solid #d8e3ee;text-align:center}
      .ab-social-heading{margin:0 auto 20px;max-width:560px}
      .ab-social-kicker{display:inline-block!important;font-size:11px;letter-spacing:.14em;font-weight:850!important;color:#194a73!important;background:#eaf3fb!important;border:1px solid #c6dced;border-radius:999px;padding:6px 10px;margin-bottom:10px;opacity:1!important;text-shadow:none!important}
      .ab-social-heading h2{display:block!important;margin:0;color:#123451!important;font-size:clamp(21px,3vw,28px);line-height:1.3;font-weight:850!important;opacity:1!important;text-shadow:none!important}
      .ab-social-heading p{display:block!important;margin:8px 0 0;color:#344d64!important;font-size:14px;line-height:1.7;font-weight:600!important;opacity:1!important;text-shadow:none!important}
      .ab-social-links{display:flex;justify-content:center;align-items:stretch;gap:12px;flex-wrap:wrap}
      .ab-social-link{box-sizing:border-box;display:flex;align-items:center;gap:11px;min-width:220px;max-width:300px;flex:1 1 220px;padding:13px 15px;border:1px solid #d3dfeb;border-radius:16px;background:linear-gradient(145deg,#ffffff 0%,#f3f8fd 100%);color:#173653;text-decoration:none;text-align:left;box-shadow:0 5px 16px rgba(24,58,91,.07);transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}
      a.ab-social-link:hover{transform:translateY(-3px);box-shadow:0 12px 25px rgba(20,50,80,.15);border-color:#8eafcf}
      a.ab-social-link:focus-visible{outline:3px solid #246da8;outline-offset:3px}
      .ab-social-icon{display:grid;place-items:center;flex:0 0 42px;width:42px;height:42px;border-radius:13px;color:#fff;box-shadow:0 3px 9px rgba(12,35,58,.16)}
      .ab-social-icon svg{width:23px;height:23px;display:block}
      .ab-social-telegram .ab-social-icon{background:#168ac4}.ab-social-tiktok .ab-social-icon{background:#111827}.ab-social-facebook .ab-social-icon{background:#1769d2}
      .ab-social-link strong,.ab-social-link small{display:block!important;visibility:visible!important;opacity:1!important;text-shadow:none!important}
      .ab-social-link strong{font-size:14px;line-height:1.4;font-weight:800;color:#173653!important}
      .ab-social-link small{font-size:12px;line-height:1.5;font-weight:600;color:#425a70!important;margin-top:3px}
      .ab-social-link span:not(.ab-social-icon){color:#173653}
      .ab-social-arrow{margin-left:auto;font-size:20px;font-weight:800;color:#425a70!important;opacity:1!important}
      .ab-social-pending{opacity:1;cursor:default;background:linear-gradient(145deg,#f7f9fc,#edf2f7);border-style:dashed}
      html[data-theme="dark"] .ab-social-section{border-top-color:#2b4359}
      html[data-theme="dark"] .ab-social-kicker{color:#c4e2ff;background:#16334c;border-color:#315b7b}
      html[data-theme="dark"] .ab-social-heading h2{color:#f5f9ff!important}
      html[data-theme="dark"] .ab-social-heading p{color:#d9e5f1!important}
      html[data-theme="dark"] .ab-social-kicker{color:#d8edff!important}
      html[data-theme="dark"] .ab-social-link{color:#f0f6fc;background:linear-gradient(145deg,#142b40 0%,#102238 100%);border-color:#35516b;box-shadow:0 6px 18px rgba(0,0,0,.2)}
      html[data-theme="dark"] a.ab-social-link:hover{border-color:#6e9bc2;box-shadow:0 12px 27px rgba(0,0,0,.3)}
      html[data-theme="dark"] a.ab-social-link:focus-visible{outline-color:#9ed2ff}
      html[data-theme="dark"] .ab-social-link strong,html[data-theme="dark"] .ab-social-link span:not(.ab-social-icon){color:#f0f6fc!important}
      html[data-theme="dark"] .ab-social-link small{color:#d2deea!important;font-weight:600}
      html[data-theme="dark"] .ab-social-arrow{color:#dce8f3!important}
      html[data-theme="dark"] .ab-social-pending{background:linear-gradient(145deg,#192a3b,#142437);border-color:#526579}
      @media(max-width:520px){.ab-social-section{padding:24px 14px 18px}.ab-social-links{gap:9px}.ab-social-link{min-width:0;max-width:none;flex-basis:100%;padding:11px 12px}.ab-social-icon{width:39px;height:39px;flex-basis:39px}}
      /* High-contrast typography for the official social section in both themes. */
      .site-footer .ab-social-section .ab-social-heading .ab-social-kicker{color:#16466e!important;background:#eaf3fb!important;border-color:#b9d5eb!important;opacity:1!important}
      .site-footer .ab-social-section .ab-social-heading h2{color:#102f4b!important;font-weight:850!important;opacity:1!important;text-shadow:none!important}
      .site-footer .ab-social-section .ab-social-heading p{color:#334d65!important;font-weight:600!important;opacity:1!important;text-shadow:none!important}
      .site-footer .ab-social-section .ab-social-link strong{color:#173653!important;font-weight:850!important}
      .site-footer .ab-social-section .ab-social-link small{color:#3e566d!important;font-weight:600!important}
      html[data-theme="dark"] .site-footer .ab-social-section .ab-social-heading .ab-social-kicker{color:#e0f1ff!important;background:#183750!important;border-color:#426b8a!important}
      html[data-theme="dark"] .site-footer .ab-social-section .ab-social-heading h2{color:#ffffff!important}
      html[data-theme="dark"] .site-footer .ab-social-section .ab-social-heading p{color:#e1ebf5!important}
      html[data-theme="dark"] .site-footer .ab-social-section .ab-social-link strong{color:#ffffff!important}
      html[data-theme="dark"] .site-footer .ab-social-section .ab-social-link small{color:#dce8f3!important}
      @media(prefers-reduced-motion:reduce){.ab-social-link{transition:none}}
    `;
    document.head.appendChild(style);
    footer.appendChild(section);
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountOfficialSocials,{once:true});
  else mountOfficialSocials();

  // Make legal and account-deletion information reachable from every page using this shared script.
  const mountLegalLinks=()=>{
    const footer=document.querySelector(".site-footer .footer-bottom,.site-footer .footer-main,.footer-bottom,footer");
    if(!footer||document.getElementById("ab-legal-links"))return;
    const nav=document.createElement("nav");
    nav.id="ab-legal-links";
    nav.setAttribute("aria-label","Legal information");
    nav.innerHTML='<a href="/privacy-policy.html">Privacy Policy / Siyaasadda Asturnaanta</a><a href="/terms-of-service.html">Terms of Service / Shuruudaha</a><a href="/account-deletion.html">Account deletion / Tirtiridda akoonka</a>';
    nav.style.cssText="display:flex;flex-wrap:wrap;justify-content:center;gap:10px 20px;padding:14px 20px;border-top:1px solid rgba(148,163,184,.25);font-size:12px;line-height:1.6";
    nav.querySelectorAll("a").forEach(a=>{a.style.color="inherit";a.style.textDecoration="underline";a.style.textUnderlineOffset="3px";});
    footer.appendChild(nav);
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountLegalLinks,{once:true});
  else mountLegalLinks();
})();

/* Homepage polish: readable social copy, visible student stories, and hover count-up stats. */
(()=> {
 const installHomepagePolish=()=>{
  if(document.getElementById("ab-homepage-polish"))return;
  const style=document.createElement("style");style.id="ab-homepage-polish";
  style.textContent=`
   .site-footer .ab-social-section .ab-social-heading h2{color:#123451!important;opacity:1!important;visibility:visible!important;text-shadow:none!important}
   .site-footer .ab-social-section .ab-social-heading p{color:#344d64!important;opacity:1!important;visibility:visible!important;text-shadow:none!important}
   .site-footer .ab-social-section .ab-social-kicker{color:#194a73!important;opacity:1!important}
   html[data-theme="dark"] .site-footer .ab-social-section .ab-social-heading h2{color:#f3f8ff!important}
   html[data-theme="dark"] .site-footer .ab-social-section .ab-social-heading p{color:#d5e2ef!important}
   html[data-theme="dark"] .site-footer .ab-social-section .ab-social-kicker{color:#c5e5ff!important;background:#18344d!important;border-color:#35536e!important}
   #student-stories.ab-stories{display:block!important;visibility:visible!important;opacity:1!important;min-height:280px}
   #student-stories .ab-testimonial-viewport,#student-stories .ab-testimonial-track,#student-stories .ab-testimonial-card{visibility:visible!important;opacity:1!important}
   .ab-impact-stat{cursor:pointer;transition:transform .24s ease,box-shadow .24s ease,border-color .24s ease}
   .ab-impact-stat:hover,.ab-impact-stat:focus-within{transform:translateY(-7px) scale(1.025);border-color:#69a9d8;box-shadow:0 18px 36px rgba(25,83,125,.19)}
   .ab-impact-stat strong{font-variant-numeric:tabular-nums}
   .ab-partner-track{animation-duration:6s!important}
   @media(max-width:600px){.ab-partner-track{animation-duration:7s!important}}
   @media(prefers-reduced-motion:reduce){.ab-partner-track{animation:none!important}.ab-impact-stat{transition:none}}
  `;
  document.head.appendChild(style);
  const animateStat=card=>{
   const value=card.querySelector("strong");if(!value||value.dataset.countAnimated==="true"||card.querySelector("[data-impact-stat='online']"))return;
   const raw=value.textContent.trim(),match=raw.match(/^([\d,]+)(\+|%)?$/);if(!match)return;
   const target=Number(match[1].replace(/,/g,""));if(!Number.isFinite(target)||target<=0)return;
   value.dataset.countAnimated="true";const suffix=match[2]||"",start=performance.now(),duration=950;
   const frame=now=>{const progress=Math.min(1,(now-start)/duration),eased=1-Math.pow(1-progress,3);value.textContent=Math.round(target*eased).toLocaleString("en-US")+suffix;if(progress<1)requestAnimationFrame(frame)};
   value.textContent="0"+suffix;requestAnimationFrame(frame);
  };
  const bind=()=>{
   document.querySelectorAll(".ab-impact-stat").forEach(card=>{
    if(card.dataset.hoverCountBound)return;card.dataset.hoverCountBound="true";
    card.addEventListener("pointerenter",()=>animateStat(card),{passive:true});
    card.addEventListener("focusin",()=>animateStat(card));
   });
  };
  bind();
  const root=document.getElementById("app")||document.body;
  new MutationObserver(bind).observe(root,{childList:true,subtree:true});
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installHomepagePolish,{once:true});else installHomepagePolish();
})();


/* Real impact data, student testimonials, global announcements. */
(()=>{const q=(s,r=document)=>r.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const st=document.createElement("style");st.textContent=".ab-impact-stat{cursor:pointer;transition:transform .2s,box-shadow .2s}.ab-impact-stat:hover,.ab-impact-stat:focus-visible{transform:translateY(-6px) scale(1.02);box-shadow:0 14px 30px #12345126}.ab-partner-track{animation-duration:5s!important}.ab-partner-logo span{display:none!important}.ab-partner-logo img{max-height:52px!important;max-width:145px!important;object-fit:contain!important}.ab-feedback-form{display:grid;gap:10px;max-width:700px;margin:22px auto}.ab-feedback-form input:not([type=checkbox]),.ab-feedback-form textarea{width:100%;box-sizing:border-box;padding:11px;border:1px solid #cbd5e1;border-radius:10px}.ab-feedback-consent{display:flex;gap:8px;font-size:13px}.ab-testimonial-empty{text-align:center;padding:22px}.ab-notice-root{position:relative;display:inline-flex;margin-left:8px}.ab-notice-trigger{position:relative;width:42px;height:42px;border:1px solid #cbd5e1;border-radius:12px;background:var(--surface,#fff);color:var(--text,#173653);font-size:20px;cursor:pointer}.ab-notice-count{position:absolute;top:-5px;right:-5px;border-radius:99px;background:#d92d20;color:white;padding:2px 5px;font-size:11px}.ab-notice-panel{position:absolute;z-index:9999;right:0;top:50px;width:min(360px,calc(100vw - 24px));max-height:65vh;overflow:auto;padding:14px;border:1px solid #cbd5e1;border-radius:16px;background:var(--surface,#fff);color:var(--text,#173653);box-shadow:0 18px 45px #1022382b}.ab-notice-panel[hidden]{display:none}.ab-notice-item{padding:12px 0;border-top:1px solid #e2e8f0}.ab-notice-item p{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}.site-footer .ab-social-section .ab-social-heading h2{display:block!important;visibility:visible!important;opacity:1!important;color:#123451!important;-webkit-text-fill-color:#123451!important}.site-footer .ab-social-section .ab-social-heading p{display:block!important;visibility:visible!important;opacity:1!important;color:#344d64!important;-webkit-text-fill-color:#344d64!important}html[data-theme=dark] .site-footer .ab-social-section .ab-social-heading h2{color:#f3f8ff!important;-webkit-text-fill-color:#f3f8ff!important}html[data-theme=dark] .site-footer .ab-social-section .ab-social-heading p{color:#d5e2ef!important;-webkit-text-fill-color:#d5e2ef!important";document.head.appendChild(st);
async function metrics(){try{await ensureSupabase();const r=await sb.rpc("get_public_impact_stats");if(r.error||!r.data)return;document.querySelectorAll("[data-real-stat]").forEach(card=>{const el=q("strong",card),n=Number(r.data[card.dataset.realStat]||0);if(!el)return;el.textContent=n.toLocaleString();if(card.dataset.bound)return;card.dataset.bound="1";const go=()=>{const start=performance.now();function f(t){const p=Math.min(1,(t-start)/900);el.textContent=Math.round(n*(1-Math.pow(1-p,3))).toLocaleString();if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)};card.addEventListener("pointerenter",go);card.addEventListener("focusin",go)})}catch(e){console.warn("Impact stats unavailable",e)}}
async function reviews(){const box=q("#abRealTestimonials");if(!box)return;try{await ensureSupabase();const r=await sb.from("student_testimonials").select("display_name,course_name,feedback,rating").eq("is_approved",true).eq("consent_to_publish",true).order("approved_at",{ascending:false}).limit(12);if(r.error)throw r.error;if(!r.data.length){box.innerHTML='<p class="ab-testimonial-empty">Weli ma jiraan faallooyin arday oo la xaqiijiyey.</p>';return}box.innerHTML=r.data.map(t=>'<article class="ab-testimonial-card"><span class="ab-testimonial-stars">'+("★".repeat(Math.max(1,Math.min(5,Number(t.rating)||5))))+'</span><p>“'+esc(t.feedback)+'”</p><div class="ab-testimonial-person"><span class="ab-testimonial-avatar">'+esc((t.display_name||"Arday").split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase())+'</span><span><strong>'+esc(t.display_name||"Arday")+'</strong><small>'+esc(t.course_name||"Arday Al-Bayaan College")+'</small></span></div></article>').join("")}catch(e){box.innerHTML='<p class="ab-testimonial-empty">Faallooyinka dhabta ah ayaa halkan ka muuqan doona marka xogtu diyaar noqoto.</p>'}}
function feedback(){const f=q("#abStudentFeedbackForm");if(!f||f.dataset.bound)return;f.dataset.bound="1";f.onsubmit=async e=>{e.preventDefault();const msg=q("#abFeedbackMessage"),btn=f.querySelector("button");btn.disabled=true;try{await ensureSupabase();const {data:{user}}=await sb.auth.getUser();if(!user)throw Error("Fadlan marka hore soo gal akoonkaaga ardayga.");const p=await sb.from("profiles").select("id,full_name,role,account_status").eq("id",user.id).single();if(p.error||p.data.role!=="student"||p.data.account_status!=="approved")throw Error("Faallooyinka waxaa gudbin kara arday akoonkiisa la ansixiyey.");const r=await sb.from("student_testimonials").insert({student_id:user.id,display_name:p.data.full_name||"Arday Al-Bayaan",course_name:f.elements.course_name.value.trim(),feedback:f.elements.feedback.value.trim(),rating:5,consent_to_publish:true,is_approved:false});if(r.error)throw r.error;f.reset();msg.textContent="Waad ku mahadsan tahay. Faalladaada waxay muuqan doontaa marka maamulka ansixiyo."}catch(e){msg.textContent=e.message||"Faallada lama gudbin."}finally{btn.disabled=false}}}
function bell(){if(q("#abNoticeRoot"))return;const host=q(".navright")||q("header .nav")||q("header");if(!host)return;const root=document.createElement("div");root.className="ab-notice-root";root.id="abNoticeRoot";root.innerHTML='<button type="button" class="ab-notice-trigger" id="abNoticeTrigger" aria-label="Ogeysiisyada">♧<span class="ab-notice-count" id="abNoticeCount" hidden>0</span></button><section class="ab-notice-panel" id="abNoticePanel" hidden><h3>Ogeysiisyada Al-Bayaan</h3><div id="abNoticeList">La soo gelinayaa…</div></section>';host.appendChild(root);const panel=q("#abNoticePanel"),list=q("#abNoticeList"),badge=q("#abNoticeCount");q("#abNoticeTrigger").onclick=()=>{panel.hidden=!panel.hidden;load()};document.addEventListener("click",e=>{if(!root.contains(e.target))panel.hidden=true});async function load(){try{await ensureSupabase();const r=await sb.from("announcements").select("id,title,body,published_at,created_at").eq("is_published",true).order("published_at",{ascending:false,nullsFirst:false}).order("created_at",{ascending:false}).limit(20);if(r.error)throw r.error;badge.hidden=!r.data.length;badge.textContent=Math.min(99,r.data.length);list.innerHTML=r.data.length?r.data.map(n=>'<article class="ab-notice-item"><strong>'+esc(n.title)+'</strong><p>'+esc(n.body)+'</p><small>'+new Date(n.published_at||n.created_at).toLocaleString()+'</small></article>').join(""):'<p>Weli ma jiraan ogeysiisyo cusub.</p>'}catch(e){list.textContent="Ogeysiisyada hadda lama soo qaadi karin."}}load();setInterval(load,30000);try{ensureSupabase().then(()=>sb.channel("public-announcements-bell").on("postgres_changes",{event:"*",schema:"public",table:"announcements"},load).subscribe()).catch(()=>{})}catch(e){}}
function boot(){bell();metrics();reviews();feedback();const root=q("#app")||document.body;new MutationObserver(()=>{metrics();reviews();feedback()}).observe(root,{childList:true,subtree:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
