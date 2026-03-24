import { useState, useRef } from "react";

/* ── palette ── */
const C = {
  navy:    "#0A1628",
  blue:    "#1565C0",
  blue2:   "#1976D2",
  accent:  "#2196F3",
  sky:     "#E3F2FD",
  skyMid:  "#BBDEFB",
  white:   "#FFFFFF",
  offwhite:"#F7FAFF",
  border:  "#DBEAFE",
  muted:   "#64748B",
  text:    "#0F172A",
  red:     "#DC2626",
  green:   "#16A34A",
  greenBg: "#DCFCE7",
  amber:   "#D97706",
  amberBg: "#FEF3C7",
};

const T = {
  en: {
    appName:"JOTHI INTERIOR", sub:"Smart Billing System",
    newBill:"New Bill", history:"History", lang:"தமிழ்",
    client:"Client Details", cname:"Client Name", loc:"Location",
    proj:"Project Title", date:"Bill Date", billNo:"Bill No.",
    items:"Work Items", desc:"Description", qty:"Qty", unit:"Unit",
    rate:"Rate ₹", type:"Type", amt:"Amount",
    qr:"Qty × Rate", ls:"Lump Sum",
    addWork:"+ Add Work Item",
    totals:"Summary", total:"Total Amount", adv:"Advance Paid ₹", bal:"Balance Due",
    opts:"Optional Items", addOpt:"+ Add Optional",
    notes:"Notes / Terms",
    notesPH:"Payment terms, warranty, special conditions…",
    save:"Save Bill", pdf:"Download PDF", print:"Print",
    back:"← Back", saved:"✓ Saved!",
    hist:"Bill History", noHist:"No bills saved yet.",
    view:"Open", del:"Delete",
    preview:"Bill Preview",
    works:["RCC Work","Flooring","Whitewash","Plumbing","Carpentry",
           "Labour Charge","Kitchen Work","Electrical","Painting","False Ceiling","Custom…"],
    units:["Sq.ft","Rft","Nos","L.S","Kg","Bags","Mtr"],
    namePH:"e.g. Mr. Ramesh Kumar", locPH:"e.g. Anna Nagar, Chennai",
    projPH:"e.g. Full House Renovation",
  },
  ta: {
    appName:"ஜோதி இண்டீரியர்", sub:"ஸ்மார்ட் பில்லிங் சிஸ்டம்",
    newBill:"புதிய பில்", history:"வரலாறு", lang:"English",
    client:"வாடிக்கையாளர் விவரம்", cname:"பெயர்", loc:"இடம்",
    proj:"திட்டம்", date:"தேதி", billNo:"பில் எண்",
    items:"வேலை விவரம்", desc:"விவரம்", qty:"அளவு", unit:"அலகு",
    rate:"விலை ₹", type:"வகை", amt:"தொகை",
    qr:"அளவு × விலை", ls:"மொத்த தொகை",
    addWork:"+ வேலை சேர்க்க",
    totals:"சுருக்கம்", total:"மொத்த தொகை", adv:"முன்பணம் ₹", bal:"மீதி தொகை",
    opts:"கூடுதல் பொருட்கள்", addOpt:"+ கூடுதல் சேர்",
    notes:"குறிப்புகள்",
    notesPH:"கட்டண விதிமுறைகள், உத்தரவாதம்…",
    save:"சேமிக்க", pdf:"PDF பதிவிறக்கம்", print:"அச்சிடு",
    back:"← திரும்பு", saved:"✓ சேமிக்கப்பட்டது!",
    hist:"பில் வரலாறு", noHist:"இதுவரை பில் இல்லை.",
    view:"திற", del:"நீக்கு",
    preview:"பில் முன்னோட்டம்",
    works:["RCC வேலை","தரைத்தளம்","வெள்ளையடி","பம்பிங்","மரவேலை",
           "கூலி","சமையலறை","மின்சாரம்","வண்ணம்","பால்ஸ் சீலிங்","தனிப்பயன்…"],
    units:["சதுர அடி","Rft","எண்ணிக்கை","L.S","Kg","பைகள்","மீட்டர்"],
    namePH:"எ.கா. திரு. ரமேஷ்", locPH:"எ.கா. அண்ணா நகர்",
    projPH:"எ.கா. வீடு முழு புதுப்பிப்பு",
  }
};

const uid = () => Math.random().toString(36).slice(2);
const mkItem = () => ({ id:uid(), desc:"", qty:"", rate:"", unit:"Sq.ft", type:"qr", amount:"" });
const mkOpt  = () => ({ id:uid(), desc:"", units:"", amount:"" });

