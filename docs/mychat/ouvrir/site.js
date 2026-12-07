export async function activeSite(){
 const response=await fetch('https://smcjototzljmyontxekz.supabase.co/rest/v1/rpc/mychat_web_location',{method:'POST',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000),headers:{apikey:'sb_publishable_k2G40P_HexZOuOpptC1ilQ_OiEajJiH','content-type':'application/json'},body:'{}'});
 if(!response.ok)throw Error();const url=await response.json();
 if(typeof url!=='string'||!/^https:\/\/[a-z0-9]+(?:-[a-z0-9]+)+\.trycloudflare\.com$/.test(url))throw Error();
 return url;
}
