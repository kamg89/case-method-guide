const iterations=600000;
const hex=(bytes:Uint8Array)=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
async function derive(password:string,salt:Uint8Array){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array(salt),iterations},key,256));
}
export async function passwordHash(password:string){
 const salt=crypto.getRandomValues(new Uint8Array(16));
 return `pbkdf2_sha256$${iterations}$${hex(salt)}$${hex(await derive(password,salt))}`;
}
export async function verifyPassword(password:string,stored:string){
 if(!/^pbkdf2_sha256\$600000\$[0-9a-f]{32}\$[0-9a-f]{64}$/.test(stored))return false;
 const [, ,salt,expected]=stored.split('$');
 const actual=hex(await derive(password,Uint8Array.from(salt.match(/../g)!,s=>parseInt(s,16))));
 let difference=0;for(let i=0;i<expected.length;i++)difference|=actual.charCodeAt(i)^expected.charCodeAt(i);
 return difference===0;
}
