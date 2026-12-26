/* Print an isolated, measured 80 mm roll instead of paginating the POS dialog. */
(()=>{'use strict';
 const active=new WeakSet();
 const css=`
 html,body{box-sizing:border-box;width:80mm;min-width:80mm;max-width:80mm;min-height:0;height:auto;margin:0;padding:0;background:#fff;color:#000;overflow:visible}
 *,*:before,*:after{box-sizing:border-box}
 .checkout-bill-paper{display:block;width:80mm;max-width:80mm;margin:0;padding:4mm;background:#fff}
 .checkout-bill{display:block;margin:0;padding:0;font:15px/1.45 Arial,Helvetica,sans-serif;color:#000;overflow-wrap:anywhere}
 .checkout-bill>header{text-align:center;border-bottom:1px dashed #999;padding-bottom:12px}
 .checkout-bill h2{font-size:18px;margin:0 0 6px}.checkout-bill h3{font-size:16px;margin:0}.checkout-bill header p{font-size:14px;margin:5px 0 0}
 .checkout-bill-facts{padding:12px 0}.checkout-bill-facts p{margin:4px 0;font-size:14px}.checkout-bill-facts p:first-child{font-size:18px}
 .checkout-bill-table{table-layout:auto;width:100%;border-collapse:collapse;font:12px/1.4 Arial,Helvetica,sans-serif}
 .checkout-bill-table thead{display:table-row-group}.checkout-bill-table tr{break-inside:avoid;page-break-inside:avoid}
 .checkout-bill-table th,.checkout-bill-table td{padding:6px 2px;vertical-align:top;border-bottom:1px dotted #bbb}
 .checkout-bill-table th{font-size:11.5px;line-height:1.35;border-top:1px solid #999;border-bottom:1px solid #999;vertical-align:middle}
 .checkout-bill-table th:first-child{width:34%;text-align:left}.checkout-bill-table th:nth-child(2){width:16%;text-align:left}
 .checkout-bill-table th:nth-child(3),.checkout-bill-table th:nth-child(4){width:25%;text-align:right}
 .checkout-bill-table td:first-child{font-size:12px;line-height:1.45;white-space:normal;overflow-wrap:anywhere;text-align:left}
 .checkout-bill-table td:nth-child(2){font-size:12px;line-height:1.45;white-space:normal;text-align:left}
 .checkout-bill-table td:nth-child(3),.checkout-bill-table td:nth-child(4){font-size:11.5px;line-height:1.52;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums;letter-spacing:-.1px}
 .checkout-bill-table td:nth-child(3){padding-right:5px}.checkout-bill-table td:nth-child(4){padding-left:5px}
 .checkout-bill-table td small{font-size:10px;white-space:normal;display:inline-block;max-width:18mm;line-height:1.35}
 .checkout-bill-agreed,.checkout-bill-empty{font-size:13px;line-height:1.5;margin:12px 0}
 .checkout-bill-note{font-size:14px;border-top:1px dashed #999;padding-top:10px;margin-top:12px}.checkout-bill-note p{white-space:pre-wrap;margin:4px 0}
 .checkout-bill-settlement{break-inside:avoid;page-break-inside:avoid}
 .checkout-bill-totals{border-top:1px dashed #999;margin-top:8px;padding-top:4px}.checkout-bill-totals p{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:15px;line-height:1.4;margin:4px 0}
 .checkout-bill-totals p>:last-child{flex-shrink:0;white-space:nowrap;font-variant-numeric:tabular-nums}.checkout-bill-totals strong{font-size:16px}
 .checkout-bill-payment{display:grid;grid-template-columns:minmax(0,1fr);row-gap:2px;align-items:center;padding-top:6px;margin-top:4px;text-align:left}
 .checkout-bill-payment h3{grid-column:1/-1;text-align:center;font-size:13px;line-height:1.3;margin:0 0 4px}
 .checkout-bill-payment p{grid-column:1;font-size:12px;line-height:1.35;margin:1px 0;min-width:0;overflow-wrap:anywhere}
 .checkout-bill-payment small{grid-column:1/-1;display:block;text-align:center;font-size:9px;line-height:1.35;margin-top:4px;white-space:nowrap}
 .checkout-bill-payment img{grid-column:1;grid-row:auto;justify-self:center;display:block;width:66mm;height:66mm;max-width:100%;object-fit:contain;margin:0;background:#fff}
 .checkout-bill>footer{text-align:center;font-size:9px;white-space:nowrap;border-top:1px dashed #999;margin-top:6px;padding-top:6px;break-before:avoid}
 .checkout-bill-paper.single-sheet{padding:3mm}
 .single-sheet .checkout-bill>header{padding-bottom:7px}.single-sheet .checkout-bill-facts{padding:7px 0}.single-sheet .checkout-bill-facts p{font-size:12px;margin:2px 0}.single-sheet .checkout-bill-facts p:first-child{font-size:16px}
 .single-sheet .checkout-bill-table th,.single-sheet .checkout-bill-table td{padding-top:3px;padding-bottom:3px}
 .single-sheet .checkout-bill-note{font-size:12px;margin-top:6px;padding-top:6px}.single-sheet .checkout-bill-totals p{font-size:13px;margin:3px 0}.single-sheet .checkout-bill-totals strong{font-size:15px}
 .single-sheet .checkout-bill-payment{grid-template-columns:minmax(0,1fr)}.single-sheet .checkout-bill-payment img{width:54mm;height:54mm}.single-sheet .checkout-bill-payment p{font-size:11px}.single-sheet .checkout-bill-payment small{font-size:9px;white-space:nowrap}
 .single-sheet .checkout-bill>footer{font-size:9px;white-space:nowrap;margin-top:4px;padding-top:4px}

 .payment-receipt{box-sizing:border-box;width:80mm;max-width:80mm;margin:0;padding:4mm;background:#fff;color:#000;font:15px/1.4 Arial,Helvetica,sans-serif;overflow-wrap:anywhere}
 .payment-receipt h2{text-align:center;font-size:19px;margin:4px 0}.payment-receipt h3{text-align:center;font-size:18px;margin:10px 0}.payment-receipt>p{font-size:14px;margin:7px 0}
 .payment-menu{border-top:1px dashed #999;border-bottom:1px dashed #999;margin:14px 0;padding:4px 0}.payment-menu p,.payment-totals p{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:6px 0;font-size:14px;line-height:1.4}.payment-menu p>span:last-child{max-width:43%;text-align:right;flex-shrink:0}.payment-menu small{display:none}.payment-totals{margin:12px 0;border-bottom:1px dashed #999;padding-bottom:6px}.payment-totals strong{font-size:17px}.payment-totals p>:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}
 .single-sheet.payment-receipt{padding:3mm}.single-sheet.payment-receipt h2{font-size:17px}.single-sheet.payment-receipt h3{font-size:15px;margin:6px 0}.single-sheet.payment-receipt>p{font-size:12px;margin:4px 0}.single-sheet .payment-menu{margin:8px 0;padding:2px 0}.single-sheet .payment-menu p,.single-sheet .payment-totals p{font-size:12px;line-height:1.35;margin:4px 0}.single-sheet .payment-totals{margin:8px 0;padding-bottom:4px}.single-sheet .payment-totals strong{font-size:15px}

/* Separate quantity/unit from dish names so every name starts at one column. */
.payment-menu .payment-menu-item{display:grid;grid-template-columns:12mm minmax(0,1fr) max-content;column-gap:1.5mm;align-items:baseline}
.payment-menu-item>.payment-item-quantity{min-width:0;white-space:normal;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.payment-menu-item>.payment-item-name{min-width:0;text-align:left;white-space:normal;overflow-wrap:anywhere}
.payment-receipt .payment-menu .payment-menu-item>.payment-item-amount,.payment-menu .payment-menu-item>.payment-item-amount{max-width:none;min-width:0;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}

 @media print{html,body{width:80mm!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important}.checkout-bill-paper{margin:0!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}}
 `;
 const frames=win=>new Promise(resolve=>win.requestAnimationFrame(()=>win.requestAnimationFrame(resolve)));
 async function preparePaper(paper,mode){
  const frame=document.createElement('iframe');frame.title='Bill thanh toán 80mm';frame.setAttribute('aria-hidden','true');
  Object.assign(frame.style,{position:'fixed',left:'-10000px',top:'0',width:'80mm',height:'1px',border:'0'});document.body.appendChild(frame);
  const cleanup=()=>frame.remove();
  try{
   const doc=frame.contentDocument,win=frame.contentWindow;if(!doc||!win)throw Error('Không mở được khung in. Vui lòng thử lại.');
   doc.open();doc.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Bill thanh toán DPA</title></head><body></body></html>');doc.close();
   const base=doc.createElement('base');base.href=document.baseURI;doc.head.appendChild(base);
   const layout=doc.createElement('style');layout.textContent=css;doc.head.appendChild(layout);
   const clone=paper.cloneNode(true);if(mode==='single')clone.classList.add('single-sheet');doc.body.appendChild(clone);
   await doc.fonts.ready;
   await Promise.all(Array.from(clone.querySelectorAll('img')).map(async img=>{
    if(!img.complete)await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{done();reject(Error('Mã QR chưa tải xong. Vui lòng thử lại.'));},15000);const done=()=>{clearTimeout(timeout);img.removeEventListener('load',loaded);img.removeEventListener('error',failed);};const loaded=()=>{done();resolve();};const failed=()=>{done();reject(Error('Mã QR chưa tải được. Vui lòng thử lại.'));};img.addEventListener('load',loaded,{once:true});img.addEventListener('error',failed,{once:true});});
    if(!img.naturalWidth)throw Error('Mã QR chưa tải được. Vui lòng thử lại.');
    if(img.decode)try{await img.decode();}catch{if(!img.naturalWidth)throw Error('Mã QR chưa tải được. Vui lòng thử lại.');}
   }));
   await frames(win);
   const page=doc.createElement('style');doc.head.appendChild(page);
   const measure=()=>{
    clone.style.zoom='1';
    const naturalMm=Math.max(clone.scrollHeight,clone.getBoundingClientRect().height)*25.4/96;
    // XP-80C drivers can retain a fixed form even when CSS requests a long roll.
    // Keep the complete bill below 281 mm on the common 80 x 297 mm form.
    const scale=mode==='single'?Math.min(1,Math.floor(281/naturalMm*10000)/10000):1;
    clone.style.zoom=String(scale);clone.style.marginInline='auto';
    const pageHeightMm=mode==='single'?297:Math.ceil(naturalMm+4);
    page.textContent='@page{size:80mm '+pageHeightMm+'mm;margin:0}';
    return {scale,pageHeightMm};
   };
   const dimensions=measure();await frames(win);
   return {frame,doc,win,clone,...dimensions,cleanup,measure};
  }catch(error){cleanup();throw error;}
 }
 window.DPABillPrinter={prepare:preparePaper};
 async function printPaper(paper,mode){
  const prepared=await preparePaper(paper,mode),{win,cleanup,measure}=prepared;
  win.addEventListener('beforeprint',measure);win.addEventListener('afterprint',cleanup,{once:true});
  const timer=setTimeout(cleanup,300000);win.addEventListener('afterprint',()=>clearTimeout(timer),{once:true});win.focus();win.print();
 }
 const updateControls=()=>document.querySelectorAll('.payment-backdrop .payment-print-actions').forEach(actions=>{
  if(actions.querySelector('[data-bill-print-mode]'))return;
  const label=document.createElement('label');Object.assign(label.style,{display:'flex',alignItems:'center',gap:'6px',fontSize:'12px',width:'100%',justifyContent:'center'});label.append('Khổ in: ');
  const select=document.createElement('select');select.dataset.billPrintMode='true';select.setAttribute('aria-label','Khổ in bill thanh toán');
  for(const [value,text] of [['single','1 tờ XP-80C (80 × 297 mm)'],['roll','Giấy cuộn dài (giữ cỡ chữ)']]){const option=document.createElement('option');option.value=value;option.textContent=text;select.appendChild(option);}
  select.value='roll';
  const button=actions.querySelector('.primary-btn');
  const caption=()=>{if(button&&!button.disabled)button.textContent=select.value==='single'?'In 1 tờ XP-80C':'In bill giấy cuộn dài';};
  select.addEventListener('change',caption);label.appendChild(select);actions.appendChild(label);caption();
 });
 new MutationObserver(updateControls).observe(document.documentElement,{childList:true,subtree:true});updateControls();
 document.addEventListener('keydown',event=>{
  if(!(event.ctrlKey||event.metaKey)||event.key.toLowerCase()!=='p')return;
  const button=document.querySelector('.payment-backdrop .payment-print-actions .primary-btn');
  if(button){event.preventDefault();event.stopImmediatePropagation();button.click();}
 },true);
 document.addEventListener('click',async event=>{
  const button=event.target instanceof Element?event.target.closest('.payment-print-actions .primary-btn'):null;
  if(!button)return;const overlay=button.closest('.payment-backdrop'),paper=overlay?.querySelector('.payment-receipt');if(!paper)return;
  event.preventDefault();event.stopImmediatePropagation();if(active.has(overlay)||button.disabled)return;
  active.add(overlay);button.disabled=true;const label=button.textContent;button.textContent='Đang chuẩn bị bill…';overlay.querySelector('[data-continuous-bill-error]')?.remove();
  try{await printPaper(paper,overlay.querySelector('[data-bill-print-mode]')?.value||'single');}catch(error){const message=document.createElement('p');message.dataset.continuousBillError='true';message.className='form-error checkout-bill-print-error';message.setAttribute('role','alert');message.textContent=error instanceof Error?error.message:'Chưa chuẩn bị được bill. Vui lòng thử lại.';button.parentElement.after(message);}
  finally{button.disabled=false;button.textContent=label;active.delete(overlay);}
 },true);
})();

// Offer the existing unpaid-bill preview at the top of the checkout dialog.
(()=>{
 let pending=false;
 const sync=()=>{
  pending=false;
  document.querySelectorAll('.pos-checkout-with-bill').forEach(dialog=>{
   const header=dialog.querySelector(':scope>header'),source=dialog.querySelector('.checkout-print-button');
   if(!header||!source)return;
   let button=header.querySelector('.checkout-header-print');
   if(!button){
    button=document.createElement('button');button.type='button';button.className='primary-btn checkout-header-print';
    button.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg><span>In bill</span>';
    button.addEventListener('click',()=>{const action=dialog.querySelector('.checkout-print-button');if(action&&!action.disabled)action.click();});
    header.insertBefore(button,header.querySelector(':scope>button'));
   }
   if(button.disabled!==source.disabled)button.disabled=source.disabled;
   source.classList.add('checkout-print-source');
  });
 };
 const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(sync);}};
 new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});sync();
})();
