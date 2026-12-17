/* APK bridge: does nothing in the browser */
(function(){
var C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
var P=C.Plugins,FS=P.Filesystem,cache=new Map(),blobs=new WeakMap();
function b64(b){return new Promise(function(y,n){var r=new FileReader();r.onload=function(){y(String(r.result).split(',')[1]);};r.onerror=n;r.readAsDataURL(b);});}
function write(path,blob,dir){return b64(blob).then(function(d){return FS.writeFile({path:path,data:d,directory:dir,recursive:true});});}
function read(path){return FS.getUri({path:path,directory:'DATA'}).then(function(u){return fetch(C.convertFileSrc(u.uri));}).then(function(r){if(!r.ok)throw new Error('read '+path);return r.blob();});}
function id(){return 'media/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
var NB=window.NB={
  /* move heavy fields out of IndexedDB */
  pack:function(rec){
    var o=Object.assign({},rec),jobs=[];
    if(rec.pdf instanceof Blob){
      var p=blobs.get(rec.pdf);o.pdf=null;
      if(p)o.pdfFile=p;else{p=o.pdfFile=id()+'.pdf';jobs.push(write(p,rec.pdf,'DATA').then(function(){blobs.set(rec.pdf,p);}));}
    }else delete o.pdfFile;
    if(typeof rec.photo==='string'&&rec.photo.indexOf('data:')===0){
      var q=cache.get(rec.photo);o.photo=null;
      if(q)o.photoFile=q;else{q=o.photoFile=id()+'.img';jobs.push(fetch(rec.photo).then(function(r){return r.blob();}).then(function(b){return write(q,b,'DATA');}).then(function(){cache.set(rec.photo,q);}));}
    }else delete o.photoFile;
    return Promise.all(jobs).then(function(){return o;});
  },
  unpack:function(r){
    var jobs=[];
    if(r.pdfFile)jobs.push(read(r.pdfFile).then(function(b){r.pdf=new Blob([b],{type:'application/pdf'});blobs.set(r.pdf,r.pdfFile);}).catch(console.error));
    if(r.photoFile)jobs.push(read(r.photoFile).then(b64).then(function(d){r.photo='data:image/jpeg;base64,'+d;cache.set(r.photo,r.photoFile);}).catch(console.error));
    return Promise.all(jobs).then(function(){return r;});
  },
  drop:function(old,now){
    ['pdfFile','photoFile'].forEach(function(k){if(old&&old[k]&&(!now||now[k]!==old[k]))FS.deleteFile({path:old[k],directory:'DATA'}).catch(function(){});});
  },
  share:function(blob,name){
    name=String(name||'file').replace(/[\\/:*?"<>|]/g,'_');
    return write(name,blob,'CACHE').then(function(w){return P.Share.share({title:name,files:[w.uri]});})
      .catch(function(e){if(!/cancel/i.test(e&&e.message))alert('تعذرت المشاركة: '+(e&&e.message));});
  },
  showPdf:function(blob,frame){
    var box=document.getElementById('nbPdf');
    if(!box){box=document.createElement('div');box.id='nbPdf';frame.parentNode.insertBefore(box,frame);}
    var cs=getComputedStyle(frame);box.style.cssText='overflow:auto;flex:1;width:100%;height:'+(cs.height==='0px'?'65vh':cs.height);
    frame.style.display='none';box.textContent='';var job=box.job=Symbol();
    blob.arrayBuffer().then(function(a){window.pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.js/3.11.174/pdf.worker.min.js';return window.pdfjsLib.getDocument({data:a}).promise;}).then(async function(d){
      for(var i=1;i<=d.numPages&&box.job===job;i++){
        var pg=await d.getPage(i),v=pg.getViewport({scale:1.5}),c=document.createElement('canvas');
        c.width=v.width;c.height=v.height;c.style.width='100%';box.appendChild(c);
        await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
      }
    }).catch(function(){box.textContent='تعذر عرض الملف — استخدم زر الحفظ';});
  }
};
/* every blob download/open goes to the share sheet */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href^="blob:"]');if(!a)return;
  e.preventDefault();
  fetch(a.href).then(function(r){return r.blob();}).then(function(b){return NB.share(b,a.getAttribute('download')||'datasheet.pdf');});
},true);
document.addEventListener('DOMContentLoaded',function(){
  document.querySelectorAll('input[type=file][accept*=".mg"]').forEach(function(i){i.removeAttribute('accept');});
});
/* Web Speech API on top of the Android recognizer (WebView has none) */
var SP=P.SpeechRecognition;
if(SP){
  var cur=null;
  function emit(final){
    if(!cur||!cur.last.length||!cur.onresult)return;
    var res=cur.last.map(function(t){return{transcript:t};});res.isFinal=final;
    cur.onresult({resultIndex:0,results:[res]});
  }
  function end(){var r=cur;if(!r)return;emit(true);cur=null;clearTimeout(r.t);if(r.onend)r.onend();}
  function arm(ms){if(cur){clearTimeout(cur.t);cur.t=setTimeout(function(){SP.stop().catch(function(){});end();},ms);}}
  SP.addListener('partialResults',function(d){if(cur){cur.last=d.matches||[];emit(false);arm(1800);}});
  SP.addListener('listeningState',function(d){if(d.status==='stopped')arm(600);});
  var S=window.SpeechRecognition=function(){this.lang='ar-SA';};
  S.prototype.start=function(){
    var r=cur=this;r.last=[];
    SP.requestPermissions().then(function(s){
      if(document.hidden)return end();
      if(s.speechRecognition!=='granted'){if(r.onerror)r.onerror({error:'not-allowed'});r.t=setTimeout(end,15000);return;}
      if(r.onstart)r.onstart();arm(8000);
      return SP.start({language:r.lang,maxResults:2,partialResults:true,popup:false});
    }).catch(function(){r.t=setTimeout(end,1500);});
  };
  S.prototype.stop=S.prototype.abort=function(){SP.stop().catch(function(){});end();};
  document.addEventListener('visibilitychange',function(){if(document.hidden&&cur)cur.stop();});
}
})();
