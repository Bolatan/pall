const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
function load(path,mocks={}){const mod={exports:{}};const out=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true}});new Function('require','module','exports',out.outputText)(key=>key in mocks?mocks[key]:require(key),mod,mod.exports);return mod.exports;}
const media=load('lib/product-media.ts');
const asset=(id,mime,priv=false)=>({id,name:id,mime,size:18,private:priv});
const photo=asset('1','image/jpeg'),clip=asset('2','video/mp4'),privatePhoto=asset('3','image/png',true),pdf=asset('4','application/pdf'),photo2=asset('5','image/webp');
const files=[clip,photo,privatePhoto,pdf,photo2];
assert.deepEqual(media.publicProductMedia(files).map(x=>x.id),['1','2','5']);
assert.deepEqual(media.publicProductMedia(files,'2').map(x=>x.id),['2','1','5']);
assert.deepEqual(media.publicProductMedia(files,'5').map(x=>x.id),['5','2','1']);
assert.deepEqual(media.publicProductMedia(files,'3').map(x=>x.id),['1','2','5']);
assert.equal(media.publicProductMedia([clip])[0].id,'2');
assert(media.validProductFeaturedMedia(files,'1'));assert(media.validProductFeaturedMedia(files,'2'));assert(media.validProductFeaturedMedia(files,''));
for(const id of ['3','4','foreign'])assert(!media.validProductFeaturedMedia(files,id));
assert(!media.validProductFeaturedMedia([photo],'2'));
assert.equal(media.publicProductMedia([privatePhoto,pdf]).length,0);
const catalog=load('lib/hub/catalog.ts',{'./countries':load('lib/hub/countries.ts')});
assert(catalog.getKind('product').fields.some(f=>f.key==='featuredMediaId'));
assert.deepEqual(catalog.getKind('product').fields.find(f=>f.key==='quarter').options,catalog.traditionalQuarters);
const server=fs.readFileSync('lib/server/hub.ts','utf8');assert(server.includes('validProductFeaturedMedia(record.attachments,fields.featuredMediaId)'));assert(server.includes('validProductFeaturedMedia(attachments,fields.featuredMediaId)'));
const editor=fs.readFileSync('components/product-media-editor.tsx','utf8');assert(editor.includes('type="file" multiple'));assert(editor.includes('URL.revokeObjectURL(href)'));assert(editor.includes('type="radio"'));assert(editor.includes('<video'));
console.log('PASS: selected image/video covers, legacy image fallback, attachment rejection, privacy, multi-file upload UI and preview cleanup.');

// Exercise the actual protected media response path using in-memory DB fixtures.
class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
const mediaLib=load('lib/hub/media.ts');
const id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
let actor=null,attached=false,record={id:'product-a',kind:'product',ownerId:'vendor',status:'pending',fields:{},attachments:[asset(id,'video/mp4')]};
const stored={...asset(id,'video/mp4'),ownerId:'vendor',state:'ready',size:18,chunks:1};
const db={collection(name){
 if(name==='hub_media')return {findOne:async()=>({...stored,...(attached?{recordId:record.id}:{})})};
 if(name==='hub_records')return {findOne:async()=>record};
 if(name==='hub_media_chunks')return {find(){return {sort(){return this},async toArray(){return [{data:Buffer.alloc(18)}];}};}};
 throw Error(name);
}};
const hub=load('lib/server/hub.ts',{'./business-categories':{},'@/lib/product-media':media,'@/lib/auth/account-state':{},'./media':{},'./db':{database:async()=>db,HttpError,cleanText:x=>String(x||'')},'./auth':{},'@/lib/hub/catalog':catalog,'@/lib/models':{},'./notifications':{},'@/lib/hub/request-notifications':{},'./ticketing':{},'@/lib/hub/approval-alerts':{approvalRolesForKind:()=>['PALACE_ADMIN','SUPER_ADMIN']},'./approval-alerts':{}});
const handler=load('lib/server/media.ts',{'./db':{database:async()=>db,cleanText:x=>String(x||''),HttpError},'./auth':{actorFor:async()=>actor,adminRoles:['SUPER_ADMIN']},'./hub':hub,'@/lib/hub/catalog':catalog,'@/lib/hub/media':mediaLib});
const request=new Request('https://test.local/api/hub/media/'+id,{headers:{Range:'bytes=0-9'}});
(async()=>{
 await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 actor={id:'vendor',role:'VENDOR'};
 let preview=await handler.mediaResponse(request,id);assert.equal(preview.status,206);assert.equal(preview.headers.get('content-type'),'video/mp4');assert.equal((await preview.arrayBuffer()).byteLength,10);
 attached=true;actor=null;
 await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 record.status='approved';preview=await handler.mediaResponse(request,id);assert.equal(preview.status,206);
 record.attachments[0].private=true;await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 record.attachments[0].private=false;record.internal=true;await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 actor={id:'vendor',role:'VENDOR'};assert.equal((await handler.mediaResponse(request,id)).status,206);
 console.log('PASS: owner preview before attachment/approval, ranged video response, approved public playback, private and internal media restrictions.');
 // Dedicated store image must be selected, uploaded as non-private and approved
 // with storefront consent. A private vendor record's other attachments never
 // become public, even when their individual attachment flag is unchecked.
 stored.mime='image/png';stored.private=false;
 record={id:'store-a',kind:'vendor',ownerId:'vendor',status:'pending',fields:{storefrontPublic:true,storefrontName:'Test shop',storefrontImageId:id},attachments:[asset(id,'image/png')]};
 actor={id:'vendor',role:'VENDOR'};attached=false;
 assert.equal((await handler.mediaResponse(request,id)).status,206);
 actor=null;await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 attached=true;await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 record.status='approved';assert.equal((await handler.mediaResponse(request,id)).status,206);
 record.fields.storefrontPublic=false;await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 record.fields.storefrontPublic=true;record.fields.storefrontImageId='';await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 record.fields.storefrontImageId=id;record.attachments[0].private=true;await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 record.attachments[0].private=false;record.interview=true;await assert.rejects(()=>handler.mediaResponse(request,id),e=>e.status===404);
 actor={id:'vendor',role:'VENDOR'};assert.equal((await handler.mediaResponse(request,id)).status,206);
 console.log('PASS: vendor image owner preview, selected approved public cover, opt-in, private evidence and unselected-file access restrictions.');
})().catch(e=>{console.error(e);process.exitCode=1});

assert(catalog.validStorefrontImage([photo],'1'));assert(catalog.validStorefrontImage([],undefined));
for(const id of ['2','3','4','foreign'])assert(!catalog.validStorefrontImage(files,id));
assert(server.includes('validStorefrontImage(record.attachments,fields.storefrontImageId)'));
assert(server.includes('validStorefrontImage(attachments,fields.storefrontImageId)'));
const storeEditor=fs.readFileSync('components/store-image-editor.tsx','utf8'),workspace=fs.readFileSync('components/hub-workspace.tsx','utf8');
assert(storeEditor.includes('URL.createObjectURL(pending)'));assert(storeEditor.includes('URL.revokeObjectURL(href)'));
assert(storeEditor.includes('attachmentUrl(asset.id)'));assert(storeEditor.includes('Remove image'));
assert(workspace.includes('checked={privateUpload} disabled={busy}'));assert(workspace.includes('private:storeImage?false:!productMedia&&privateUpload'));
assert(!workspace.includes('checked={kind.private||privateUpload}'));
console.log('PASS: selected image validation, upload preview lifecycle, replace/remove controls and user-selectable privacy for new attachments.');
