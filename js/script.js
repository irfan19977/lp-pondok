/* Vanilla JavaScript interactions for the static reference page. */
'use strict';
const SITE = {
  whatsapp: '6281234567890', // Ganti dengan nomor resmi panitia sebelum publikasi.
  school: "Ma'had Al-Firqoh An-Najiyah Malang",
};
const dataScript = document.createElement('script');
dataScript.src = 'js/reference-data.js';
dataScript.onload = initialize;
document.head.append(dataScript);


// LOADING SCREEN
(() => {
  const loader = document.createElement('div');
  loader.className = 'site-loader';
  loader.setAttribute('aria-hidden', 'true');

  loader.innerHTML = `
    <img
      class="site-loader-logo"
      src="assets/BADGE__2__1a6716d8.png"
      alt="Logo Ma'had"
    >

    <div class="site-loader-brand">
      <strong>MA'HAD TAHFIDZUL QUR'AN</strong>
      <span>AL-FIRQOH AN-NAJIYAH MALANG</span>
    </div>

    <div class="site-loader-progress">
      <div class="site-loader-track">
        <div class="site-loader-fill"></div>
      </div>

      <div class="site-loader-meta">
        <span class="site-loader-status">LOADING...</span>
        <span class="site-loader-percent">0%</span>
      </div>
    </div>
  `;

  document.body.classList.add('site-loading');
  document.body.append(loader);

  const logo = loader.querySelector('.site-loader-logo');
  const brand = loader.querySelector('.site-loader-brand');
  const progressPanel = loader.querySelector('.site-loader-progress');
  const fill = loader.querySelector('.site-loader-fill');
  const percent = loader.querySelector('.site-loader-percent');

  const startTime = Date.now();

  let currentProgress = 0;
  let pageLoaded = document.readyState === 'complete';
  let finished = false;

  const markLoaded = () => {
    pageLoaded = true;
  };

  if (!pageLoaded) {
    window.addEventListener('load', markLoaded, { once: true });
  }

  const fallbackTimer = setTimeout(markLoaded, 15000);

  const progressTimer = setInterval(() => {
    if (currentProgress < 90) {
      currentProgress += 0.65 + Math.random() * 0.45;
      currentProgress = Math.min(currentProgress, 90);
    } else if (
      pageLoaded &&
      Date.now() - startTime >= 1200 &&
      currentProgress < 100
    ) {
      currentProgress = Math.min(currentProgress + 2, 100);
    }

    fill.style.width = currentProgress + '%';
    percent.textContent = Math.floor(currentProgress) + '%';

    if (currentProgress >= 100 && !finished) {
      finished = true;
      clearInterval(progressTimer);
      clearTimeout(fallbackTimer);
      finishLoader();
    }
  }, 50);

  function removeLoader() {
    loader.remove();
    document.body.classList.remove('site-loading');
  }

  function finishLoader() {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // 1. Progress bar dan persentase menghilang terlebih dahulu
    progressPanel.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      {
        duration: 220,
        easing: 'ease',
        fill: 'forwards'
      }
    ).finished.then(() => {

      // 2. Logo dan background tetap terlihat sebentar
      setTimeout(() => {
        const navbarLogo = document.querySelector(
          '.site-overlay-1 .site-image-1'
        );

        // Fallback jika logo navbar tidak ditemukan
        if (reduceMotion || !logo || !navbarLogo) {
          loader.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            {
              duration: 850,
              easing: 'ease',
              fill: 'forwards'
            }
          ).finished.then(removeLoader);

          return;
        }

        const source = logo.getBoundingClientRect();
        const target = navbarLogo.getBoundingClientRect();

        if (!target.width || !target.height) {
          loader.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { duration: 850, fill: 'forwards' }
          ).finished.then(removeLoader);
          return;
        }

        // 3. Buat salinan logo untuk bergerak ke navbar
        const movingLogo = logo.cloneNode(true);
        const logoStyle = getComputedStyle(logo);

        Object.assign(movingLogo.style, {
          position: 'fixed',
          left: source.left + 'px',
          top: source.top + 'px',
          width: source.width + 'px',
          height: source.height + 'px',
          margin: '0',
          zIndex: '1000001',
          objectFit: logoStyle.objectFit,
          borderRadius: logoStyle.borderRadius,
          background: logoStyle.background,
          padding: logoStyle.padding,
          pointerEvents: 'none',
          transform: 'none'
        });

        document.body.appendChild(movingLogo);

        // Sembunyikan logo asli sementara
        logo.style.visibility = 'hidden';

        const previousVisibility = navbarLogo.style.visibility;
        navbarLogo.style.visibility = 'hidden';

        // Logo bergerak menuju navbar
        const logoAnimation = movingLogo.animate(
          [
            {
              left: source.left + 'px',
              top: source.top + 'px',
              width: source.width + 'px',
              height: source.height + 'px'
            },
            {
              left: target.left + 'px',
              top: target.top + 'px',
              width: target.width + 'px',
              height: target.height + 'px'
            }
          ],
          {
            duration: 1000,
            easing: 'cubic-bezier(.22, 1, .36, 1)',
            fill: 'forwards'
          }
        );

        // Tulisan Ma'had ikut menghilang bersama background
        const brandAnimation = brand.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          {
            duration: 1000,
            easing: 'ease',
            fill: 'forwards'
          }
        );

        const backgroundAnimation = loader.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          {
            duration: 1000,
            easing: 'ease',
            fill: 'forwards'
          }
        );

        Promise.all([
          logoAnimation.finished,
          brandAnimation.finished,
          backgroundAnimation.finished
        ]).then(() => {
          navbarLogo.style.visibility = previousVisibility;
          movingLogo.remove();
          removeLoader();
        });

      }, 300);
    });
  }
})();


