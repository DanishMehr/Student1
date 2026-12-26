/* StudentOne standalone interactive practice modules */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const quiz=[
{q:"Which is the largest planet in the Solar System?",o:["Earth","Jupiter","Mars","Venus"],a:1,e:"Jupiter is the largest planet."},
{q:"What is the chemical formula of water?",o:["CO₂","O₂","H₂O","NaCl"],a:2,e:"Water is H₂O."},
{q:"Fundamental Rights are contained in which Part of the Indian Constitution?",o:["Part I","Part II","Part III","Part IV"],a:2,e:"Fundamental Rights are contained in Part III."},
{q:"Which institution issues most Indian banknotes?",o:["SEBI","Reserve Bank of India","NABARD","NITI Aayog"],a:1,e:"The RBI issues banknotes, except the one-rupee note."},
{q:"How many sides does a hexagon have?",o:["5","6","7","8"],a:1,e:"A hexagon has six sides."},
{q:"What is 15% of 200?",o:["15","20","30","35"],a:2,e:"0.15 × 200 = 30."},
{q:"Which is the largest ocean?",o:["Atlantic","Indian","Arctic","Pacific"],a:3,e:"The Pacific is the largest ocean."},
{q:"Who composed Rajatarangini?",o:["Kalhana","Bilhana","Banabhatta","Abul Fazl"],a:0,e:"Rajatarangini is traditionally attributed to Kalhana."}
];
let qi=0,score=0,answered=false;
function drawQuiz(){
 const q=quiz[qi];$("quizProgress").textContent="Question "+(qi+1)+" of "+quiz.length+" · Score "+score;
 $("quizQuestion").textContent=q.q;$("quizOptions").innerHTML="";
 q.o.forEach((v,i)=>{const b=document.createElement("button");b.type="button";b.className="student-option";b.textContent=String.fromCharCode(65+i)+". "+v;b.onclick=()=>answer(i);$("quizOptions").append(b);});
 $("quizFeedback").textContent="";$("quizNext").disabled=true;answered=false;
}
function answer(i){
 if(answered)return;answered=true;const q=quiz[qi];if(i===q.a)score++;
 [...$("quizOptions").children].forEach((b,k)=>{b.disabled=true;if(k===q.a)b.classList.add("correct");else if(k===i)b.classList.add("incorrect");});
 $("quizFeedback").textContent=(i===q.a?"Correct. ":"Incorrect. ")+q.e;$("quizNext").disabled=false;
}
$("quizStart").addEventListener("click",()=>{qi=0;score=0;drawQuiz();});
$("quizNext").addEventListener("click",()=>{if(!answered)return;if(qi<quiz.length-1){qi++;drawQuiz();}else{$("quizQuestion").textContent="Quiz completed";$("quizOptions").innerHTML="";$("quizProgress").textContent="Final score: "+score+" / "+quiz.length;$("quizFeedback").textContent="Select Restart to attempt again.";$("quizNext").disabled=true;}});
$("quizReset").addEventListener("click",()=>{qi=0;score=0;$("quizProgress").textContent="Ready";$("quizQuestion").textContent="Select Start quiz to begin.";$("quizOptions").innerHTML="";$("quizFeedback").textContent="";$("quizNext").disabled=true;});
const tests=[
["A vehicle travels 120 km in 2 hours. What is its average speed?",["40 km/h","50 km/h","60 km/h","80 km/h"],2],
["What is 15% of 200?",["15","20","30","35"],2],
["Choose the synonym of 'abundant'.",["Scarce","Plentiful","Empty","Limited"],1],
["If 3x = 27, what is x?",["6","7","8","9"],3],
["Which is the largest ocean?",["Atlantic","Indian","Arctic","Pacific"],3],
["Find the next number: 2, 4, 8, 16, __.",["18","24","30","32"],3],
["The Preamble to the Indian Constitution begins with:",["We, the people of India","India is a Union","Parliament declares","Justice for all"],0],
["Which gas do plants absorb during photosynthesis?",["Oxygen","Nitrogen","Carbon dioxide","Hydrogen"],2],
["How many sides does a hexagon have?",["5","6","7","8"],1],
["Which is the smallest prime number?",["0","1","2","3"],2]
];
let active=false,deadline=0,interval=null;
function renderTest(){
 $("mockQuestions").innerHTML="";
 tests.forEach((q,i)=>{const card=document.createElement("fieldset");card.className="student-question";const legend=document.createElement("legend");legend.textContent=(i+1)+". "+q[0];card.append(legend);q[1].forEach((v,k)=>{const label=document.createElement("label"),input=document.createElement("input");input.type="radio";input.name="mock"+i;input.value=k;label.append(input,document.createTextNode(" "+String.fromCharCode(65+k)+". "+v));card.append(label);});$("mockQuestions").append(card);});
}
function tick(){const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));$("mockTimer").textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");if(left===0)submitTest();}
function submitTest(){
 if(!active)return;active=false;clearInterval(interval);let n=0;
 tests.forEach((q,i)=>{const v=document.querySelector('input[name="mock'+i+'"]:checked');if(v&&Number(v.value)===q[2])n++;});
 $("mockQuestions").querySelectorAll("input").forEach(x=>x.disabled=true);
 $("mockResult").hidden=false;$("mockResult").textContent="Your score: "+n+" / "+tests.length+". Correct answers: "+n+"; incorrect or unanswered: "+(tests.length-n)+".";
 $("mockSubmit").disabled=true;
}
$("mockStart").addEventListener("click",()=>{clearInterval(interval);renderTest();active=true;$("mockResult").hidden=true;$("mockSubmit").disabled=false;$("mockStatus").textContent="Test in progress · 10 questions";deadline=Date.now()+10*60*1000;tick();interval=setInterval(tick,1000);});
$("mockSubmit").addEventListener("click",submitTest);
$("mockReset").addEventListener("click",()=>{clearInterval(interval);active=false;$("mockQuestions").innerHTML="";$("mockTimer").textContent="10:00";$("mockStatus").textContent="10 questions · 10 minutes";$("mockResult").hidden=true;$("mockSubmit").disabled=true;});
document.getElementById("classGrid").addEventListener("click",e=>{
 const b=e.target.closest("[data-class-choice]");if(!b)return;
 const n=b.dataset.classChoice;document.getElementById("classResourceTitle").textContent="Class "+n+" · choose a resource";
 document.getElementById("classResourceLinks").innerHTML=[
 ['NCERT textbooks','https://ncert.nic.in/textbook.php'],
 ['ePathshala digital books','https://epathshala.nic.in/'],
 ['DIKSHA lessons','https://diksha.gov.in/'],
 ['JKBOSE syllabus and notices','https://jkbose.nic.in/'],
 ['CBSE curriculum and resources','https://cbseacademic.nic.in/']
 ].map(([t,u])=>'<a class="student-link" href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>').join("");
 document.getElementById("classResources").hidden=false;
});
})();