import React,{createContext,useContext,useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Renderer,createLibrary,defineComponent} from '@openuidev/react-lang';
import {z} from 'zod';
import records from './records.json';
import {problems,empty,lock,disclose,tailored} from './domain.js';
import './style.css';
const Context=createContext(null);
function Teacher({topic,targeted,general}){
 const {a,p,update}=useContext(Context);
 const [preview,setPreview]=useState(false),[confirm,setConfirm]=useState(false);
 const hint=tailored(a,p,targeted,general);
 return <section className="teacher" aria-label="Teacher desk"><div className="deskhead"><div><h2>Choose the next move.</h2></div></div>
 <div className="topic" aria-label="Exercise focus"><b>{topic}</b></div>
 <div className="aid"><h3>Give a hint</h3><p>Preview a question tailored to the learner’s locked prediction.</p>
 {preview&&<blockquote className="hint-preview"><small>Teacher preview</small>{hint}</blockquote>}
 {a.sent?<div className="badge">✓ Hint delivered</div>:!preview?<button disabled={!a.locked||a.revealed} onClick={()=>setPreview(true)}>Preview hint</button>:<button className="solid" disabled={a.revealed} onClick={()=>update({...a,sent:hint})}>Send this hint</button>}</div>
 <div className="aid reveal"><h3>Reveal the result</h3><p>Show the output and explanation. This closes the attempt.</p>
 {a.revealed?<div className="badge">✓ Result shared</div>:confirm?<div className="confirm"><b>Close this attempt?</b><div><button onClick={()=>{update(disclose(a));setConfirm(false)}}>Confirm reveal</button><button onClick={()=>setConfirm(false)}>Cancel</button></div></div>:<button disabled={!a.locked} onClick={()=>setConfirm(true)}>Review reveal</button>}</div>
 </section>;
}
const str=x=>z.string().describe(x);
const HintDesk=defineComponent({name:'HintDesk',description:'Teacher decision desk for a specific code exercise with two model-generated hint variants.',props:z.object({topic:str('Exercise focus'),targeted:str('Question for the likely misconception'),general:str('Question for a different prediction')}),component:({props})=><Teacher {...props}/>});
const library=createLibrary({root:'HintDesk',components:[HintDesk]});
function tokenized(line){return line.split(/("[^"]*"|\b(?:for|in|print|len|range|append|\d+)\b)/g).map((token,i)=><span key={i} className={/^"/.test(token)?'string':/^\d+$/.test(token)?'num':/^(for|in)$/.test(token)?'kw':/^(print|len|range|append)$/.test(token)?'fn':''}>{token}</span>)}
function Code({p}) {return <div className="editor"><div><span className="filetab">{p.file}</span><small>Python 3</small></div><pre aria-label="Python code">{p.code.map((line,i)=><code key={i}><i aria-hidden="true">{i+1}</i>{tokenized(line)}</code>)}</pre></div>}
function Trace({problem}){
 return problem==='alias'
  ? <div className="trace" aria-label="tags and copy both point to the list oak, ash"><span>tags &amp; copy</span> → <span>["oak", "ash"]</span></div>
  : <div className="trace" aria-label="The loop visits one, two, three. Four is excluded."><span>1</span> + <span>2</span> + <span>3</span><span className="discarded">4</span></div>;
}
function Reconsider({a,update}) {
 const [editing,setEditing]=useState(false),[value,setValue]=useState(''),[error,setError]=useState('');
 if(a.revision!==undefined)return <p className="locked"><span>Prediction after hint</span><b>{a.revision}</b></p>;
 if(a.revealed)return null;
 if(!editing)return <button className="revise" onClick={()=>setEditing(true)}>Revise prediction</button>;
 const save=e=>{e.preventDefault();const result=lock({...empty(),draft:value});if(!result.locked){setError('Enter a whole number.');return}update({...a,revision:result.prediction});};
 return <form onSubmit={save}><label htmlFor="revision">Prediction after the hint</label><div><input autoFocus id="revision" inputMode="numeric" value={value} onChange={e=>{setValue(e.target.value);setError('')}}/><button className="primary">Save revision</button></div><p className="error" role="alert">{error}</p></form>;
}
function load(){try{const saved=JSON.parse(sessionStorage.getItem('hintlab-attempts-v1'));if(saved&&[0,1].includes(saved.index)&&Array.isArray(saved.attempts)&&saved.attempts.length===2)return saved;}catch{} return {index:0,attempts:[empty(),empty()]};}
function App(){
 const [state,setState]=useState(load),[learnerOnly,setLearnerOnly]=useState(false),[err,setErr]=useState(''),[finished,setFinished]=useState(false);
 const {index,attempts}=state,p=problems[index],a=attempts[index];
 useEffect(()=>{try{sessionStorage.setItem('hintlab-attempts-v1',JSON.stringify(state))}catch{}},[state]);
 const update=newA=>setState(s=>({...s,attempts:s.attempts.map((o,i)=>i===s.index?newA:o)}));
 const submit=e=>{e.preventDefault();const locked=lock(a);if(!locked.locked){setErr('Enter a whole number before locking your prediction.');return}setErr('');update(locked)};
 const next=()=>{setErr('');if(index===0){setState(s=>({...s,index:1}));}else setFinished(true)};
 return <Context.Provider value={{a,p,update}}><div className="top"><div className="wordmark">HintLab</div><div className="view-switch"><button aria-pressed={!learnerOnly} onClick={()=>setLearnerOnly(false)}>Split desk</button><button aria-pressed={learnerOnly} onClick={()=>setLearnerOnly(true)}>Learner view</button></div></div>
 <main><div className="hero" data-enter><div><h1>Predict the output.</h1><p>Read the Python, make a prediction, then use a hint to test it.</p></div><div className="progress"><span>Exercise {index+1} of 2</span><div><i className="on"/><i className={index===1?'on':''}/></div></div></div>
 <div className={'desks '+(learnerOnly?'solo':'')}><section className="learner" aria-label="Learner desk"><div className="deskhead"><div><h2>{p.title}</h2></div></div>
 <Code p={p}/><div className="exercise"><h3>{p.question}</h3>{a.locked?<p className="locked"><span>Locked prediction</span><b>{a.prediction}</b></p>:<form onSubmit={submit}><label htmlFor="prediction">Your prediction</label><div><input id="prediction" inputMode="numeric" autoComplete="off" placeholder="Enter a number" value={a.draft} onChange={e=>{update({...a,draft:e.target.value});setErr('')}}/><button className="primary">Lock prediction</button></div><p className="error" role="alert">{err}</p></form>}
 {a.sent&&<blockquote className="received"><small>Hint from your teacher</small>{a.sent}</blockquote>}
 {a.sent&&<Reconsider key={p.id} a={a} update={update}/>}
 {a.revealed?<div className="answer"><small>Python output</small><strong>{p.answer}</strong><Trace problem={p.id}/><p>{p.explanation}</p>{!finished?<button className="primary" onClick={next}>{index===0?'Next exercise':'Finish practice'}</button>:<p className="done">Practice complete. 2 exercises reviewed.</p>}</div>:<div className="status" role="status">{a.sent?(a.revision===undefined?'Compare your prediction with the hint before the reveal.':'Your original and revised predictions are saved.') : a.locked?'Prediction locked. The teacher can now share a hint.':'The result stays hidden until you lock in a prediction.'}</div>}</div></section>
 <div hidden={learnerOnly}><Renderer key={p.id} library={library} response={records[p.id].program} isStreaming={false}/></div></div>
 <footer><span>HintLab / Classroom tools</span>{!learnerOnly&&<details><summary>OpenUI model replay</summary><p>The recorded {records[p.id].model} program supplies the focus and hints. Prediction matching, delivery and reveal happen in your browser.</p><pre>{records[p.id].program}</pre></details>}</footer></main></Context.Provider>;
}
createRoot(document.getElementById('root')).render(<App/>);

