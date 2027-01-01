import { createHmac } from "node:crypto";
type GuardResult = "ok" | "duplicate" | "limited";
const records = new Map<string, { count: number; expires: number }>();
const reserve = `
if redis.call('EXISTS', KEYS[1]) == 1 then return 'duplicate' end
for i=2,#KEYS do
  if tonumber(redis.call('GET', KEYS[i]) or '0') >= tonumber(ARGV[(i-2)*2+2]) then return 'limited' end
end
redis.call('SET', KEYS[1], '1', 'EX', ARGV[1])
for i=2,#KEYS do
  local n=redis.call('INCR', KEYS[i])
  if n==1 then redis.call('EXPIRE', KEYS[i], ARGV[(i-2)*2+3]) end
end
return 'ok'
`;
export function contactKeys(secret: string, ip: string, email: string, name: string, message: string) {
  const digest = (value: string) => createHmac("sha256", secret).update(value).digest("hex");
  const gmail = email.split("@")[0].split("+")[0].replace(/\./g, "");
  const prefix = "portfolio-contact:v1:";
  return [prefix+"duplicate:"+digest(JSON.stringify([gmail,name,message])),prefix+"ip:"+digest(ip),prefix+"gmail:"+digest(gmail),prefix+"global"];
}
// Duplicate window 10m; 5 per IP/10m; 3 per Gmail/h; 80 total/day.
const args = [600,5,600,3,3600,80,86400];
export async function reserveContact(keys: string[]): Promise<GuardResult> {
  const url=process.env.PORTFOLIO_REDIS_URL?.trim(), token=process.env.PORTFOLIO_REDIS_TOKEN?.trim();
  if (url && token) {
    const endpoint=new URL(url);
    if (endpoint.protocol!=="https:" || !endpoint.hostname.endsWith(".upstash.io")) throw new Error("Invalid Redis endpoint");
    const response=await fetch(endpoint.origin,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(["EVAL",reserve,keys.length,...keys,...args]),signal:AbortSignal.timeout(3000)});
    if (!response.ok) throw new Error("Contact protection unavailable");
    const {result}=await response.json() as {result?:unknown};
    if (result!=="ok" && result!=="duplicate" && result!=="limited") throw new Error("Invalid protection response");
    return result;
  }
  if(url||token) throw new Error("Incomplete contact protection configuration");
  // Bound the warm-instance fallback; not distributed across Vercel instances.
  const now=Date.now();
  for(const [key,value] of records) if(value.expires<=now) records.delete(key);
  if(records.has(keys[0])) return "duplicate";
  if(records.size>=10000) return "limited";
  for(let i=1;i<keys.length;i++) if((records.get(keys[i])?.count??0)>=args[(i-1)*2+1]) return "limited";
  records.set(keys[0],{count:1,expires:now+args[0]*1000});
  for(let i=1;i<keys.length;i++){const old=records.get(keys[i]);records.set(keys[i],{count:(old?.count??0)+1,expires:old?.expires??now+args[(i-1)*2+2]*1000});}
  return "ok";
}
