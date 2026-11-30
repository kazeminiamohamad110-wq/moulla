// Test-only SQLite/KV adapter; production uses the Durable Object binding.
export function bindCoordinator(env,Coordinator,backing=new Map()){
 const storage={async sync(){},sql:{exec(query,...args){
  let rows=[];
  if(query.startsWith('CREATE TABLE')){}
  else if(query.startsWith('SELECT')&&query.includes('WHERE key=?')){const row=backing.get(args[0]);if(row)rows=[{...row}];}
  else if(query.startsWith('SELECT')&&query.includes('pending=1'))rows=[...backing.values()].filter(x=>x.pending).map(x=>({...x}));
  else if(query.startsWith('INSERT INTO')){const [key,value]=args;backing.set(key,{key,value,pending:1,attempted:backing.get(key)?.attempted||0});}
  else if(query.startsWith('UPDATE latest SET attempted='))backing.get(args[1]).attempted=args[0];
  else if(query.startsWith('UPDATE latest SET pending=0'))backing.get(args[0]).pending=0;
  else throw Error('Unexpected SQL: '+query);
  return {toArray:()=>rows};
 }}};
 const coordinator=new Coordinator({storage},env);
 env.PMM_WRITE_COORDINATOR={idFromName:name=>name,get:()=>coordinator};
 return backing;
}
