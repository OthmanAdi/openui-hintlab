export const problems=[
 {id:'alias',title:'Two names, one list',file:'list_identity.py',code:['tags = ["oak"]','copy = tags','copy.append("ash")','print(len(tags))'],question:'What does the last line print?',answer:2,trap:1,explanation:'Assignment gives the existing list a second name. Appending through copy changes the list that tags points to.'},
 {id:'range',title:'Where does the loop stop?',file:'loop_bounds.py',code:['total = 0','for n in range(1, 4):','    total += n','print(total)'],question:'Which total reaches the print call?',answer:6,trap:10,explanation:'The stop value is excluded. The loop adds 1, 2 and 3, giving a total of 6.'}
];
export const empty=()=>({draft:'',locked:false,prediction:null,sent:null,revealed:false});
export function lock(attempt) {
 if(attempt.locked||!/^[-+]?\d+$/.test(attempt.draft.trim())||!Number.isSafeInteger(Number(attempt.draft))) return attempt;
 return {...attempt,locked:true,prediction:Number(attempt.draft)};
}
export function disclose(attempt) {return attempt.locked?{...attempt,revealed:true}:attempt;}
export function tailored(attempt,problem,targeted,general){return attempt.prediction===problem.trap?targeted:general;}