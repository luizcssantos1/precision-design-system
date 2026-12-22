export function audit(d){
 const lin=n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4};
 const lum=s=>{if(!/^#[0-9a-f]{6}$/i.test(s))throw Error("Invalid color "+s);const v=s.slice(1).match(/../g).map(n=>lin(parseInt(n,16)));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
 const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 const results=[];
 const add=(name,a,b,min)=>results.push({name,ratio:contrast(a,b),min});
 for(const [theme,t] of Object.entries(d.themes)){
  for(const bg of ["bg-canvas","bg-surface","bg-elevated","bg-hover"]){
   for(const role of ["text-primary","text-secondary","text-muted","status-success","status-warning","status-danger","status-info"])add(theme+" "+role+" on "+bg,t[role],t[bg],4.5);
   add(theme+" border-control on "+bg,t["border-control"],t[bg],3);
   for(const [name,a] of Object.entries(d.accents)){
    const v=a[theme];
    add(theme+" "+name+" link on "+bg,v["accent-text"],t[bg],4.5);
    add(theme+" "+name+" focus on "+bg,v["border-focus"],t[bg],3);
    add(theme+" "+name+" accent-primary on "+bg,v["accent-primary"],t[bg],3);
   }
  }
  for(const status of ["success","warning","danger","info"])add(theme+" "+status+" badge",t["status-"+status],t["status-"+status+"-bg"],4.5);
  add(theme+" danger button hover",t["status-danger"],t["status-danger-hover-bg"],4.5);
  for(const [name,a] of Object.entries(d.accents))for(const k of ["accent-primary","accent-hover"])add(theme+" "+name+" "+k,a[theme]["text-on-accent"],a[theme][k],4.5);
 }
 return results;
}
