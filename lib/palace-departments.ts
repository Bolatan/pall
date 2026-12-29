// Initial directory details supplied by the platform administrator, not independently sourced.
export const palaceDepartmentReferences=[
 {id:'palace-department-administration-finance',name:{en:'Administration / Finance',yo:'Ìṣàkóso / Ìṣúná'},head:'Mr. Idowu Salami',supportingStaff:{en:'Tope Awoyefa and other staff members',yo:'Tope Awoyefa àti àwọn òṣìṣẹ́ mìíràn'},order:1},
 {id:'palace-department-press-office',name:{en:'Press Office',yo:'Ọ́fíìsì ìròyìn'},head:'Otunba Moses Olafare',supportingStaff:{en:'Other staff members',yo:'Àwọn òṣìṣẹ́ mìíràn'},order:2},
 {id:'palace-department-security',name:{en:'Security',yo:'Ààbò'},head:'Mr. Kolawole Emmanuel',supportingStaff:{en:'Other security officers',yo:'Àwọn òṣìṣẹ́ ààbò mìíràn'},order:3},
];
const key=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\band\b|[^a-z0-9]+/g,'');
export function palaceDepartmentMatches(ref:typeof palaceDepartmentReferences[number],row:{id?:string;data:Record<string,any>}){
 const name=typeof row.data.name==='string'?row.data.name:row.data.name?.en||'';
 return row.id==='palaceDepartments:'+ref.id||row.data.id===ref.id||key(name)===key(ref.name.en);
}
