import re
s=open('/mnt/user-data/uploads/index.html').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a));s=s.replace(a,b)
rep("<script>\nfunction __startApp(){",'<script src="vendor/pdf.js/3.11.174/pdf.min.js"></script>\n<script src="native.js"></script>\n<script>\nfunction __startApp(){')
rep("/* ---------- state ---------- */",'''if(window.NB){(function(){
  var put=dbPut,all=dbAll,del=dbDel;
  function raw(id){return useMem||!id?Promise.resolve(null):req('components','readonly',function(s){return s.get(id);});}
  dbAll=function(){return all().then(function(a){return Promise.all(a.map(NB.unpack));});};
  dbPut=function(rec,nb){if(useMem)return put(rec,nb);return raw(rec.id).then(function(old){return NB.pack(rec).then(function(o){return put(o,nb).then(function(k){NB.drop(old,o);return k;});});});};
  dbDel=function(id){return raw(id).then(function(old){return del(id).then(function(){NB.drop(old);});});};
})();}

/* ---------- state ---------- */''')
rep("function ensureCam(){\n","function ensureCam(){\n  if(document.hidden)return;\n")
rep("/* ---------- camera ---------- */",'''/* stop the camera in background; the existing visible handler restarts it */
document.addEventListener('visibilitychange',function(){
  if(document.hidden&&stream){stream.getTracks().forEach(function(t){t.stop();});stream=null;camReady=false;camStarting=false;}
});
/* ---------- camera ---------- */''')
rep("stream=s;vid.srcObject=s;","if(document.hidden){s.getTracks().forEach(function(t){t.stop();});camStarting=false;return;}\n      stream=s;vid.srcObject=s;")
rep("'اسمح للكاميرا من إعدادات Chrome","(window.NB?'اسمح للكاميرا من: إعدادات الهاتف ← التطبيقات ← الأذونات':'اسمح للكاميرا من إعدادات Chrome')+'")
rep("$('pdfFrame').src=pdfUrl;","if(window.NB)NB.showPdf(comp.pdf,$('pdfFrame'));else $('pdfFrame').src=pdfUrl;")
rep("$('sTrainMin').value='0.3';cfgSet('trainmin','0.3');","$('sTrainMin').value=String(DEFAULT_SETTINGS.trainmin);cfgSet('trainmin',String(DEFAULT_SETTINGS.trainmin));")
# offline libraries
rep("'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.0/tesseract.min.js'","'vendor/tesseract.js/5.1.0/tesseract.min.js'")
rep("'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/'","'vendor/pdf.js/'",2)
rep("var B='https://cdnjs.cloudflare.com/ajax/libs/',","var B=VB,")
rep("return 'var PW='","return 'var VB='+JSON.stringify(new URL('vendor/',location.href).href)+';var PW='")
rep("self.Tesseract.recognize(blob,'eng',{","self.Tesseract.recognize(blob,'eng',{workerPath:B+'tesseract.js/'+TV+'/worker.min.js',corePath:B+'core',langPath:B+'lang',gzip:false,workerBlobURL:false,")
open('www/index.html','w').write(s)