function calcAmt(i) {
  if (i.type === "ls") return parseFloat(i.amount)||0;
  return (parseFloat(i.qty)||0)*(parseFloat(i.rate)||0);
}
function inr(n) {
  return "₹ " + Math.round(n).toLocaleString("en-IN");
}

/* ─── styles ─── */
const S = {
  inp: {
    width:"100%", padding:"10px 12px", borderRadius:8,
    border:`1.5px solid ${C.border}`, background:C.white,
    color:C.text, fontSize:14, boxSizing:"border-box",
    outline:"none", transition:"border 0.2s",
    fontFamily:"inherit",
  },
  sel: {
    width:"100%", padding:"10px 12px", borderRadius:8,
    border:`1.5px solid ${C.border}`, background:C.white,
    color:C.text, fontSize:14, boxSizing:"border-box",
    outline:"none", fontFamily:"inherit", cursor:"pointer",
  },
  label: { fontSize:12, fontWeight:600, color:C.muted, marginBottom:4, display:"block", textTransform:"uppercase", letterSpacing:0.5 },
  card: {
    background:C.white, border:`1px solid ${C.border}`, borderRadius:16,
    padding:"20px 20px", marginBottom:16,
    boxShadow:"0 1px 4px rgba(21,101,192,0.07)",
  },
  sectionTitle: { fontSize:13, fontWeight:700, color:C.blue, letterSpacing:1, textTransform:"uppercase", marginBottom:14, display:"flex", alignItems:"center", gap:8 },
};