function initialize() {
  const data = window.PAGE_DATA;
  let modal, menu, previousFocus, mobileMenu, closeMenuTimer;
  const siteHeader = document.querySelector('.site-row-1');
  if (siteHeader) {
    const updateScrolledHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 48);
    updateScrolledHeader();
    window.addEventListener('scroll', updateScrolledHeader, { passive: true });
  }
  const text = el => el.textContent.replace(/\s+/g, ' ').trim();
  const go = id => { closeMenu(); mobileMenu?.remove(); mobileMenu = null; const target=document.getElementById(id);if(target)target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });else location.href='index.html#'+id; };
  const whatsapp = message => window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message || 'Assalamu’alaikum, saya ingin berkonsultasi tentang PSB 2027–2028.')}`, '_blank', 'noopener,noreferrer');
  function closeMenu() {
    window.clearTimeout(closeMenuTimer);
    closeMenuTimer = null;
    const node = menu;
    menu = null;
    if (node && node.isConnected) node.remove();
    document.querySelectorAll('header [aria-expanded]').forEach(el => el.setAttribute('aria-expanded', 'false'));
  }
  function scheduleMenuClose(wrapper) {
    window.clearTimeout(closeMenuTimer);
    closeMenuTimer = window.setTimeout(() => {
      if (menu && wrapper.contains(menu) && !wrapper.matches(':hover')) closeMenu();
    }, 500);
  }
  function showMenu(button) {
    const label = text(button);
    if (!data.menus[label] || button.getAttribute('aria-expanded') === 'true') return;
    closeMenu();
    const template = document.getElementById(data.menus[label]);
    if (!template) return;
    menu = template.content.firstElementChild.cloneNode(true);
    menu.classList.add('local-menu');
    menu.addEventListener('mouseenter', () => {
      window.clearTimeout(closeMenuTimer);
      closeMenuTimer = null;
    });
    menu.addEventListener('mouseleave', () => scheduleMenuClose(button.parentElement));
    // Handle menu actions on the menu itself. These buttons are created from
    // templates after page load, so a local delegated handler keeps clicks
    // reliable even when the menu is rebuilt or focus/hover changes its state.
    menu.addEventListener('click', event => {
      const item = event.target.closest('button[role="menuitem"]');
      if (!item || !menu.contains(item)) return;
      event.stopPropagation();
      const title = text(item.querySelector('.site-block-136 > p:first-child') || item);
      if (title === 'Karya Siswa') { location.href = 'karya.html'; return; }
      if (routes[title]) go(routes[title]);
      else {
        const dialog = item.dataset.dialog || dialogs[title] || (/^rincian biaya\b/i.test(title) ? 'fees' : undefined);
        if (dialog) open(dialog);
      }
    });
    button.parentElement.append(menu);
    button.setAttribute('aria-expanded', 'true');
  }
  const desktopHover = matchMedia('(hover: hover) and (pointer: fine)');
  if (desktopHover.matches) {
    document.querySelectorAll('header .site-block-13').forEach(wrapper => {
      const button = wrapper.querySelector('button');
      if (!button || !data.menus[text(button)]) return;
      wrapper.addEventListener('mouseenter', () => {
        window.clearTimeout(closeMenuTimer);
        closeMenuTimer = null;
        showMenu(button);
      });
      wrapper.addEventListener('mouseleave', () => scheduleMenuClose(wrapper));
      button.addEventListener('focus', () => showMenu(button));
      wrapper.addEventListener('focusout', event => {
        if (!wrapper.contains(event.relatedTarget)) closeMenu();
      });
    });
  }
  function closeModal() { modal?.remove(); modal = null; document.body.classList.remove('modal-open'); previousFocus?.focus(); }
  function simple() {
    openHTML('tpl-modal-info');
  }
  function openHTML(templateId) {
    closeMenu(); mobileMenu?.remove(); mobileMenu = null;
    if (modal) closeModal();
    previousFocus = document.activeElement;
    const template = document.getElementById(templateId);
    if (!template) return;
    modal = template.content.firstElementChild.cloneNode(true);
    modal.classList.add('local-modal'); modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', modal.querySelector('h2,h3')?.textContent || 'Informasi Ma’had');
    document.body.append(modal); document.body.classList.add('modal-open');
    modal.querySelectorAll('button').forEach(button => {
      if (button.querySelector('.lucide-x') || text(button).startsWith('Tutup') || button.classList.contains('dialog-close')) { button.setAttribute('aria-label','Tutup dialog'); button.addEventListener('click',closeModal); }
    });
    modal.addEventListener('click',event=>{if(event.target===modal)closeModal();});
    modal.querySelector('input,button,a,select')?.focus();
  }
  function open(key) {
    if(key==='login') {
      window.location.href='login.html';return;
    }
    if(key==='register') {
      window.location.href='https://sisfina2026.lovable.app/pendaftaran';return;
    }
    if(key==='universities') {
      openHTML('tpl-modal-universities');
      setupUniversityList();
      return;
    }
    if(!data.modals[key])return;
    openHTML(data.modals[key]);
    if(key==='register') setupRegistration();
    if(key==='faq') setupFAQ();
    if(key==='facilities') setupFacilities();
    modal.querySelectorAll('button').forEach(button=>{
      const label=text(button);
      if(/WhatsApp|Konsultasi|Hubungi Panitia/.test(label)) button.onclick=()=>whatsapp();
      if(/Daftar Santri|Daftar Sekarang/.test(label)) button.onclick=()=>open('register');
      if(/Kelola/.test(label)) button.onclick=()=>open('login');
    });
  }
  function setupRegistration() {
    const form=modal.querySelector('form');
    form.querySelectorAll('input,select').forEach((input,index)=>{
      const label=input.closest('div').querySelector('label') || input.parentElement.parentElement.querySelector('label');
      input.id=`registration-${index}`;input.name=`field-${index}`;if(label)label.htmlFor=input.id;
      if(input.type==='tel'){input.pattern='[+0-9 ()-]{9,18}';input.title='Masukkan nomor WhatsApp yang valid (9–18 karakter).';}
    });
    const note=document.createElement('p');note.className='form-note';note.textContent='Formulir ini akan diteruskan ke WhatsApp panitia untuk verifikasi. Data belum tercatat sampai Anda mengirimkan pesan.';form.append(note);
    form.addEventListener('submit',event=>{
      event.preventDefault();if(!form.reportValidity())return;
      const inputs=[...form.querySelectorAll('input,select')];
      const labels=['Nama calon santri','Jenis kelamin','Jenjang','Asal sekolah','Hafalan','Nama wali','WhatsApp','Kota asal'];
      whatsapp('Assalamu’alaikum, saya ingin mendaftarkan santri baru tahun ajaran 2027–2028.\n\n'+inputs.map((input,i)=>`${labels[i]}: ${input.value.trim()}`).join('\n'));
      note.textContent='Formulir telah disiapkan. Silakan kirim pesan di WhatsApp untuk menyelesaikan pendaftaran.';
    });
  }
  const faqAnswers=[
    'Syarat utama meliputi: mengisi formulir pendaftaran, fotokopi Akta Kelahiran, Kartu Keluarga, rapor 2 semester terakhir, pas foto 3×4 berwarna, serta mengikuti tes membaca Al-Qur’an dan wawancara santri serta wali.',
    'Program One Day One Service memudahkan proses pendaftaran dan seleksi dalam satu hari layanan. Hubungi panitia untuk mengatur jadwal kedatangan.',
    'Program menargetkan hafalan 15–30 juz mutqin bersanad. Target bertahap disesuaikan dengan jenjang dan kemampuan santri.',
    'Pembelajaran IT dan multimedia diberikan secara bertahap dengan pendampingan, proyek nyata, dan adab penggunaan teknologi sesuai nilai Islam.',
    'Perizinan dan jadwal liburan mengikuti tata tertib ma’had. Informasi terbaru dapat ditanyakan langsung kepada panitia PSB.'
  ];
  function setupFAQ(){
    const questions=[...modal.querySelectorAll('button')].filter(el=>text(el).endsWith('?'));
    questions.forEach((button,index)=>{
      const container=button.parentElement;
      [...container.children].filter(el=>el!==button).forEach(el=>el.remove());
      const answer=document.createElement('p');answer.className='site-block-170';answer.textContent=faqAnswers[index];answer.hidden=index!==0;container.append(answer);button.setAttribute('aria-expanded',String(index===0));
      button.onclick=()=>{answer.hidden=!answer.hidden;button.setAttribute('aria-expanded',String(!answer.hidden));};
    });
  }
  function setupFacilities(){
    const categories=['Semua','Akademik','Hunian','Ibadah','Teknologi','Kebugaran'];
    const images=[...modal.querySelectorAll('img')];
    const cards=images.map(image=>{let card=image.parentElement;while(card.parentElement && card.parentElement.querySelectorAll('img').length===1)card=card.parentElement;return card;});
    const map={'Ruang Kelas Modern':'Akademik','Asrama yang Nyaman':'Hunian','Laboratorium Komputer':'Teknologi','Masjid':'Ibadah','Area Olahraga':'Kebugaran','Lingkungan Pesantren':'Hunian'};
    modal.querySelectorAll('button').forEach(button=>{if(categories.includes(text(button)))button.onclick=()=>{
      const selected=text(button);cards.forEach((card,i)=>{card.hidden=selected!=='Semua'&&map[images[i].alt]!==selected;});
      modal.querySelectorAll('button').forEach(el=>{if(categories.includes(text(el))){el.style.background=el===button?'#581c87':'';el.style.color=el===button?'#fff':'';el.setAttribute('aria-pressed',String(el===button));}});
    };});
  }
  function setupUniversityList(){
    const grid=modal?.querySelector('#university-modal-grid');
    if(!grid)return;
    universityCards.forEach((card,index)=>{
      const copy=card.cloneNode(true);
      copy.hidden=false;
      copy.removeAttribute('data-university');
      copy.dataset.universityType=index<2?'international':([5,6,9,10,14].includes(index)?'public':'islam-private');
      grid.append(copy);
    });
    const cards=[...grid.children];
    modal.querySelectorAll('[data-university-filter]').forEach(button=>button.addEventListener('click',()=>{
      const filter=button.dataset.universityFilter;
      cards.forEach(card=>{card.hidden=filter!=='all'&&card.dataset.universityType!==filter;});
      modal.querySelectorAll('[data-university-filter]').forEach(option=>{
        const active=option===button;
        option.setAttribute('aria-pressed',String(active));
      });
    }));
  }
  const routes={'Beranda':'beranda','Tentang':'tentang','Tentang Lembaga':'tentang','Program':'program','Pilar Kurikulum Terpadu':'program','Transparansi Tahfidz Mutqin':'tahfidz-progress','Keterampilan Digital & AI':'digital-skills','Pendampingan Masa Depan':'pendampingan','Fasilitas':'fasilitas','Sarana & Fasilitas':'fasilitas','Alumni':'alumni','Kiprah & Sebaran Alumni':'alumni'};
  const dialogs={'Daftar Santri':'register','Daftar Santri Sekarang':'register','Daftar Sekarang':'register','Lanjut Daftar Santri':'register','ONE DAYONE SERVICE':'register','ONE DAY ONE SERVICE':'register','Login':'login','Lihat Semua Fasilitas':'facilities','Lihat Profil & Kiprah Alumni':'alumni','Selengkapnya':'universities','Lihat Brosur Asli':'brochure','Biaya':'fees','Rincian Biaya Pendidikan':'fees','FAQ':'faq','Tanya Jawab (FAQ)':'faq','Kontak':'contact','Hubungi Panitia PSB':'contact','Portal Pengelola / Asatidzah':'login'};
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button||modal?.contains(button))return;
    const label=text(button);
    if(menu?.contains(button)) {
      // Menu cards contain both a title and a description. Resolve the title
      // explicitly so a small markup/copy change in the description cannot
      // swallow the click without opening its dialog.
      const title=text(button.querySelector('.site-block-136 > p:first-child') || button);
      if(title==='Karya Siswa'){location.href='karya.html';return;}
      const dialog=button.dataset.dialog || dialogs[title] || (/^rincian biaya\b/i.test(title) ? 'fees' : undefined);
      if(routes[title])go(routes[title]);else if(dialog)open(dialog);return;
    }
    if(data.menus[label]&&button.closest('header')) {
      const wasOpen=button.getAttribute('aria-expanded')==='true';
      if(wasOpen)closeMenu();else showMenu(button);
      return;
    }
    if(button.getAttribute('aria-label')==='Buka menu navigasi') {
      if(mobileMenu){mobileMenu.remove();mobileMenu=null;button.setAttribute('aria-expanded','false');return;}
      mobileMenu=document.getElementById('tpl-mobile-nav').content.firstElementChild.cloneNode(true);document.body.append(mobileMenu);button.setAttribute('aria-expanded','true');return;
    }
    if(label==='Berita'){location.href='berita.html';return;}
    if(label==='Lihat Semua Karya Santri'){location.href='karya.html';return;}
    if(label==='Karya Siswa'){location.href='karya.html';return;}
    if(routes[label]){go(routes[label]);return;}
    if(dialogs[label]){open(dialogs[label]);return;}
    if(/Kelola|Portal Admin/.test(label)){open('login');return;}
    if(/WhatsApp|Chat WA/.test(label)||button.getAttribute('aria-label')==='Konsultasi WhatsApp'){whatsapp();return;}
    if(label==="Lihat Profil Ma'had"){go('tentang');return;}
    if(label==='Status Domain & Siap Pakai'){simple();return;}
    if(!button.closest('.local-menu'))closeMenu();
  });
  document.addEventListener('click',event=>{if(menu&&!event.target.closest('header'))closeMenu();});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){closeModal();closeMenu();mobileMenu?.remove();mobileMenu=null;}
    if(event.key==='Tab'&&modal){
      const elements=[...modal.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')].filter(el=>el.getClientRects().length);
      const first=elements[0],last=elements.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
    }
  });
  // Keep every institution in the DOM so filtering works without network requests.
  const alumni=document.getElementById('alumni');
  const universityImages=[...(alumni?.querySelectorAll('img')||[])];
  const universityCards=universityImages.map(image=>{let card=image.parentElement;while(card.parentElement&&card.parentElement.querySelectorAll('img').length===1)card=card.parentElement;card.dataset.university='';return card;});
  const publicIndices=[5,6,9,10,14];
  const alumniCarousel=alumni?.querySelector('.alumni-carousel');
  const carouselDots=alumni?.querySelector('.alumni-carousel-dots');
  const visibleUniversities=()=>universityCards.filter(card=>!card.hidden);
  const carouselPositionCount=()=>{
    const visible=visibleUniversities();
    if(!alumniCarousel||!visible.length)return 0;
    const gap=parseFloat(getComputedStyle(alumniCarousel).columnGap)||0;
    const step=visible[0].getBoundingClientRect().width+gap;
    const perView=Math.max(1,Math.round(alumniCarousel.clientWidth/step));
    return Math.max(1,visible.length-perView+1);
  };
  const scrollToUniversity=index=>{
    const visible=visibleUniversities();
    if(!alumniCarousel||!visible.length)return;
    const target=visible[Math.max(0,Math.min(index,visible.length-1))];
    const offset=target.getBoundingClientRect().left-alumniCarousel.getBoundingClientRect().left+alumniCarousel.scrollLeft;
    alumniCarousel.scrollTo({left:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  const syncCarouselDots=()=>{
    if(!alumniCarousel||!carouselDots)return;
    const visible=visibleUniversities();
    if(!visible.length)return;
    const left=alumniCarousel.getBoundingClientRect().left;
    const current=visible.reduce((best,card,index)=>Math.abs(card.getBoundingClientRect().left-left)<Math.abs(visible[best].getBoundingClientRect().left-left)?index:best,0);
    const active=Math.min(current,carouselDots.children.length-1);
    [...carouselDots.children].forEach((dot,index)=>dot.setAttribute('aria-current',String(index===active)));
  };
  const renderCarouselDots=()=>{
    if(!carouselDots)return;
    carouselDots.replaceChildren();
    Array.from({length:carouselPositionCount()},(_,index)=>index).forEach(index=>{
      const dot=document.createElement('button');
      dot.type='button';
      dot.setAttribute('aria-label',`Tampilkan posisi ${index+1}`);
      dot.setAttribute('aria-current',String(index===0));
      dot.addEventListener('click',()=>scrollToUniversity(index));
      carouselDots.append(dot);
    });
  };
  if(alumniCarousel){
    renderCarouselDots();
    alumniCarousel.addEventListener('scroll',syncCarouselDots,{passive:true});
    const previous=alumni?.querySelector('[aria-label="Institusi sebelumnya"]');
    const following=alumni?.querySelector('[aria-label="Institusi berikutnya"]');
    previous?.addEventListener('click',()=>{
      syncCarouselDots();
      const current=[...carouselDots.children].findIndex(dot=>dot.getAttribute('aria-current')==='true');
      scrollToUniversity((current-1+carouselDots.children.length)%carouselDots.children.length);
    });
    following?.addEventListener('click',()=>{
      syncCarouselDots();
      const current=[...carouselDots.children].findIndex(dot=>dot.getAttribute('aria-current')==='true');
      scrollToUniversity((current+1)%carouselDots.children.length);
    });
    window.addEventListener('resize',()=>{renderCarouselDots();syncCarouselDots();});
    window.setInterval(()=>{
      if(document.hidden||document.body.classList.contains('modal-open')||alumniCarousel.matches(':hover')||alumni.contains(document.activeElement)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      syncCarouselDots();
      const current=[...carouselDots.children].findIndex(dot=>dot.getAttribute('aria-current')==='true');
      scrollToUniversity((current+1)%carouselDots.children.length);
    },4200);
  }
  const filterButtons=[...(alumni?.querySelectorAll('button')||[])].filter(button=>/\(\d+\)/.test(text(button)));
  filterButtons.forEach((button,filter)=>button.addEventListener('click',()=>{
    universityCards.forEach((card,index)=>{card.hidden=filter===1?index>1:filter===2?!publicIndices.includes(index):filter===3?(index<2||publicIndices.includes(index)):false;});
    filterButtons.forEach(el=>{el.setAttribute('aria-pressed',String(el===button));el.style.background=el===button?'#fbbf24':'#3b0764';el.style.color=el===button?'#3b0764':'#e9d5ff';});
    renderCarouselDots();
    scrollToUniversity(0);
  }));
  // The reference displays three testimonials at a time; arrows rotate them.
  const next=document.querySelector('[aria-label="Next testimonial"]');
  const prev=document.querySelector('[aria-label="Previous testimonial"]');
  if(next&&prev){
    const section=next.closest('section');const avatars=[...section.querySelectorAll('img')];
    const cards=avatars.map(image=>{let card=image.parentElement;while(card.parentElement&&card.parentElement.querySelectorAll('img').length===1)card=card.parentElement;return card;});
    if(cards.length>1){const parent=cards[0].parentElement;next.onclick=()=>parent.append(parent.firstElementChild);prev.onclick=()=>parent.prepend(parent.lastElementChild);}
  }
  // The report image itself is an accessible zoom control.
  const report=document.querySelector('#tahfidz-progress img');
  if(report){const target=report.closest('[data-report-preview]')||report;target.style.cursor='zoom-in';target.tabIndex=0;target.setAttribute('role','button');target.setAttribute('aria-label','Perbesar Laporan Tahfidz');
    const zoom=()=>{openHTML('tpl-modal-report');modal.querySelector('img').src=report.getAttribute('src');};
    target.onclick=zoom;target.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();zoom();}};
  }
}
