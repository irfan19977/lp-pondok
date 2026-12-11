'use strict';
(() => {
 const P=Pondok,E=P.escape,session=P.session();if(!session){location.replace('login.html');return;}
 let store=P.read(),section='dashboard',query='',filter='';
 const settingsKey='pondok-settings-v1';
 const permissionDefaults=[
   {id:'dashboard.view',name:'Lihat dashboard',description:'Melihat ringkasan dan aktivitas konten.'},
   {id:'categories.manage',name:'Kelola kategori',description:'Menambah, mengubah, dan menghapus kategori karya.'},
   {id:'works.manage',name:'Kelola karya siswa',description:'Mengelola karya siswa dan status publikasinya.'},
   {id:'news.manage',name:'Kelola berita',description:'Mengelola berita dan status publikasinya.'},
   {id:'settings.manage',name:'Kelola pengaturan',description:'Mengatur permission, role, dan user.'}
 ];
 function readSettings(){try{const value=JSON.parse(localStorage.getItem(settingsKey));if(value&&Array.isArray(value.permissions)&&Array.isArray(value.roles)&&Array.isArray(value.users))return value;}catch{}return {permissions:structuredClone(permissionDefaults),roles:[{id:'administrator',name:'Administrator',description:'Akses penuh ke seluruh fitur pengelolaan.',permissions:permissionDefaults.map(item=>item.id)},{id:'editor',name:'Editor Konten',description:'Mengelola konten berita dan karya siswa.',permissions:['dashboard.view','categories.manage','works.manage','news.manage']},{id:'viewer',name:'Pembaca',description:'Melihat ringkasan dashboard.',permissions:['dashboard.view']}],users:[{id:'user-admin',name:'Administrator',email:'admin@alfirqohannajiyah.sch.id',role:'administrator',status:'active'}]};}
 let settings=readSettings();
 const typeNames={gambar:'Gambar',artikel:'Artikel',tulisan:'Tulisan'};
 const sections={dashboard:['Dashboard','Ringkasan konten dan aktivitas publikasi ma’had.'],kategori:['Kategori Karya','Atur pengelompokan karya agar mudah ditemukan.'],karya:['Karya Siswa','Kelola dan apresiasi karya gambar, artikel, serta tulisan santri.'],berita:['Berita','Tulis dan publikasikan kabar terbaru dari ma’had.'],permission:['Permission','Atur izin yang dapat diberikan kepada setiap role.'],role:['Role','Kelompokkan permission sesuai tanggung jawab pengelola.'],user:['User','Kelola akun dashboard dan role yang dimiliki.']};
 const main=document.getElementById('main'),pageContent=document.getElementById('page-content'),dialog=document.getElementById('editor');let toastTimer;
 function toast(message){const el=document.getElementById('toast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4000);}
 function commit(next,message){try{P.save(next);store=next;render();toast(message);return true;}catch(error){toast(error.message);return false;}}
  function cloneTemplate(id){return document.getElementById(id).content.cloneNode(true);}
  function addOption(select,label,value,selected){const option=cloneTemplate('select-option-template').firstElementChild;option.value=value;option.textContent=label;option.selected=selected;select.add(option);}
 function render(){
   document.title=sections[section][0]+' | Portal Pengelola';document.getElementById('topbar-current').textContent=sections[section][0];
   document.getElementById('page-title').textContent=sections[section][0];document.getElementById('page-description').textContent=sections[section][1];
   const addButton=document.getElementById('page-add'),pageDate=document.getElementById('page-date');
   addButton.hidden=section==='dashboard';addButton.textContent='＋ Tambah '+({kategori:'Kategori',karya:'Karya',berita:'Berita',permission:'Permission',role:'Role',user:'User'}[section]||'');
   pageDate.hidden=section!=='dashboard';if(!pageDate.hidden)pageDate.textContent=new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric'}).format(new Date());
   document.querySelectorAll('[data-section]').forEach(a=>{a.classList.toggle('active',a.dataset.section===section);if(a.dataset.section===section)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
   pageContent.replaceChildren();
   if(section==='dashboard')pageContent.append(overview());
   else if(section==='kategori')pageContent.append(categories());
   else if(['permission','role','user'].includes(section))pageContent.append(settingsPage());
   else pageContent.append(cloneTemplate('listing-template'));
   const addHandler=()=>['permission','role','user'].includes(section)?editSetting():edit();if(main.querySelector('[data-add]'))main.querySelector('[data-add]').onclick=addHandler;
   main.querySelectorAll('[data-edit]').forEach(button=>button.onclick=()=>edit(button.dataset.edit));
   main.querySelectorAll('[data-delete]').forEach(button=>button.onclick=()=>remove(button.dataset.delete));
   main.querySelectorAll('[data-setting-edit]').forEach(button=>button.onclick=()=>editSetting(button.dataset.settingEdit));
   main.querySelectorAll('[data-setting-delete]').forEach(button=>button.onclick=()=>removeSetting(button.dataset.settingDelete));
   if(main.querySelector('#content-search'))main.querySelector('#content-search').value=query;if(main.querySelector('#content-filter'))main.querySelector('#content-filter').value=filter;
   if(main.querySelector('#settings-search'))main.querySelector('#settings-search').value=query;
   main.querySelector('#content-search')?.addEventListener('input',event=>{query=event.target.value;renderRows();});
   main.querySelector('#content-filter')?.addEventListener('change',event=>{filter=event.target.value;renderRows();});
   main.querySelector('#settings-search')?.addEventListener('input',event=>{query=event.target.value;renderSettingsRows();});
   main.querySelector('#settings-filter')?.addEventListener('change',event=>{filter=event.target.value;renderSettingsRows();});
   if(section==='berita'||section==='karya')renderRows();
   if(['permission','role','user'].includes(section))renderSettingsRows();
 }
 function overview(){
   const fragment=cloneTemplate('overview-template'),all=[...store.news,...store.works],published=all.filter(x=>x.status==='published').length;
   const stats=[['Total Karya Siswa',store.works.length,'Gambar, artikel, dan tulisan','images'],['Total Berita',store.news.length,'Semua berita yang dikelola','news'],['Kategori Karya',store.categories.length,'Kelompok kreativitas santri','categories'],['Konten Terbit',published,all.length-published+' konten masih berupa draf','published']];
   const statIcons={images:'stat-icon-images',news:'stat-icon-news',categories:'stat-icon-categories',published:'stat-icon-published'};
 const statsList=fragment.querySelector('[data-stats]');
   stats.forEach(value=>{const card=cloneTemplate('stat-template');card.querySelector('[data-label]').textContent=value[0];card.querySelector('[data-value]').textContent=value[1];card.querySelector('[data-note]').textContent=value[2];card.querySelector('[data-icon]').append(cloneTemplate(statIcons[value[3]]));statsList.append(card);});
   const types=Object.keys(typeNames).map(type=>({name:typeNames[type],value:store.works.filter(work=>work.type===type).length})),max=Math.max(...types.map(type=>type.value),1);
   fragment.querySelector('[data-chart]').setAttribute('aria-label',types.map(type=>type.name+': '+type.value).join(', '));
    types.forEach(type=>{const column=cloneTemplate('chart-column-template');column.querySelector('[data-value]').textContent=type.value;column.querySelector('[data-bar]').style.height=(type.value/max*135)+'px';fragment.querySelector('[data-chart-bars]').append(column);const label=cloneTemplate('chart-label-template').firstElementChild;label.textContent=type.name;fragment.querySelector('[data-chart-labels]').append(label);});
   [['Dipublikasikan',published],['Draf',all.length-published],['Total Konten',all.length]].forEach(([name,count])=>{const row=cloneTemplate('distribution-template');row.querySelector('[data-label]').textContent=name;row.querySelector('[data-count]').textContent=count+' konten';row.querySelector('[data-progress]').style.width=(all.length?count/all.length*100:0)+'%';fragment.querySelector('[data-distribution]').append(row);});
   const recent=all.map(item=>({...item,kind:store.news.some(news=>news.id===item.id)?'Berita':'Karya'})).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5),rows=fragment.querySelector('[data-recent-rows]');
   recent.forEach(item=>{const row=cloneTemplate('recent-row-template');row.querySelector('[data-title]').textContent=item.title;row.querySelector('[data-kind]').textContent=item.kind;setBadge(row.querySelector('[data-status]'),item.status);row.querySelector('[data-date]').textContent=P.date(item.date);rows.append(row);});
    if(!recent.length)rows.append(cloneTemplate('recent-empty-template'));
   return fragment;
 }
 function setBadge(element,status){element.classList.add(status==='published'?'green':'gray');element.textContent=status==='published'?'Dipublikasikan':'Draf';}
 function categories(){
   const fragment=cloneTemplate('categories-template'),grid=fragment.querySelector('[data-category-grid]');
   store.categories.forEach(category=>{const card=cloneTemplate('category-card-template');card.querySelector('[data-name]').textContent=category.name;card.querySelector('[data-description]').textContent=category.description;card.querySelector('[data-count]').textContent=store.works.filter(work=>work.category===category.id).length+' karya siswa';card.querySelector('[data-edit]').dataset.edit=category.id;card.querySelector('[data-delete]').dataset.delete=category.id;grid.append(card);});
   if(!store.categories.length){const empty=cloneTemplate('empty-card-template');empty.querySelector('[data-title]').textContent='Belum ada kategori';empty.querySelector('[data-message]').textContent='Tambahkan kategori untuk mengelompokkan karya siswa.';grid.append(empty);}
   return fragment;
 }
 function settingsPage(){
   const fragment=cloneTemplate('settings-template'),tabs=fragment.querySelectorAll('[data-tab]');
   tabs.forEach(tab=>{if(tab.dataset.tab===section)tab.setAttribute('aria-current','page');});
   const search=fragment.querySelector('#settings-search'),select=fragment.querySelector('#settings-filter');
   search.setAttribute('aria-label','Cari '+sections[section][0]);search.placeholder=section==='user'?'Cari nama atau email…':section==='permission'?'Cari kode, nama, atau deskripsi…':'Cari nama atau deskripsi…';
   select.setAttribute('aria-label','Filter '+sections[section][0]);
   const choices=section==='user'?[['','Semua status'],['active','Aktif'],['inactive','Nonaktif']]:section==='role'?[['','Semua role'],['used','Sudah dipakai'],['unused','Belum dipakai']]:[['','Semua permission'],['built-in','Bawaan'],['custom','Tambahan']];
    choices.forEach(([value,label])=>addOption(select,label,value,value===filter));
   fragment.querySelector('[data-head]').append(cloneTemplate('settings-'+section+'-head'));
   fragment.querySelector('#settings-summary').textContent='Menampilkan '+filteredSettings().length+' dari '+settings[section==='permission'?'permissions':section==='role'?'roles':'users'].length+' '+section;
   return fragment;
 }
 function filteredSettings(){
   const items=settings[section==='permission'?'permissions':section==='role'?'roles':'users'],term=query.trim().toLowerCase();
   return items.filter(item=>{
     const haystack=section==='permission'?`${item.id} ${item.name} ${item.description}`:section==='role'?`${item.name} ${item.description}`:`${item.name} ${item.email} ${settings.roles.find(role=>role.id===item.role)?.name||''}`;
     if(term&&!haystack.toLowerCase().includes(term))return false;
     if(section==='user'&&filter&&item.status!==filter)return false;
     if(section==='role'&&filter){const used=settings.users.some(user=>user.role===item.id);if(filter==='used'&&!used||filter==='unused'&&used)return false;}
     if(section==='permission'&&filter){const builtIn=permissionDefaults.some(permission=>permission.id===item.id);if(filter==='built-in'&&!builtIn||filter==='custom'&&builtIn)return false;}
     return true;
   }).sort((a,b)=>(a.name||a.id).localeCompare(b.name||b.id));
 }
 function renderSettingsRows(){
   const rows=document.getElementById('settings-rows'),items=filteredSettings(),total=settings[section==='permission'?'permissions':section==='role'?'roles':'users'].length;
   rows.replaceChildren();
   items.forEach(item=>{
     if(section==='permission'){
       const row=cloneTemplate('permission-row-template');row.querySelector('[data-code]').textContent=item.id;row.querySelector('[data-name]').textContent=item.name;row.querySelector('[data-description]').textContent=item.description;row.querySelector('[data-setting-edit]').dataset.settingEdit=item.id;row.querySelector('[data-setting-delete]').dataset.settingDelete=item.id;rows.append(row);
     }else if(section==='role'){
       const row=cloneTemplate('role-row-template'),names=item.permissions.map(id=>settings.permissions.find(permission=>permission.id===id)?.name).filter(Boolean),users=settings.users.filter(user=>user.role===item.id).length;
       row.querySelector('[data-name]').textContent=item.name;row.querySelector('[data-description]').textContent=item.description;row.querySelector('[data-permissions]').textContent=names.length+' permission';row.querySelector('[data-users]').textContent=users;row.querySelector('[data-setting-edit]').dataset.settingEdit=item.id;row.querySelector('[data-setting-delete]').dataset.settingDelete=item.id;rows.append(row);
     }else{
       const row=cloneTemplate('user-row-template');row.querySelector('[data-name]').textContent=item.name;row.querySelector('[data-email]').textContent=item.email;row.querySelector('[data-role]').textContent=settings.roles.find(role=>role.id===item.role)?.name||'Belum ada role';setBadge(row.querySelector('[data-status]'),item.status==='active'?'published':'draft');row.querySelector('[data-status]').textContent=item.status==='active'?'Aktif':'Nonaktif';row.querySelector('[data-setting-edit]').dataset.settingEdit=item.id;row.querySelector('[data-setting-delete]').dataset.settingDelete=item.id;rows.append(row);
     }
   });
   if(!items.length){const row=cloneTemplate('setting-empty-template');row.querySelector('[data-cell]').colSpan=section==='permission'?4:5;row.querySelector('[data-title]').textContent={permission:'Tidak ada permission yang sesuai',role:'Tidak ada role yang sesuai',user:'Tidak ada user yang sesuai'}[section];rows.append(row);}
   document.getElementById('settings-summary').textContent='Menampilkan '+items.length+' dari '+total+' '+section;
   main.querySelectorAll('[data-setting-edit]').forEach(button=>button.onclick=()=>editSetting(button.dataset.settingEdit));main.querySelectorAll('[data-setting-delete]').forEach(button=>button.onclick=()=>removeSetting(button.dataset.settingDelete));
 }
 function persistSettings(next,message){try{localStorage.setItem(settingsKey,JSON.stringify(next));settings=next;render();toast(message);return true;}catch{toast('Pengaturan tidak dapat disimpan di browser ini.');return false;}}
 function editSetting(id){
   const key=section==='permission'?'permissions':section==='role'?'roles':'users',items=settings[key],item=items.find(entry=>entry.id===id)||{id:'',name:'',description:'',permissions:[],email:'',role:settings.roles[0]?.id||'',status:'active'},isEdit=Boolean(id);
   openDialog('setting-editor-template');dialog.querySelector('[data-dialog-title]').textContent=(isEdit?'Edit ':'Tambah ')+sections[section][0];dialog.querySelector('[data-submit-label]').textContent='Simpan '+sections[section][0];
   const form=document.getElementById('setting-form');
   dialog.querySelectorAll('[data-setting-fields]').forEach(group=>{const active=group.dataset.settingFields===section;group.hidden=!active;group.querySelectorAll('input,select,textarea').forEach(control=>control.disabled=!active);});
   if(section==='permission'){
     const code=document.getElementById('setting-id');code.value=item.id;code.readOnly=isEdit;document.getElementById('setting-name').value=item.name;document.getElementById('setting-description').value=item.description;
   }else if(section==='role'){
     document.getElementById('setting-role-name').value=item.name;document.getElementById('setting-role-description').value=item.description;
     const options=dialog.querySelector('[data-permission-options]');settings.permissions.forEach(permission=>{const option=cloneTemplate('permission-option-template'),input=option.querySelector('input');input.value=permission.id;input.checked=item.permissions.includes(permission.id);option.querySelector('[data-name]').textContent=permission.name;option.querySelector('[data-description]').textContent=permission.description;options.append(option);});
      dialog.querySelector('[data-empty-permissions]').hidden=Boolean(settings.permissions.length);
   }else{
     document.getElementById('setting-user-name').value=item.name;document.getElementById('setting-email').value=item.email;const roleSelect=document.getElementById('setting-role'),statusSelect=document.getElementById('setting-status');
      settings.roles.forEach(role=>addOption(roleSelect,role.name,role.id,role.id===item.role));statusSelect.value=item.status;
   }
   form.onsubmit=event=>{
     event.preventDefault();if(!form.reportValidity())return;const data=new FormData(form),value=Object.fromEntries(data.entries());
     if(section==='permission'){
       value.id=isEdit?item.id:value.id.trim().toLowerCase();value.name=value.name.trim();value.description=value.description.trim();
       if(settings.permissions.some(permission=>permission.id===value.id&&permission.id!==item.id)){toast('Kode permission sudah digunakan.');return;}
     }else if(section==='role'){
       value.name=value.name.trim();value.description=value.description.trim();value.permissions=data.getAll('permission');value.id=item.id||crypto.randomUUID();
     }else{
       value.name=value.name.trim();value.email=value.email.trim().toLowerCase();value.id=item.id||crypto.randomUUID();
       if(settings.users.some(user=>user.email===value.email&&user.id!==item.id)){toast('Email tersebut sudah digunakan.');return;}
     }
     const next=structuredClone(settings),index=next[key].findIndex(entry=>entry.id===item.id);if(index<0)next[key].push(value);else next[key][index]=value;
     if(persistSettings(next,sections[section][0]+' berhasil '+(isEdit?'diperbarui':'ditambahkan')+'.'))dialog.close();
   };
 }
 function removeSetting(id){
   const key=section==='permission'?'permissions':section==='role'?'roles':'users',item=settings[key].find(entry=>entry.id===id);if(!item)return;
   if(section==='role'&&settings.users.some(user=>user.role===id)){toast('Role ini masih digunakan oleh user. Ubah role user terlebih dahulu.');return;}
   openDialog('delete-dialog-template');dialog.querySelector('[data-dialog-title]').textContent='Hapus '+sections[section]+'?';dialog.querySelector('[data-confirm-copy]').textContent='Anda akan menghapus '+(item.name||item.id)+'.';
   dialog.querySelector('[data-confirm]').onclick=()=>{const next=structuredClone(settings);next[key]=next[key].filter(entry=>entry.id!==id);if(section==='permission')next.roles.forEach(role=>role.permissions=role.permissions.filter(permission=>permission!==id));if(persistSettings(next,sections[section][0]+' berhasil dihapus.'))dialog.close();};
 }
 function renderRows(){
   const kind=section==='berita'?'news':'works',rows=document.getElementById('table-rows'),items=store[kind].filter(item=>(!filter||item.status===filter)&&(item.title+' '+item.author).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date));
   rows.replaceChildren();
   const header=main.querySelector('[data-title-heading]');header.textContent=section==='berita'?'JUDUL BERITA':'JUDUL KARYA';
   main.querySelector('[data-category-heading]').textContent=section==='karya'?'JENIS / KATEGORI':'KATEGORI';
   items.forEach(item=>{
     const row=cloneTemplate('content-row-template'),image=P.safeImage(item.image),imageElement=row.querySelector('[data-image]'),thumb=row.querySelector('[data-thumb]');
     row.querySelector('[data-title]').textContent=item.title;row.querySelector('[data-author]').textContent=item.author;
     imageElement.hidden=!image;if(image){imageElement.src=image;imageElement.alt='';thumb.hidden=true;}
     row.querySelector('[data-kind]').textContent=section==='karya'?typeNames[item.type]||'Karya':'';
     row.querySelector('[data-category]').textContent=section==='karya'?store.categories.find(category=>category.id===item.category)?.name||'Tanpa kategori':item.category;
     setBadge(row.querySelector('[data-status]'),item.status);row.querySelector('[data-date]').textContent=P.date(item.date);
     const view=row.querySelector('[data-view]');if(item.status==='published'){view.hidden=false;view.href=(kind==='news'?'detail-berita':'detail-karya')+'.html?id='+encodeURIComponent(item.id);view.setAttribute('aria-label','Lihat '+item.title);}
     row.querySelector('[data-edit]').dataset.edit=item.id;row.querySelector('[data-edit]').setAttribute('aria-label','Edit '+item.title);
     row.querySelector('[data-delete]').dataset.delete=item.id;row.querySelector('[data-delete]').setAttribute('aria-label','Hapus '+item.title);rows.append(row);
   });
   if(!items.length){const row=cloneTemplate('empty-row-template');row.querySelector('[data-cell]').colSpan=5;row.querySelector('[data-title]').textContent='Tidak ada konten yang sesuai';row.querySelector('[data-message]').textContent='Ubah kata kunci atau filter, atau tambahkan konten baru.';rows.append(row);}
   document.getElementById('table-summary').textContent='Menampilkan '+items.length+' dari '+store[kind].length+' '+(section==='berita'?'berita':'karya siswa');
   main.querySelectorAll('[data-edit]').forEach(button=>button.onclick=()=>edit(button.dataset.edit));main.querySelectorAll('[data-delete]').forEach(button=>button.onclick=()=>remove(button.dataset.delete));
 }
 function openDialog(templateId){
   const template=document.getElementById(templateId);dialog.replaceChildren(template.content.cloneNode(true));
   dialog.classList.toggle('editor-xl',Boolean(dialog.querySelector('.rich-editor-shell')));dialog.showModal();
   dialog.querySelector('[data-close]')?.addEventListener('click',()=>dialog.close());dialog.querySelector('[data-cancel]')?.addEventListener('click',()=>dialog.close());
 }
 function edit(id){
   const categoryMode=section==='kategori',kind=categoryMode?'categories':section==='berita'?'news':'works';
   const item=store[kind].find(entry=>entry.id===id)||{title:'',name:'',description:'',type:'gambar',category:categoryMode?'':kind==='works'?store.categories[0]?.id||'':'Kegiatan',author:'',status:'draft',image:'',content:'',date:new Date().toISOString().slice(0,10)};
   const noun=categoryMode?'Kategori':kind==='works'?'Karya Siswa':'Berita';
   openDialog(categoryMode?'category-editor-template':'content-editor-template');
   dialog.querySelector('[data-dialog-title]').textContent=(id?'Edit ':'Tambah ')+noun;
   const form=document.getElementById('editor-form'),feedback=document.getElementById('editor-feedback');
   dialog.querySelector('[data-submit-label]').textContent='Simpan '+noun;
   if(categoryMode){
     document.getElementById('field-name').value=item.name;document.getElementById('field-description').value=item.description;
     form.onsubmit=event=>{
       event.preventDefault();if(!form.reportValidity())return;
       const values=Object.fromEntries(new FormData(form));Object.keys(values).forEach(key=>values[key]=values[key].trim());
       if(!values.name){feedback.textContent='Nama kategori wajib diisi.';return;}
       if(store.categories.some(entry=>entry.id!==id&&entry.name.toLowerCase()===values.name.toLowerCase())){feedback.textContent='Nama kategori sudah digunakan.';return;}
       const next=structuredClone(store),record={...values,id:id||crypto.randomUUID()},index=next.categories.findIndex(entry=>entry.id===id);
       if(index<0)next.categories.push(record);else next.categories[index]=record;
       if(commit(next,'Kategori berhasil '+(id?'diperbarui':'ditambahkan')+'.'))dialog.close();
     };
     return;
   }
   const titleInput=document.getElementById('field-title'),typeInput=document.getElementById('field-type'),authorField=dialog.querySelector('[data-author-field]'),worksAuthorField=dialog.querySelector('[data-works-author-field]');
   titleInput.value=item.title;dialog.querySelector('[data-title-label]').textContent=kind==='works'?'Judul karya':'Judul berita';
   dialog.querySelector('[data-content-label]').textContent=kind==='works'?'Isi tulisan / deskripsi karya':'Isi berita';
   dialog.querySelector('#field-image').previousElementSibling.textContent=kind==='works'?'Gambar karya / sampul':'Gambar sampul';
   typeInput.value=item.type||'gambar';typeInput.required=kind==='works';dialog.querySelector('[data-type-field]').hidden=kind!=='works';
   authorField.hidden=kind==='works';authorField.querySelector('input').disabled=kind==='works';authorField.querySelector('input').value=kind==='news'?item.author:'';
   worksAuthorField.hidden=kind!=='works';worksAuthorField.querySelector('input').required=kind==='works';worksAuthorField.querySelector('input').value=kind==='works'?item.author:'';
   const categorySelect=document.getElementById('field-category'),categoryOptions=kind==='works'?store.categories.map(entry=>[entry.id,entry.name]):[...new Set(['Kegiatan','Pengumuman','Pendidikan','Prestasi',...store.news.map(entry=>entry.category),item.category].filter(Boolean))].map(value=>[value,value]);
    categoryOptions.forEach(([value,label])=>addOption(categorySelect,label,value,value===item.category));
   document.getElementById('field-date').value=item.date;document.getElementById('field-status').value=item.status;
   const preview=document.getElementById('image-preview'),url=document.getElementById('field-image'),file=document.getElementById('image-file');
   url.value=item.image?.startsWith('data:')?'':item.image||'';let uploaded=item.image?.startsWith('data:')?item.image:'',loading=false;
   const initialImage=P.safeImage(item.image);preview.hidden=!initialImage;if(initialImage)preview.src=initialImage;
   url.oninput=()=>{uploaded='';const src=P.safeImage(url.value.trim());preview.hidden=!src;if(src)preview.src=src;};
   file.onchange=()=>{const selected=file.files[0];if(!selected)return;if(!['image/jpeg','image/png','image/webp'].includes(selected.type)||selected.size>1024*1024){feedback.textContent='Pilih gambar JPG, PNG, atau WebP dengan ukuran maksimal 1 MB.';file.value='';return;}loading=true;const reader=new FileReader();reader.onload=()=>{uploaded=reader.result;url.value='';preview.src=uploaded;preview.hidden=false;loading=false;feedback.textContent='';};reader.onerror=()=>{loading=false;feedback.textContent='Gambar tidak dapat dibaca. Coba berkas lain.';};reader.readAsDataURL(selected);};
   document.getElementById('remove-image').onclick=()=>{uploaded='';url.value='';file.value='';preview.hidden=true;preview.removeAttribute('src');};
   const richEditor=document.getElementById('field-content-editor'),contentField=document.getElementById('field-content');
    const content=new DOMParser().parseFromString(P.contentHTML(item.content),'text/html');
    richEditor.replaceChildren(...content.body.childNodes);const syncContent=()=>{contentField.value=richEditor.innerHTML;};syncContent();richEditor.addEventListener('input',syncContent);
   dialog.querySelector('[data-rich-block-format]').addEventListener('change',event=>{richEditor.focus();document.execCommand('formatBlock',false,event.currentTarget.value);syncContent();});
   dialog.querySelectorAll('[data-rich-command]').forEach(button=>{button.addEventListener('mousedown',event=>event.preventDefault());button.addEventListener('click',()=>{richEditor.focus();document.execCommand(button.dataset.richCommand,false,button.dataset.richValue||null);syncContent();});});
   const linkButton=dialog.querySelector('[data-rich-link]');linkButton.addEventListener('mousedown',event=>event.preventDefault());linkButton.addEventListener('click',()=>{const href=window.prompt('Masukkan alamat tautan (https:// atau mailto:)');if(!href)return;if(!/^(https?:\/\/|mailto:)/i.test(href.trim())){toast('Gunakan tautan http, https, atau mailto.');return;}richEditor.focus();document.execCommand('createLink',false,href.trim());syncContent();});
   form.onsubmit=event=>{
     event.preventDefault();if(!form.reportValidity())return;if(loading){feedback.textContent='Tunggu hingga gambar selesai dibaca.';return;}
     const values=Object.fromEntries(new FormData(form));Object.keys(values).forEach(key=>values[key]=values[key].trim());values.content=P.sanitizeContent(richEditor.innerHTML);
     if(!values.title||!values.author||!P.contentText(values.content)){feedback.textContent='Judul, penulis, dan isi konten wajib diisi.';return;}
     if(P.contentText(values.content).length>30000){feedback.textContent='Isi konten terlalu panjang. Maksimal 30.000 karakter.';return;}
     values.image=uploaded||values.image;
     if(values.image&&!P.safeImage(values.image)){feedback.textContent='Alamat gambar tidak valid. Gunakan URL http/https atau lokasi assets/.';return;}
     if(kind==='works'&&values.type==='gambar'&&!values.image){feedback.textContent='Karya jenis gambar memerlukan gambar. Unggah gambar atau masukkan URL.';return;}
     if(kind==='works'&&!store.categories.some(entry=>entry.id===values.category)){feedback.textContent='Pilih kategori karya yang tersedia.';return;}
     const next=structuredClone(store),record={...values,id:id||crypto.randomUUID()},index=next[kind].findIndex(entry=>entry.id===id);
     if(index<0)next[kind].push(record);else next[kind][index]=record;
     if(commit(next,noun+' berhasil '+(id?'diperbarui':'ditambahkan')+'.'))dialog.close();
   };
 }
 function remove(id){
   const kind=section==='kategori'?'categories':section==='berita'?'news':'works',item=store[kind].find(entry=>entry.id===id);if(!item)return;
   if(kind==='categories'&&store.works.some(work=>work.category===id)){toast('Kategori masih digunakan oleh karya siswa. Pindahkan karya ke kategori lain terlebih dahulu.');return;}
   openDialog('delete-dialog-template');dialog.querySelector('[data-dialog-title]').textContent='Hapus '+(section==='kategori'?'Kategori':'Konten')+'?';dialog.querySelector('[data-confirm-copy]').textContent='Anda akan menghapus '+(item.title||item.name)+'. Konten yang dihapus tidak dapat dipulihkan.';
   dialog.querySelector('[data-confirm]').onclick=()=>{const next=structuredClone(store);next[kind]=next[kind].filter(entry=>entry.id!==id);if(commit(next,'Data berhasil dihapus.'))dialog.close();};
 }
 const sectionFiles={dashboard:'dashboard.html',kategori:'dashboard-kategori.html',karya:'dashboard-karya.html',berita:'dashboard-berita.html',permission:'dashboard-permission.html',role:'dashboard-role.html',user:'dashboard-user.html'};
 function route(){
   const pageSection=document.body.dataset.section;
   const legacySection=location.hash.slice(1);
   if(Object.hasOwn(sectionFiles,legacySection)&&legacySection!==pageSection){location.replace(sectionFiles[legacySection]);return;}
   section=Object.hasOwn(sections,pageSection)?pageSection:'dashboard';query='';filter='';
   document.querySelector('.sidebar').classList.remove('open');
   document.querySelector('.mobile-sidebar').setAttribute('aria-expanded','false');
   render();
 }
 window.addEventListener('hashchange',route);window.addEventListener('storage',()=>{store=P.read();settings=readSettings();render();});
 document.getElementById('logout').onclick=()=>{sessionStorage.removeItem('pondok-session');localStorage.removeItem('pondok-session');location.href='login.html';};
 document.querySelector('.mobile-sidebar').onclick=event=>{const sidebar=document.querySelector('.sidebar');sidebar.classList.toggle('open');event.currentTarget.setAttribute('aria-expanded',String(sidebar.classList.contains('open')));};
 document.addEventListener('click',event=>{if(matchMedia('(max-width:767px)').matches&&!event.target.closest('.sidebar,.mobile-sidebar')){document.querySelector('.sidebar').classList.remove('open');document.querySelector('.mobile-sidebar').setAttribute('aria-expanded','false');}});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
 route();
})();
