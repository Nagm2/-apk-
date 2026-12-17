import fs from 'fs';import zlib from 'zlib';
const n='node_modules/',v='www/vendor/',p=v+'pdf.js/3.11.174/',t=v+'tesseract.js/5.1.0/';
for(const d of [p,t,v+'core',v+'lang'])fs.mkdirSync(d,{recursive:true});
for(const f of ['pdf.min.js','pdf.worker.min.js'])fs.copyFileSync(n+'pdfjs-dist/build/'+f,p+f);
for(const f of ['tesseract.min.js','worker.min.js'])fs.copyFileSync(n+'tesseract.js/dist/'+f,t+f);
fs.cpSync(n+'tesseract.js-core',v+'core',{recursive:true});
// unzipped on purpose: the Android build mangles .gz assets
fs.writeFileSync(v+'lang/eng.traineddata',zlib.gunzipSync(fs.readFileSync(n+'@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz')));
if(fs.existsSync('android'))fs.copyFileSync('native/AndroidManifest.xml','android/app/src/main/AndroidManifest.xml');