/* ─── PDF generator (opens print dialog with styled HTML) ─── */
function generatePDF(bill, t) {
  const items = bill.items||[];
  const opts  = bill.optionals||[];
  const total = items.reduce((s,i)=>s+calcAmt(i),0) + opts.reduce((s,o)=>s+(parseFloat(o.amount)||0),0);
  const adv   = parseFloat(bill.advance)||0;
  const bal   = total - adv;

  const rows = items.map((item,i)=>`
    <tr style="background:${i%2===0?"#F7FAFF":"#fff"}">
      <td style="padding:9px 12px;border-bottom:1px solid #DBEAFE;text-align:center;color:#64748B;font-size:13px">${i+1}</td>
      <td style="padding:9px 12px;border-bottom:1px solid #DBEAFE;font-weight:500">${item.desc||"—"}</td>
      <td style="padding:9px 12px;border-bottom:1px solid #DBEAFE;text-align:center;font-size:12px;color:#1565C0">
        ${item.type==="ls" ? "Lump Sum" : `${item.qty||0} ${item.unit} × ₹${Number(item.rate||0).toLocaleString("en-IN")}`}
      </td>
      <td style="padding:9px 12px;border-bottom:1px solid #DBEAFE;text-align:right;font-weight:600;font-family:monospace">${inr(calcAmt(item))}</td>
    </tr>`).join("");

  const optRows = opts.map(o=>`
    <tr style="background:#EFF6FF">
      <td style="padding:8px 12px;border-bottom:1px solid #DBEAFE;text-align:center;color:#94A3B8">*</td>
      <td style="padding:8px 12px;border-bottom:1px solid #DBEAFE;color:#1565C0;font-style:italic">${o.desc||"—"}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #DBEAFE;text-align:center;font-size:12px">${o.units||"—"}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #DBEAFE;text-align:right;font-family:monospace">${inr(parseFloat(o.amount)||0)}</td>
    </tr>`).join("");

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>Jothi Interior Bill – ${bill.clientName||"Client"}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&display=swap');
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Outfit',sans-serif;color:#0F172A;background:#fff;padding:0}
  @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<div style="max-width:800px;margin:0 auto;padding:32px 36px">
  <!-- Header -->
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px">
    <div>
      <div style="font-size:28px;font-weight:800;color:#0A1628;letter-spacing:1px">JOTHI INTERIOR</div>
      <div style="font-size:13px;color:#1565C0;font-weight:600;margin-top:2px">House Renovation & Extension Work</div>
      <div style="font-size:12px;color:#64748B;margin-top:6px">Professional Interior Solutions</div>
    </div>
    <div style="text-align:right">
      <div style="background:#0A1628;color:#fff;padding:6px 18px;border-radius:6px;font-size:13px;font-weight:700">INVOICE</div>
      ${bill.billNo?`<div style="margin-top:6px;font-size:13px;color:#1565C0;font-weight:600">#${bill.billNo}</div>`:""}
      <div style="margin-top:4px;font-size:12px;color:#64748B">${bill.date||""}</div>
    </div>
  </div>

  <!-- Blue divider -->
  <div style="height:3px;background:linear-gradient(90deg,#0A1628,#2196F3,#DBEAFE);border-radius:2px;margin-bottom:24px"></div>

  <!-- Client info -->
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0;background:#F7FAFF;border:1px solid #DBEAFE;border-radius:10px;overflow:hidden;margin-bottom:24px">
    ${[["Client",bill.clientName||"—"],["Location",bill.location||"—"],["Project",bill.projectTitle||"—"]].map(([l,v],i)=>`
    <div style="padding:14px 16px;${i<2?"border-right:1px solid #DBEAFE":""}">
      <div style="font-size:10px;font-weight:700;color:#1565C0;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">${l}</div>
      <div style="font-size:14px;font-weight:600;color:#0F172A">${v}</div>
    </div>`).join("")}
  </div>

  <!-- Table -->
  <table style="width:100%;border-collapse:collapse;margin-bottom:24px;font-size:14px">
    <thead>
      <tr style="background:#0A1628;color:#fff">
        <th style="padding:11px 12px;text-align:center;width:40px;font-weight:600">#</th>
        <th style="padding:11px 12px;text-align:left;font-weight:600">Description</th>
        <th style="padding:11px 12px;text-align:center;width:180px;font-weight:600">Calculation</th>
        <th style="padding:11px 12px;text-align:right;width:120px;font-weight:600">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}${opts.length?`
      <tr><td colspan="4" style="padding:8px 12px;background:#EFF6FF;font-size:11px;font-weight:700;color:#1565C0;text-transform:uppercase;letter-spacing:0.5px">Optional Items</td></tr>
      ${optRows}`:""}</tbody>
  </table>

  <!-- Totals -->
  <div style="display:flex;justify-content:flex-end;margin-bottom:24px">
    <div style="min-width:300px">
      <div style="display:flex;justify-content:space-between;padding:10px 16px;background:#EFF6FF;border-radius:8px 8px 0 0;border:1px solid #DBEAFE">
        <span style="color:#1565C0;font-weight:600">Total Project Cost</span>
        <span style="font-weight:700;font-family:monospace">${inr(total)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px 16px;background:#fff;border:1px solid #DBEAFE;border-top:none">
        <span style="color:#64748B">Advance Received</span>
        <span style="font-family:monospace">${inr(adv)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:12px 16px;background:#0A1628;color:#fff;border-radius:0 0 8px 8px">
        <span style="font-weight:700">Balance Payable</span>
        <span style="font-weight:800;font-family:monospace;font-size:16px;color:${bal>0?"#FCA5A5":"#86EFAC"}">${inr(bal)}</span>
      </div>
    </div>
  </div>

  ${bill.notes?`<div style="background:#F7FAFF;border-left:3px solid #1565C0;padding:12px 16px;border-radius:0 8px 8px 0;font-size:13px;color:#0F172A;margin-bottom:24px"><strong>Notes:</strong> ${bill.notes}</div>`:""}

  <!-- Signatures -->
  <div style="display:flex;justify-content:space-between;margin-top:40px;padding-top:20px;border-top:1px solid #DBEAFE">
    <div style="text-align:center">
      <div style="width:160px;border-top:1.5px solid #0A1628;padding-top:6px;font-size:12px;color:#64748B">Customer Signature</div>
    </div>
    <div style="text-align:center">
      <div style="width:160px;border-top:1.5px solid #0A1628;padding-top:6px;font-size:12px;color:#64748B">Authorised Signatory</div>
    </div>
  </div>

  <div style="text-align:center;margin-top:32px;font-size:11px;color:#94A3B8">
    Jothi Interior — Simple Billing for Interior Work &nbsp;|&nbsp; Generated on ${new Date().toLocaleDateString("en-IN")}
  </div>
</div>
<script>window.onload=()=>{window.print()}</script>
</body></html>`;

  const w = window.open("","_blank");
  w.document.write(html);
  w.document.close();
}

/* ─── History screen ─── */
function HistoryScreen({ bills, t, onView, onDelete, onBack }) {
  return (
    <div style={{ padding:"20px 16px", minHeight:"100vh", background:C.offwhite }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
        <button onClick={onBack} style={{ background:C.navy, color:C.white, border:"none", borderRadius:10, padding:"8px 16px", cursor:"pointer", fontSize:13, fontWeight:600 }}>{t.back}</button>
        <h2 style={{ margin:0, fontSize:20, fontWeight:800, color:C.navy }}>{t.hist}</h2>
      </div>
      {bills.length===0 && (
        <div style={{ textAlign:"center", padding:60, color:C.muted, fontSize:15 }}>
          <div style={{ fontSize:40, marginBottom:12 }}>📋</div>
          {t.noHist}
        </div>
      )}
      {bills.map(b => {
        const tot = (b.items||[]).reduce((s,i)=>s+calcAmt(i),0)+(b.optionals||[]).reduce((s,o)=>s+(parseFloat(o.amount)||0),0);
        return (
          <div key={b.id} style={{ background:C.white, border:`1px solid ${C.border}`, borderRadius:14, padding:"16px 18px", marginBottom:12, boxShadow:"0 1px 4px rgba(21,101,192,0.08)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <div style={{ fontWeight:700, fontSize:16, color:C.navy }}>{b.clientName||"—"}</div>
                <div style={{ fontSize:13, color:C.muted, marginTop:2 }}>{b.location} · {b.projectTitle}</div>
                <div style={{ marginTop:8 }}>
                  <span style={{ background:C.sky, color:C.blue, borderRadius:8, padding:"3px 12px", fontSize:13, fontWeight:700 }}>{inr(tot)}</span>
                  {b.billNo && <span style={{ marginLeft:8, background:"#F0F4FF", color:C.navy, borderRadius:8, padding:"3px 10px", fontSize:12, fontWeight:600 }}>#{b.billNo}</span>}
                </div>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={()=>onView(b)} style={{ background:C.navy, color:C.white, border:"none", borderRadius:8, padding:"8px 16px", cursor:"pointer", fontSize:13, fontWeight:600 }}>{t.view}</button>
                <button onClick={()=>onDelete(b.id)} style={{ background:C.white, color:C.red, border:`1.5px solid ${C.red}`, borderRadius:8, padding:"8px 14px", cursor:"pointer", fontSize:13 }}>{t.del}</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Preview screen ─── */
function PreviewScreen({ bill, t, onBack }) {
  const items = bill.items||[];
  const opts  = bill.optionals||[];
  const total = items.reduce((s,i)=>s+calcAmt(i),0)+opts.reduce((s,o)=>s+(parseFloat(o.amount)||0),0);
  const adv   = parseFloat(bill.advance)||0;
  const bal   = total-adv;

  return (
    <div style={{ minHeight:"100vh", background:C.offwhite }}>
      {/* Preview toolbar */}
      <div style={{ background:C.navy, padding:"14px 20px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <button onClick={onBack} style={{ background:"rgba(255,255,255,0.12)", color:C.white, border:"none", borderRadius:8, padding:"8px 16px", cursor:"pointer", fontSize:13, fontWeight:600 }}>{t.back}</button>
        <span style={{ color:C.white, fontWeight:700, fontSize:15 }}>{t.preview}</span>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={()=>generatePDF(bill,t)} style={{ background:C.accent, color:C.white, border:"none", borderRadius:8, padding:"8px 18px", cursor:"pointer", fontSize:13, fontWeight:700 }}>⬇ {t.pdf}</button>
        </div>
      </div>

      {/* Bill content */}
      <div style={{ maxWidth:780, margin:"24px auto", background:C.white, borderRadius:16, border:`1px solid ${C.border}`, overflow:"hidden", boxShadow:"0 4px 24px rgba(21,101,192,0.1)" }}>
        {/* Bill header */}
        <div style={{ background:C.navy, padding:"28px 32px", display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ fontSize:26, fontWeight:800, color:C.white, letterSpacing:1 }}>JOTHI INTERIOR</div>
            <div style={{ fontSize:13, color:"#93C5FD", marginTop:4 }}>House Renovation & Extension Work</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ background:C.accent, color:C.white, padding:"5px 16px", borderRadius:6, fontSize:12, fontWeight:700, letterSpacing:1 }}>INVOICE</div>
            {bill.billNo && <div style={{ color:"#93C5FD", fontSize:13, marginTop:6, fontWeight:600 }}>#{bill.billNo}</div>}
            <div style={{ color:"#94A3B8", fontSize:12, marginTop:4 }}>{bill.date}</div>
          </div>
        </div>
        {/* Blue stripe */}
        <div style={{ height:4, background:`linear-gradient(90deg,${C.blue},${C.accent},${C.skyMid})` }} />

        {/* Client row */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", background:C.sky }}>
          {[[t.cname,bill.clientName],[t.loc,bill.location],[t.proj,bill.projectTitle]].map(([l,v],i)=>(
            <div key={l} style={{ padding:"14px 20px", borderRight:i<2?`1px solid ${C.border}`:"none" }}>
              <div style={{ fontSize:10, fontWeight:700, color:C.blue, textTransform:"uppercase", letterSpacing:0.5, marginBottom:4 }}>{l}</div>
              <div style={{ fontSize:14, fontWeight:600, color:C.navy }}>{v||"—"}</div>
            </div>
          ))}
        </div>

        {/* Table */}
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"#EFF6FF" }}>
              {["#",t.desc,"Calculation",t.amt].map((h,i)=>(
                <th key={h} style={{ padding:"10px 14px", textAlign:i===0||i===2?"center":"left", fontWeight:700, color:C.navy, fontSize:11, textTransform:"uppercase", letterSpacing:0.5, borderBottom:`2px solid ${C.border}`, ...(i===3?{textAlign:"right"}:{}) }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item,i)=>(
              <tr key={item.id} style={{ background:i%2===0?C.white:C.offwhite }}>
                <td style={{ padding:"10px 14px", textAlign:"center", color:C.muted, borderBottom:`1px solid ${C.border}` }}>{i+1}</td>
                <td style={{ padding:"10px 14px", fontWeight:500, borderBottom:`1px solid ${C.border}` }}>{item.desc||"—"}</td>
                <td style={{ padding:"10px 14px", textAlign:"center", color:C.blue, fontSize:12, borderBottom:`1px solid ${C.border}` }}>
                  {item.type==="ls" ? "Lump Sum" : `${item.qty||0} ${item.unit} × ₹${Number(item.rate||0).toLocaleString("en-IN")}`}
                </td>
                <td style={{ padding:"10px 14px", textAlign:"right", fontWeight:700, fontFamily:"monospace", borderBottom:`1px solid ${C.border}` }}>{inr(calcAmt(item))}</td>
              </tr>
            ))}
            {opts.length>0 && <>
              <tr><td colSpan={4} style={{ padding:"8px 14px", background:"#EFF6FF", fontSize:11, fontWeight:700, color:C.blue, letterSpacing:0.5 }}>OPTIONAL ITEMS</td></tr>
              {opts.map((o,i)=>(
                <tr key={o.id} style={{ background:i%2===0?"#FAFCFF":C.white }}>
                  <td style={{ padding:"9px 14px", textAlign:"center", color:"#94A3B8", borderBottom:`1px solid ${C.border}` }}>*</td>
                  <td style={{ padding:"9px 14px", color:C.blue, fontStyle:"italic", borderBottom:`1px solid ${C.border}` }}>{o.desc||"—"}</td>
                  <td style={{ padding:"9px 14px", textAlign:"center", fontSize:12, color:C.muted, borderBottom:`1px solid ${C.border}` }}>{o.units||"—"}</td>
                  <td style={{ padding:"9px 14px", textAlign:"right", fontFamily:"monospace", borderBottom:`1px solid ${C.border}` }}>{inr(parseFloat(o.amount)||0)}</td>
                </tr>
              ))}
            </>}
          </tbody>
        </table>

        {/* Totals */}
        <div style={{ display:"flex", justifyContent:"flex-end", padding:"20px 32px 8px" }}>
          <div style={{ minWidth:300 }}>
            <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 16px", background:C.sky, borderRadius:"8px 8px 0 0", border:`1px solid ${C.border}` }}>
              <span style={{ color:C.blue, fontWeight:600 }}>{t.total}</span>
              <span style={{ fontWeight:700, fontFamily:"monospace" }}>{inr(total)}</span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 16px", background:C.white, border:`1px solid ${C.border}`, borderTop:"none" }}>
              <span style={{ color:C.muted }}>Advance Received</span>
              <span style={{ fontFamily:"monospace" }}>{inr(adv)}</span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", padding:"14px 16px", background:C.navy, borderRadius:"0 0 8px 8px" }}>
              <span style={{ color:C.white, fontWeight:700 }}>{t.bal}</span>
              <span style={{ fontWeight:800, fontFamily:"monospace", fontSize:17, color:bal>0?"#FCA5A5":"#86EFAC" }}>{inr(bal)}</span>
            </div>
          </div>
        </div>

        {bill.notes && (
          <div style={{ margin:"0 32px 20px", background:C.sky, borderLeft:`3px solid ${C.blue}`, padding:"12px 16px", borderRadius:"0 8px 8px 0", fontSize:13 }}>
            <strong style={{ color:C.navy }}>Notes: </strong><span style={{ color:C.muted }}>{bill.notes}</span>
          </div>
        )}

        {/* Signatures */}
        <div style={{ display:"flex", justifyContent:"space-between", padding:"24px 40px 32px", borderTop:`1px solid ${C.border}` }}>
          {["Customer Signature","Authorised Signatory"].map(s=>(
            <div key={s} style={{ textAlign:"center" }}>
              <div style={{ width:160, height:48, borderBottom:`1.5px solid ${C.navy}` }} />
              <div style={{ fontSize:12, color:C.muted, marginTop:6 }}>{s}</div>
            </div>
          ))}
        </div>
        <div style={{ textAlign:"center", padding:"0 0 20px", fontSize:11, color:"#94A3B8" }}>
          Jothi Interior — Simple Billing for Interior Work
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════ MAIN APP ══════════════════════ */
export default function App() {
  const [lang, setLang] = useState("en");
  const t = T[lang];
  const [screen, setScreen] = useState("form");
  const [bills, setBills] = useState([]);
  const [previewBill, setPreviewBill] = useState(null);
  const [flashSaved, setFlashSaved] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const [bill, setBill] = useState({
    clientName:"", location:"", projectTitle:"", date:today,
    billNo:"001", advance:"", notes:"",
    items:[mkItem()], optionals:[],
  });

  const upd = (k,v) => setBill(b=>({...b,[k]:v}));
  const updItem = (id,k,v) => setBill(b=>({ ...b, items:b.items.map(i=>i.id!==id?i:
    k==="type"&&v==="ls" ? {...i,type:"ls",qty:"",rate:""} : {...i,[k]:v}
  )}));
  const addItem = () => setBill(b=>({...b,items:[...b.items,mkItem()]}));
  const delItem = id => setBill(b=>({...b,items:b.items.filter(i=>i.id!==id)}));

  const updOpt = (id,k,v) => setBill(b=>({...b,optionals:b.optionals.map(o=>o.id===id?{...o,[k]:v}:o)}));
  const addOpt = () => setBill(b=>({...b,optionals:[...b.optionals,mkOpt()]}));
  const delOpt = id => setBill(b=>({...b,optionals:b.optionals.filter(o=>o.id!==id)}));

  const total = bill.items.reduce((s,i)=>s+calcAmt(i),0)+bill.optionals.reduce((s,o)=>s+(parseFloat(o.amount)||0),0);
  const bal   = total-(parseFloat(bill.advance)||0);

  const saveBill = () => {
    setBills(prev=>[{...bill,id:uid(),savedAt:new Date().toLocaleDateString("en-IN")},...prev]);
    setFlashSaved(true);
    setTimeout(()=>setFlashSaved(false),2200);
  };

  if (screen==="history") return <HistoryScreen bills={bills} t={t} onBack={()=>setScreen("form")} onView={b=>{setPreviewBill(b);setScreen("preview");}} onDelete={id=>setBills(p=>p.filter(b=>b.id!==id))} />;
  if (screen==="preview" && previewBill) return <PreviewScreen bill={previewBill} t={t} onBack={()=>{setScreen("form");setPreviewBill(null);}} />;

  /* ─ form ─ */
  return (
    <div style={{ background:C.offwhite, minHeight:"100vh", fontFamily:"'Segoe UI',system-ui,sans-serif" }}>

      {/* ── top nav ── */}
      <div style={{ background:C.navy, padding:"0 20px", display:"flex", alignItems:"stretch", height:60 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, flex:1 }}>
          <div style={{ width:8, height:28, background:C.accent, borderRadius:4 }} />
          <div>
            <div style={{ color:C.white, fontWeight:800, fontSize:16, letterSpacing:0.5 }}>{t.appName}</div>
            <div style={{ color:"#60A5FA", fontSize:10, letterSpacing:1 }}>{t.sub}</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <button onClick={()=>setScreen("history")} style={{ background:"rgba(255,255,255,0.1)", color:C.white, border:"none", borderRadius:8, padding:"7px 14px", cursor:"pointer", fontSize:13, fontWeight:600 }}>
            {t.history} {bills.length>0&&<span style={{ background:C.accent, borderRadius:10, padding:"1px 7px", fontSize:11, marginLeft:4 }}>{bills.length}</span>}
          </button>
          <button onClick={()=>setLang(lang==="en"?"ta":"en")} style={{ background:"rgba(255,255,255,0.1)", color:C.white, border:"none", borderRadius:8, padding:"7px 14px", cursor:"pointer", fontSize:13, fontWeight:600 }}>🌐 {t.lang}</button>
        </div>
      </div>

      {/* accent line */}
      <div style={{ height:3, background:`linear-gradient(90deg,${C.navy},${C.accent},${C.skyMid})` }} />

      <div style={{ maxWidth:720, margin:"0 auto", padding:"20px 14px 40px" }}>

        {/* ── Client card ── */}
        <div style={S.card}>
          <div style={S.sectionTitle}>
            <span style={{ background:C.sky, color:C.blue, borderRadius:8, padding:"3px 10px" }}>01</span>
            {t.client}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {[[t.cname,"clientName",t.namePH,"text"],
              [t.loc,"location",t.locPH,"text"],
              [t.proj,"projectTitle",t.projPH,"text"],
              [t.date,"date","","date"],
              [t.billNo,"billNo","001","text"]
            ].map(([label,key,ph,type])=>(
              <div key={key} style={key==="billNo"?{}:{}}>
                <label style={S.label}>{label}</label>
                <input type={type} style={S.inp} placeholder={ph} value={bill[key]} onChange={e=>upd(key,e.target.value)}
                  onFocus={e=>e.target.style.borderColor=C.accent}
                  onBlur={e=>e.target.style.borderColor=C.border} />
              </div>
            ))}
          </div>
        </div>

        {/* ── Work items ── */}
        <div style={S.card}>
          <div style={S.sectionTitle}>
            <span style={{ background:C.sky, color:C.blue, borderRadius:8, padding:"3px 10px" }}>02</span>
            {t.items}
          </div>

          {bill.items.map((item,idx)=>(
            <div key={item.id} style={{ border:`1.5px solid ${C.border}`, borderRadius:12, padding:"16px 16px 12px", marginBottom:14, background:C.offwhite, position:"relative" }}>
              {/* item # badge + remove */}
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
                <span style={{ background:C.navy, color:C.white, borderRadius:20, padding:"2px 12px", fontSize:12, fontWeight:700 }}>#{idx+1}</span>
                {bill.items.length>1 && (
                  <button onClick={()=>delItem(item.id)} style={{ fontSize:12, color:C.red, background:"none", border:`1px solid ${C.red}`, borderRadius:6, padding:"2px 10px", cursor:"pointer" }}>✕ {t.del}</button>
                )}
              </div>

              {/* description dropdown */}
              <div style={{ marginBottom:10 }}>
                <label style={S.label}>{t.desc}</label>
                <select style={S.sel} value={item.desc} onChange={e=>updItem(item.id,"desc",e.target.value)}>
                  <option value="">— Select work type —</option>
                  {t.works.map(w=><option key={w} value={w}>{w}</option>)}
                </select>
              </div>

              {/* type toggle */}
              <div style={{ display:"flex", gap:8, marginBottom:10 }}>
                {[["qr",t.qr],["ls",t.ls]].map(([val,label])=>(
                  <button key={val} onClick={()=>updItem(item.id,"type",val)} style={{
                    flex:1, padding:"8px", borderRadius:8, border:`2px solid ${item.type===val?C.accent:C.border}`,
                    background:item.type===val?C.sky:C.white, color:item.type===val?C.blue:C.muted,
                    fontWeight:item.type===val?700:400, cursor:"pointer", fontSize:13, transition:"all 0.15s"
                  }}>{label}</button>
                ))}
              </div>

              {/* inputs */}
              {item.type==="qr" ? (
                <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:10, marginBottom:10 }}>
                  <div>
                    <label style={S.label}>{t.qty}</label>
                    <input type="number" style={S.inp} placeholder="0" value={item.qty} onChange={e=>updItem(item.id,"qty",e.target.value)} />
                  </div>
                  <div>
                    <label style={S.label}>{t.rate}</label>
                    <input type="number" style={S.inp} placeholder="0" value={item.rate} onChange={e=>updItem(item.id,"rate",e.target.value)} />
                  </div>
                  <div>
                    <label style={S.label}>{t.unit}</label>
                    <select style={S.sel} value={item.unit} onChange={e=>updItem(item.id,"unit",e.target.value)}>
                      {t.units.map(u=><option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom:10 }}>
                  <label style={S.label}>{t.amt}</label>
                  <input type="number" style={S.inp} placeholder="0" value={item.amount} onChange={e=>updItem(item.id,"amount",e.target.value)} />
                </div>
              )}

              {/* amount badge */}
              <div style={{ display:"flex", justifyContent:"flex-end" }}>
                <div style={{ background:C.navy, color:C.white, borderRadius:8, padding:"6px 16px", fontWeight:700, fontSize:15, fontFamily:"monospace" }}>{inr(calcAmt(item))}</div>
              </div>
            </div>
          ))}

          <button onClick={addItem} style={{ width:"100%", padding:14, background:"transparent", color:C.blue, border:`2px dashed ${C.accent}`, borderRadius:12, fontSize:15, cursor:"pointer", fontWeight:700, letterSpacing:0.3 }}>{t.addWork}</button>
        </div>

        {/* ── Optional items ── */}
        <div style={S.card}>
          <div style={S.sectionTitle}>
            <span style={{ background:C.sky, color:C.blue, borderRadius:8, padding:"3px 10px" }}>03</span>
            {t.opts}
          </div>
          {bill.optionals.map((o,idx)=>(
            <div key={o.id} style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr auto", gap:8, marginBottom:10, alignItems:"end" }}>
              <div>
                {idx===0&&<label style={S.label}>{t.desc}</label>}
                <input style={S.inp} placeholder="Item name" value={o.desc} onChange={e=>updOpt(o.id,"desc",e.target.value)} />
              </div>
              <div>
                {idx===0&&<label style={S.label}>{t.unit}</label>}
                <input style={S.inp} placeholder="unit" value={o.units} onChange={e=>updOpt(o.id,"units",e.target.value)} />
              </div>
              <div>
                {idx===0&&<label style={S.label}>{t.amt}</label>}
                <input type="number" style={S.inp} placeholder="0" value={o.amount} onChange={e=>updOpt(o.id,"amount",e.target.value)} />
              </div>
              <button onClick={()=>delOpt(o.id)} style={{ padding:"10px 12px", background:C.white, color:C.red, border:`1.5px solid ${C.red}`, borderRadius:8, cursor:"pointer", fontSize:14 }}>✕</button>
            </div>
          ))}
          <button onClick={addOpt} style={{ fontSize:13, color:C.blue, background:C.sky, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 18px", cursor:"pointer", fontWeight:600 }}>{t.addOpt}</button>
        </div>

        {/* ── Summary ── */}
        <div style={{ ...S.card, background:C.sky, border:`1px solid ${C.border}` }}>
          <div style={S.sectionTitle}>
            <span style={{ background:C.white, color:C.blue, borderRadius:8, padding:"3px 10px" }}>04</span>
            {t.totals}
          </div>

          {/* total banner */}
          <div style={{ background:C.navy, borderRadius:12, padding:"16px 20px", display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <span style={{ color:"#93C5FD", fontWeight:600, fontSize:14 }}>{t.total}</span>
            <span style={{ color:C.white, fontWeight:800, fontSize:22, fontFamily:"monospace" }}>{inr(total)}</span>
          </div>

          {/* advance */}
          <div style={{ marginBottom:14 }}>
            <label style={{ ...S.label, color:C.navy }}>{t.adv}</label>
            <input type="number" style={{ ...S.inp, fontSize:16, fontWeight:600, border:`2px solid ${C.border}` }} placeholder="0" value={bill.advance} onChange={e=>upd("advance",e.target.value)} />
          </div>

          {/* balance */}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 18px", background:C.white, borderRadius:10, border:`2px solid ${bal>0?C.red:C.green}` }}>
            <span style={{ fontWeight:700, color:C.navy }}>{t.bal}</span>
            <span style={{ fontWeight:800, fontSize:20, color:bal>0?C.red:C.green, fontFamily:"monospace" }}>{inr(bal)}</span>
          </div>
        </div>

        {/* ── Notes ── */}
        <div style={S.card}>
          <div style={S.sectionTitle}>
            <span style={{ background:C.sky, color:C.blue, borderRadius:8, padding:"3px 10px" }}>05</span>
            {t.notes}
          </div>
          <textarea style={{ ...S.inp, height:72, resize:"vertical" }} placeholder={t.notesPH} value={bill.notes} onChange={e=>upd("notes",e.target.value)} />
        </div>

        {/* ── Actions ── */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
          <button onClick={saveBill} style={{
            padding:"14px 10px", background:flashSaved?C.green:C.white, color:flashSaved?C.white:C.navy,
            border:`2px solid ${flashSaved?C.green:C.navy}`, borderRadius:12, fontSize:14, cursor:"pointer",
            fontWeight:700, transition:"all 0.25s"
          }}>{flashSaved?t.saved:"💾 "+t.save}</button>

          <button onClick={()=>generatePDF(bill,t)} style={{ padding:"14px 10px", background:C.blue2, color:C.white, border:"none", borderRadius:12, fontSize:14, cursor:"pointer", fontWeight:700 }}>
            ⬇ {t.pdf}
          </button>

          <button onClick={()=>{setPreviewBill(bill);setScreen("preview");}} style={{ padding:"14px 10px", background:C.navy, color:C.white, border:"none", borderRadius:12, fontSize:14, cursor:"pointer", fontWeight:700 }}>
            🧾 Preview
          </button>
        </div>

      </div>
    </div>
  );
}
