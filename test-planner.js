/* Checks the week planner in index.html. Run: node test-planner.js */
const assert=require('assert'),h=require('fs').readFileSync(__dirname+'/index.html','utf8').split('\n');
new Function(h.join('\n').match(/<script>([\s\S]*?)<\/script>(?![\s\S]*<script>)/)[1]); // whole script parses
const line=p=>h.find(l=>l.startsWith(p)),at=p=>h.findIndex(l=>l.startsWith(p));
const src=['const iso=','const addD=','const diffD=','const week7=','function preg('].map(line).join('\n')+'\n'+h.slice(at('const isG='),at('function weekTot')).join('\n');
const D=n=>new Date(Date.UTC(2026,11,28+n)).toISOString().slice(0,10); // day 0 = Monday 28 Dec 2026
const days=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[D(+k),v]));
const S=(a,b)=>{const o={};for(;a<=b;a++)o[a]='S';return o};
function check(name,today,weeks,logged,want,ws=0){
  const st={weeks:days(weeks),ref:{date:'2026-12-04',w:18,d:0},sessions:Object.entries(days(logged)).map(([date,plan])=>({date,plan}))};
  const s=new Function('st','TODAY','L','tn','ready',src+`;return solve('${D(ws)}')`)(st,D(today),a=>a,k=>k,()=>({lvl:'none'}));
  const got=[...Array(7)].map((_,i)=>s.A[D(ws+i)]||'-').join(' ');
  console.log(got,' ',name);assert.strictEqual(got,want,name);
}
check('no history',0,S(0,6),{},'L R U R F R R');
check('Sunday workout: rest Monday',0,S(0,6),{'-1':'L'},'R L R U R F R');
check('Saturday workout only: Monday is free',0,S(0,6),{'-2':'L'},'L R U R F R R');
check('Sunday today, planning next week',-1,S(0,6),{'-1':'L'},'R L R U R F R');
check('Sunday still to come but planned',-3,{'-1':'L',...S(0,6)},{},'R L R U R F R');
check('forced Monday workout does not repeat Sunday',0,{0:'S',1:'R',2:'R',3:'R',4:'R',5:'L',6:'F'},{'-1':'U'},'Q R R R R L F');
check('logged on open days counts',3,S(3,6),{0:'L',1:'U'},'L U - F R R R');
check('missed day is rest',3,{0:'L',...S(1,6)},{},'R R R L U R F');
check('did Upper instead of planned Lower',3,{0:'L',...S(1,6)},{0:'U'},'U R R L R F R');
check('logged today stays as logged',1,S(0,6),{1:'U'},'R U R L R F R');
