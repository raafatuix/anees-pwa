// حذف حساب إيلاف من الموقع، بنفس خطوات التطبيق: نسخة المحفوظ، ثم كل ما هو مشترك (من خادمنا)، ثم الحساب نفسه
import * as a from 'firebase/app'
import * as b from 'firebase/auth'
import * as c from 'firebase/firestore/lite'
const API='https://anees-api.raafatuix.workers.dev'
const $=id=>document.getElementById(id), box=$('do'), say=(t,bad)=>{$('msg').textContent=t;$('msg').className=bad?'bad':''}
const show=id=>{for(const s of ['in','sure','done'])$(s).hidden=s!==id;say('')}
const ERR={'auth/invalid-credential':'البريد أو كلمة المرور غير صحيحة.','auth/wrong-password':'البريد أو كلمة المرور غير صحيحة.','auth/user-not-found':'البريد أو كلمة المرور غير صحيحة.','auth/invalid-email':'البريد غير صحيح.','auth/too-many-requests':'محاولات كثيرة. حاول بعد قليل.','auth/network-request-failed':'لا يوجد اتصال بالإنترنت.','auth/popup-blocked':'منع المتصفح نافذة Google. اسمح بها ثم حاول مرة أخرى.'}
const quiet=['auth/popup-closed-by-user','auth/cancelled-popup-request']
let fb
// يُبنى بـ esbuild من هذا الملف
function load(){
  if(fb)return fb
  const app=a.initializeApp({apiKey:'AIzaSyAobBLubmZrv1VEwYfRNLEUKo0v5pQXp2s',authDomain:'aneesapp2.firebaseapp.com',projectId:'aneesapp2'})
  const auth=b.initializeAuth(app,{persistence:b.inMemoryPersistence,popupRedirectResolver:b.browserPopupRedirectResolver})
  return fb={auth,b,c,db:c.getFirestore(app)}
}
async function run(f){
  box.querySelectorAll('button,input').forEach(e=>e.disabled=true)
  try{await f()}catch(e){if(!quiet.includes(e.code))say(ERR[e.code]??e.text??'تعذّر الإكمال. حاول مرة أخرى.',true)}
  box.querySelectorAll('button,input').forEach(e=>e.disabled=false)
}
const signed=u=>{$('who').textContent=u.email??'';show('sure');$('yes').focus()}
$('form').onsubmit=e=>{e.preventDefault();run(async()=>{const {auth,b}=load();signed((await b.signInWithEmailAndPassword(auth,$('mail').value.trim(),$('pass').value)).user);$('pass').value=''})}
$('google').onclick=()=>run(async()=>{const {auth,b}=load();signed((await b.signInWithPopup(auth,new b.GoogleAuthProvider())).user)})
$('forgot').onclick=()=>run(async()=>{
  const m=$('mail').value.trim();if(!m)return say('اكتب بريدك أولًا.',true)
  const {auth,b}=load();await b.sendPasswordResetEmail(auth,m);say('إن كان البريد مسجّلًا، تصل إليه رسالة لتغيير كلمة المرور.')
})
$('no').onclick=()=>run(async()=>{await fb.b.signOut(fb.auth);show('in')})
$('yes').onclick=()=>run(async()=>{
  const {auth,b,c,db}=fb,u=auth.currentUser;say('جارٍ الحذف…')
  await c.deleteDoc(c.doc(db,'users',u.uid,'private','state'))
  for(let i=0,done=false;!done;i++){
    if(i===80)throw {}
    const r=await fetch(API+'/account/clear',{method:'POST',headers:{authorization:'Bearer '+await u.getIdToken(),'content-type':'application/json'},body:'{}'}),d=await r.json()
    if(d.error==='recent-login'){await b.signOut(auth);show('in');throw {text:'مرّ وقت على الدخول. ادخل مرة أخرى لإكمال الحذف.'}}
    if(!d.ok)throw {}
    done=d.done
  }
  await b.deleteUser(u);show('done');$('done').focus()
})
load()
