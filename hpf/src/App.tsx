import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Download, ImagePlus, Moon, Sun, Trash2, Upload, WandSparkles, X } from "lucide-react";

type Colour = { hex: string; count: number; percent: number; family: string };
type SavedCombo = { id: string; name: string; colours: string[]; createdAt: string };
const STORAGE_KEY = "gt-hpf-combinations-v1";
const NAME_A = ["Moss", "Ember", "Harbour", "Cedar", "Dusk", "Salt", "Orchard", "Velvet", "Clay", "Fern", "Parchment", "Indigo"];
const NAME_B = ["Study", "Garden", "Atlas", "Room", "Line", "Field", "Archive", "Drive", "Theory", "No. 01"];
const PANTONE = [["100 C","#f6eb61"],["123 C","#ffc72c"],["151 C","#ff8200"],["1655 C","#ff671f"],["1795 C","#d22630"],["186 C","#c8102e"],["214 C","#ce0058"],["2597 C","#5c2d91"],["286 C","#003da5"],["300 C","#005eb8"],["3125 C","#00a9ce"],["3265 C","#00b2a9"],["3435 C","#154734"],["347 C","#009639"],["368 C","#78be20"],["4695 C","#512f2f"],["Cool Gray 1 C","#d9d9d6"],["Cool Gray 5 C","#b1b3b3"],["Cool Gray 9 C","#75787b"],["Black C","#2d2926"],["White C","#ffffff"]] as const;

function rgb(hex: string): [number, number, number] { return [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)) as [number,number,number]; }
function toHex(c: number[]) { return "#" + c.map(v => Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("").toUpperCase(); }
function distance(a:number[],b:number[]) { return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2; }
function luminance(c:number[]) { const v=c.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}); return .2126*v[0]+.7152*v[1]+.0722*v[2]; }
function family(hex:string) {
 const [r,g,b]=rgb(hex); const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
 const l=(max+min)/510,s=delta===0?0:delta/(255-Math.abs(max+min-255));
 let h=0;if(delta){if(max===r)h=60*(((g-b)/delta)%6);else if(max===g)h=60*((b-r)/delta+2);else h=60*((r-g)/delta+4);if(h<0)h+=360;}
 if(s<.14||l<.1||l>.9)return "Neutrals";
 return h<15||h>=345?"Reds":h<45?"Earths":h<70?"Yellows":h<165?"Greens":h<200?"Teals":h<255?"Blues":h<290?"Violets":"Plums";
}
function hsl(hex:string) {
 const [r0,g0,b0]=rgb(hex).map(v=>v/255),max=Math.max(r0,g0,b0),min=Math.min(r0,g0,b0),d=max-min;
 let h=0;if(d){if(max===r0)h=((g0-b0)/d)%6;else if(max===g0)h=(b0-r0)/d+2;else h=(r0-g0)/d+4;h=Math.round(h*60);if(h<0)h+=360;}
 const s=max===min?0:d/(1-Math.abs(2*max-1));
 return [h,Math.round(s*100),Math.round((max+min)/2*100)];
}
function cmyk(hex:string) {
 const [r,g,b]=rgb(hex).map(v=>v/255),k=1-Math.max(r,g,b);
 if(k>=.999)return [0,0,0,100];
 return [r,g,b].map(v=>Math.round((1-v-k)/(1-k)*100)).concat(Math.round(k*100));
}
function pantone(hex:string) {
 const c=rgb(hex);let best:(typeof PANTONE)[number]=PANTONE[0],d=Infinity;
 PANTONE.forEach(p=>{const next=distance(c,rgb(p[1]));if(next<d){d=next;best=p;}});
 return {name:best[0],hex:best[1]};
}
function slug(s:string){return s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"gt-palette";}
function extractColours(image: HTMLImageElement): Colour[] {
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
 if(!ctx)throw new Error("Canvas is unavailable in this browser.");
 const scale=Math.min(1,100/Math.max(image.naturalWidth,image.naturalHeight));
 canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
 ctx.drawImage(image,0,0,canvas.width,canvas.height);
 const data=ctx.getImageData(0,0,canvas.width,canvas.height).data,points:number[][]=[];
 for(let i=0;i<data.length;i+=4){if(data[i+3]>150)points.push([data[i],data[i+1],data[i+2]]);}
 if(!points.length)return [];
 const k=Math.min(12,points.length),sorted=[...points].sort((a,b)=>luminance(a)-luminance(b));
 let centres=Array.from({length:k},(_,i)=>sorted[Math.floor((i+.5)*sorted.length/k)].slice()),counts:number[]=[];
 for(let pass=0;pass<9;pass++){
  const sums=centres.map(()=>[0,0,0,0]);
  for(const p of points){let bi=0,bd=Infinity;centres.forEach((c,i)=>{const d=distance(p,c);if(d<bd){bd=d;bi=i;}});const s=sums[bi];s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++;}
  counts=sums.map(s=>s[3]);centres=centres.map((c,i)=>counts[i]?[sums[i][0]/counts[i],sums[i][1]/counts[i],sums[i][2]/counts[i]]:c);
 }
 return centres.map((c,i)=>({hex:toHex(c),count:counts[i]||0,percent:+((counts[i]||0)/points.length*100).toFixed(1),family:family(toHex(c))}))
  .filter(c=>c.count>0).sort((a,b)=>b.count-a.count);
}
function makeTxt(combo:{name:string;colours:string[]}) {
 const lines=[`COLOUR GAMUT — ${combo.name}`,"",`COMBINATION: ${combo.name}`,`COLOURS: ${combo.colours.length}`,""];
 combo.colours.forEach((hex,i)=>{const [r,g,b]=rgb(hex),[hh,ss,ll]=hsl(hex),[c,m,y,k]=cmyk(hex),p=pantone(hex);
  lines.push(`COLOUR ${i+1}`,`HEX: ${hex}`,`RGB: ${r}, ${g}, ${b}`,`HSL: ${hh}°, ${ss}%, ${ll}%`,`CMYK: ${c}%, ${m}%, ${y}%, ${k}%`,`NEAREST SCREEN REFERENCE: Pantone ${p.name} (${p.hex})`,"");
 });
 lines.push("NOTE","HEX/RGB are screen values. CMYK is a mathematical sRGB conversion.","Pantone is a nearest screen-reference approximation, not a production colour match. Verify against a physical guide.");
 return lines.join("\n");
}
function downloadText(name:string,text:string){const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
function contrastInk(hex:string){return luminance(rgb(hex))>.42?"#171717":"#ffffff";}

export default function App() {
 const inputRef=useRef<HTMLInputElement>(null),[fileName,setFileName]=useState(""),[imageUrl,setImageUrl]=useState(""),[colours,setColours]=useState<Colour[]>([]),[selected,setSelected]=useState<string[]>([]),[name,setName]=useState(""),[saved,setSaved]=useState<SavedCombo[]>([]),[status,setStatus]=useState("Upload an image to extract its colour gamut."),[busy,setBusy]=useState(false),[dark,setDark]=useState(false),[dragging,setDragging]=useState(false),[filter,setFilter]=useState("All");
 useEffect(()=>{try{setSaved(JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]"));}catch{setSaved([]);}},[]);
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(saved));}catch{setStatus("Storage is full. Export your combinations to keep a copy.");}},[saved]);
 useEffect(()=>()=>{if(imageUrl)URL.revokeObjectURL(imageUrl);},[imageUrl]);
 const selectedColours=useMemo(()=>selected.map(hex=>colours.find(c=>c.hex===hex)||{hex,count:0,percent:0,family:family(hex)}),[selected,colours]);
 const shown=useMemo(()=>filter==="All"?colours:colours.filter(c=>c.family===filter),[colours,filter]);
 function addFile(file?:File) {
  if(!file)return;
  if(!file.type.startsWith("image/")){setStatus("That file is not an image. Choose PNG, JPEG, WebP or another browser-supported image.");return;}
  if(file.size>20*1024*1024){setStatus("Image exceeds 20 MB. Choose a smaller file.");return;}
  setBusy(true);setStatus("Reading image and extracting colours…");
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{try{const result=extractColours(img);setColours(result);setSelected([]);setFilter("All");setFileName(file.name);setImageUrl(old=>{if(old)URL.revokeObjectURL(old);return url;});setStatus(`${result.length} colour clusters extracted from ${file.name}.`);}catch(e){URL.revokeObjectURL(url);setStatus(e instanceof Error?e.message:"Could not analyse this image.");}finally{setBusy(false);}};
  img.onerror=()=>{URL.revokeObjectURL(url);setBusy(false);setStatus("The image could not be decoded. Try another file.");};
  img.src=url;
 }
 function toggleColour(hex:string){setSelected(current=>{if(current.includes(hex))return current.filter(c=>c!==hex);if(current.length>=6){setStatus("A combination can contain up to six colours.");return current;}return [...current,hex];});}
 function suggestName(){const a=NAME_A[Math.floor(Math.random()*NAME_A.length)],b=NAME_B[Math.floor(Math.random()*NAME_B.length)];setName(`${a} ${b}`);}
 async function copy(text:string,what:string){try{await navigator.clipboard.writeText(text);setStatus(`${what} copied to clipboard.`);}catch{setStatus("Clipboard access was blocked by the browser. Try a secure browser context.");}}
 function saveCombo(){if(selected.length<2){setStatus("Select at least two colours before saving.");return;}if(!name.trim()){setStatus("Give this combination a name first.");return;}const combo:SavedCombo={id:crypto.randomUUID(),name:name.trim(),colours:[...selected],createdAt:new Date().toISOString()};setSaved(current=>[combo,...current]);downloadText(`${slug(combo.name)}.txt`,makeTxt({name:combo.name,colours:combo.colours}));setStatus(`Saved “${combo.name}” and downloaded its colour specification.`);}
 function exportCurrent(){if(selected.length<1){setStatus("Select at least one colour to export.");return;}const exportName=name.trim()||"Gt colour combination";downloadText(`${slug(exportName)}.txt`,makeTxt({name:exportName,colours:selected}));setStatus("Colour specification downloaded.");}
 function exportStrip(){if(!selected.length){setStatus("Select colours before exporting a palette image.");return;}const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");if(!ctx)return;const width=1200,height=560,top=390;canvas.width=width;canvas.height=height;ctx.fillStyle="#ffffff";ctx.fillRect(0,0,width,height);const sw=width/selected.length;selected.forEach((hex,i)=>{ctx.fillStyle=hex;ctx.fillRect(i*sw,0,sw,top);ctx.fillStyle="#171717";ctx.font="24px monospace";ctx.fillText(hex.toUpperCase(),i*sw+24,top+55);ctx.fillStyle="#777";ctx.font="16px sans-serif";ctx.fillText(`COLOUR ${i+1}`,i*sw+24,top+90);});ctx.fillStyle="#171717";ctx.font="20px sans-serif";ctx.fillText(name.trim()||"Gt — Colour Gamut",24,520);canvas.toBlob(blob=>{if(blob){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`${slug(name||"gt-palette")}.png`;a.click();URL.revokeObjectURL(url);setStatus("Palette image exported as PNG.");}}, "image/png");}
 function loadSaved(combo:SavedCombo){setSelected(combo.colours);setName(combo.name);setStatus(`“${combo.name}” loaded into the combination editor.`);}
 function removeSaved(id:string){setSaved(current=>current.filter(c=>c.id!==id));setStatus("Saved combination deleted.");}
 const families=["All","Neutrals","Reds","Earths","Yellows","Greens","Teals","Blues","Violets","Plums"];
 return <div className={`app-shell ${dark?"theme-dark":""}`}>
  <header className="topbar"><a className="wordmark" href="#top">Gt <span>/ Colour Gamut</span></a><div className="top-actions"><span className="edition">HPF / REACT + TYPESCRIPT</span><button className="icon-button" onClick={()=>setDark(v=>!v)} aria-label={dark?"Switch to light mode":"Switch to dark mode"}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button></div></header>
  <main id="top" className="workspace">
   <section className="intro"><div className="eyebrow">IMAGE TO COLOUR SYSTEMS · iTCs</div><h1>Extract. Select.<br/><span>Compose.</span></h1><p>Turn an image into a working colour system. Select up to six colours, inspect their values, then save or export a combination.</p></section>
   <div className="work-grid">
    <section className="panel input-panel"><div className="panel-heading"><div><span className="eyebrow">01 / INPUT</span><h2>Source image</h2></div><button className="text-button" onClick={()=>inputRef.current?.click()}><Upload size={15}/> Choose image</button></div>
     <input ref={inputRef} type="file" accept="image/*" hidden onChange={e=>addFile(e.target.files?.[0])}/>
     <button className={`dropzone ${dragging?"is-dragging":""} ${imageUrl?"has-image":""}`} onClick={()=>inputRef.current?.click()} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);addFile(e.dataTransfer.files?.[0]);}} aria-label="Choose or drop an image">
      {imageUrl?<><img src={imageUrl} alt={`Uploaded source: ${fileName}`}/><span className="image-overlay"><ImagePlus size={16}/> Replace image</span></>:<span className="upload-prompt"><ImagePlus size={28}/><strong>Drop an image here</strong><small>or browse your device · PNG, JPG, WebP · 20 MB max</small></span>}
     </button>
     <div className="input-meta"><span>{fileName||"No image selected"}</span><span>{busy?"ANALYSING…":imageUrl?"IMAGE READY":"WAITING FOR INPUT"}</span></div>
     <p className="helper">Your image is processed locally in this browser. It is not uploaded to a server.</p>
    </section>
    <section className="panel output-panel"><div className="panel-heading"><div><span className="eyebrow">02 / OUTPUT</span><h2>Extracted gamut <span className="count">{colours.length||"—"}</span></h2></div><span className="micro-label">DOMINANT COLOURS</span></div>
     {!colours.length?<div className="empty-output"><div className="empty-mark">Gt</div><p>Your extracted colours will appear here.</p><small>Start by adding an image in the input panel.</small></div>:<>
      <div className="filter-row" aria-label="Filter colours by family">{families.map(f=><button key={f} className={filter===f?"filter-chip active":"filter-chip"} onClick={()=>setFilter(f)}>{f}</button>)}</div>
      <div className="swatch-grid">{shown.map(c=><button key={c.hex} className={`swatch-card ${selected.includes(c.hex)?"selected":""}`} onClick={()=>toggleColour(c.hex)} aria-pressed={selected.includes(c.hex)} title={`${c.hex} · ${c.family} · ${c.percent}%`}><span className="swatch-colour" style={{background:c.hex}}>{selected.includes(c.hex)&&<span className="check">✓</span>}</span><span className="swatch-data"><b>{c.hex}</b><small>{c.family} · {c.percent}%</small></span></button>)}</div>
     </>}
    </section>
   </div>
   <section className="panel combination-panel"><div className="panel-heading"><div><span className="eyebrow">03 / COMPOSITION</span><h2>Selected combination <span className="count">{selected.length}/6</span></h2></div><button className="text-button" onClick={()=>setSelected([])} disabled={!selected.length}><X size={14}/> Clear</button></div>
    {selected.length?<div className="selected-strip">{selected.map((hex,i)=><div key={hex} className="selected-colour" style={{background:hex,color:contrastInk(hex)}}><span>0{i+1}</span><b>{hex}</b><button onClick={()=>toggleColour(hex)} aria-label={`Remove ${hex}`}><X size={14}/></button></div>)}</div>:<div className="selection-empty">Select colours from the extracted gamut. A combination can hold up to six.</div>}
    <div className="detail-grid">{selectedColours.map((c,i)=>{const [r,g,b]=rgb(c.hex),[h,s,l]=hsl(c.hex),[cy,ma,ye,bl]=cmyk(c.hex),p=pantone(c.hex);return <article className="detail-card" key={c.hex}><div className="detail-head"><span>COLOUR 0{i+1}</span><strong>{c.hex}</strong></div><dl><div><dt>RGB</dt><dd>{r}, {g}, {b}</dd></div><div><dt>HSL</dt><dd>{h}°, {s}%, {l}%</dd></div><div><dt>CMYK</dt><dd>{cy}, {ma}, {ye}, {bl}%</dd></div><div><dt>REFERENCE</dt><dd>{p.name} <span className="reference-dot" style={{background:p.hex}}/></dd></div></dl></article>;})}</div>
    <div className="composer"><div className="name-field"><label htmlFor="combo-name">Combination name</label><div className="name-input"><input id="combo-name" value={name} maxLength={40} onChange={e=>setName(e.target.value)} placeholder="e.g. Moss Garden"/><button onClick={suggestName} title="Suggest a name" aria-label="Suggest a name"><WandSparkles size={16}/></button></div></div><div className="export-actions"><button className="button button-primary" onClick={saveCombo} disabled={selected.length<2||!name.trim()}>Save + TXT <Download size={15}/></button><button className="button" onClick={exportCurrent} disabled={!selected.length}>Export TXT</button><button className="button" onClick={exportStrip} disabled={!selected.length}>Export PNG</button><button className="button" onClick={()=>copy(selected.join("\n"),"HEX values")} disabled={!selected.length}><Copy size={15}/> Copy HEX</button></div></div>
   </section>
   <section className="saved-section"><div className="saved-heading"><div><span className="eyebrow">04 / LIBRARY</span><h2>Saved combinations <span className="count">{saved.length}</span></h2></div><span className="micro-label">STORED IN THIS BROWSER</span></div>
    {!saved.length?<p className="saved-empty">Nothing saved yet. Build a combination and save it to create your local library.</p>:<div className="saved-grid">{saved.map(combo=><article className="saved-card" key={combo.id}><div className="saved-bar">{combo.colours.map(hex=><span key={hex} style={{background:hex}}/>)}</div><div className="saved-card-body"><div><h3>{combo.name}</h3><small>{combo.colours.length} colours · {new Date(combo.createdAt).toLocaleDateString()}</small></div><div className="saved-card-actions"><button onClick={()=>loadSaved(combo)}>Load</button><button onClick={()=>downloadText(`${slug(combo.name)}.txt`,makeTxt({name:combo.name,colours:combo.colours}))}>TXT</button><button onClick={()=>removeSaved(combo.id)} aria-label={`Delete ${combo.name}`}><Trash2 size={14}/></button></div></div></article>)}</div>}
   </section>
   <div className="status-line" role="status" aria-live="polite"><span className="status-dot"/>{status}</div>
  </main>
  <footer className="footer"><span>Gt — Colour Gamut</span><span>F1 / HTML + CSS &nbsp;·&nbsp; HPF / REACT + TS + TAILWIND</span><span>IMAGE TO COLOUR SYSTEMS</span></footer>
 </div>;
}
