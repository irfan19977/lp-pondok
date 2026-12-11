/* Vanilla JavaScript interactions for the static reference page. */
'use strict';
const SITE = {
  whatsapp: '6285166098036', // Nomor resmi panitia dalam format internasional untuk tautan WhatsApp.
  school: "Ma'had Al-Firqoh An-Najiyah Malang",
};

function initialize() {
  let modal, menu, previousFocus, mobileMenu, closeMenuTimer;
  const siteHeader = document.querySelector('.site-row-1');
  if (siteHeader) {
    const updateScrolledHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 48);
    updateScrolledHeader();
    window.addEventListener('scroll', updateScrolledHeader, { passive: true });
  }
  const text = el => el.textContent.replace(/\s+/g, ' ').trim();
  const mobileToggle = document.querySelector('.site-button-6');
  function closeMobileMenu() {
    mobileMenu?.remove();
    mobileMenu = null;
    mobileToggle?.setAttribute('aria-expanded', 'false');
  }
  const go = id => { closeMenu(); closeMobileMenu(); const target=document.getElementById(id);if(target)target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });else location.href='index.html#'+id; };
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
    const template = button.parentElement.querySelector('template[id^="tpl-menu-"]');
    if (!template || button.getAttribute('aria-expanded') === 'true') return;
    closeMenu();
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
      if (!button || !wrapper.querySelector('template[id^="tpl-menu-"]')) return;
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
  function closeModal(restoreFocus = true) {
    if (!modal) return;
    modal.remove();
    modal = null;
    document.body.classList.remove('modal-open');
    if (restoreFocus) previousFocus?.focus({ preventScroll: true });
  }
  function simple() {
    openHTML('tpl-modal-info');
  }
  function openHTML(templateId) {
    const template = document.getElementById(templateId);
    if (!template) return;
    if (modal) closeModal();
    const focused = document.activeElement;
    previousFocus = mobileMenu?.contains(focused) ? mobileToggle : focused;
    closeMenu(); closeMobileMenu();
    modal = template.content.firstElementChild.cloneNode(true);
    modal.classList.add('local-modal'); modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', modal.querySelector('h2,h3')?.textContent || 'Informasi Ma’had');
    document.body.append(modal); document.body.classList.add('modal-open');
    modal.querySelectorAll('button').forEach(button => {
      if (button.querySelector('.lucide-x') || text(button).startsWith('Tutup') || button.classList.contains('dialog-close')) { button.setAttribute('aria-label','Tutup dialog'); button.addEventListener('click',closeModal); }
    });
    modal.addEventListener('click',event=>{if(event.target===modal)closeModal();});
    modal.querySelectorAll('[data-dialog-close]').forEach(link=>link.addEventListener('click',()=>closeModal(false)));
    modal.querySelector('input,button,a,select')?.focus();
    return modal;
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
    if(!openHTML(`tpl-modal-${key}`))return;
    if(key==='faq') setupFAQ();
    if(key==='facilities') setupFacilities();
    modal.querySelectorAll('button').forEach(button=>{
      const label=text(button);
      if(/WhatsApp|Konsultasi|Hubungi Panitia/.test(label)) button.onclick=()=>whatsapp();
      if(/Daftar Santri|Daftar Sekarang/.test(label)) button.onclick=()=>open('register');
      if(/Kelola/.test(label)) button.onclick=()=>open('login');
    });
  }
  function setupFAQ(){
    modal.querySelectorAll('[data-faq-answer]').forEach(answer=>{
      const button=answer.previousElementSibling;
      button.setAttribute('aria-expanded',String(!answer.hidden));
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
      copy.dataset.universityType=index<2?'international':([5,6,10,14].includes(index)?'public':'islam-private');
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
    const dialogLink=event.target.closest('a[data-dialog]');
    if(dialogLink && !modal?.contains(dialogLink)) { event.preventDefault(); open(dialogLink.dataset.dialog); return; }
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
    if(button.closest('header') && button.parentElement.querySelector('template[id^="tpl-menu-"]')) {
      const wasOpen=button.getAttribute('aria-expanded')==='true';
      if(wasOpen)closeMenu();else showMenu(button);
      return;
    }
    if(button.dataset.dialog){open(button.dataset.dialog);return;}
    if(button===mobileToggle) {
      if(mobileMenu){closeMobileMenu();return;}
      mobileMenu=document.getElementById('tpl-mobile-nav').content.firstElementChild.cloneNode(true);document.body.append(mobileMenu);button.setAttribute('aria-expanded','true');return;
    }
    if(label==='Berita'){location.href='berita.html';return;}
    if(label==='Lihat Semua Karya Santri'){location.href='karya.html';return;}
    if(label==='Karya Siswa'){location.href='karya.html';return;}
    if(routes[label]){go(routes[label]);return;}
    if(dialogs[label]){open(dialogs[label]);return;}
    if(/Kelola|Portal Admin/.test(label)){open('login');return;}
    if(/WhatsApp|Chat WA/.test(label)||button.getAttribute('aria-label')==='Konsultasi WhatsApp'){whatsapp();return;}
    if(label==='Status Domain & Siap Pakai'){simple();return;}
    if(!button.closest('.local-menu'))closeMenu();
  });
  document.addEventListener('click',event=>{if(menu&&!event.target.closest('header'))closeMenu();});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){closeModal();closeMenu();closeMobileMenu();}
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
  const publicIndices=[5,6,10,14];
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
      const dot=document.getElementById('alumni-carousel-dot-template').content.firstElementChild.cloneNode(true);
      dot.setAttribute('aria-label',`Tampilkan posisi ${index+1}`);
      dot.setAttribute('aria-current',String(index===0));
      dot.addEventListener('click',()=>scrollToUniversity(index));
      carouselDots.append(dot);
    });
  };
  let alumniAutoplayTimer;
  const startAlumniAutoplay=()=>{
    window.clearInterval(alumniAutoplayTimer);
    alumniAutoplayTimer=window.setInterval(()=>{
      if(document.hidden||document.body.classList.contains('modal-open')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const visible=visibleUniversities();
      if(visible.length<2||carouselDots.children.length<2)return;
      syncCarouselDots();
      const current=[...carouselDots.children].findIndex(dot=>dot.getAttribute('aria-current')==='true');
      scrollToUniversity((Math.max(0,current)+1)%carouselDots.children.length);
    },4200);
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
    startAlumniAutoplay();
  }
  const filterButtons=[...(alumni?.querySelectorAll('button')||[])].filter(button=>/\(\d+\)/.test(text(button)));
  filterButtons.forEach((button,filter)=>button.addEventListener('click',()=>{
    universityCards.forEach((card,index)=>{card.hidden=filter===1?index>1:filter===2?!publicIndices.includes(index):filter===3?(index<2||publicIndices.includes(index)):false;});
    filterButtons.forEach(el=>{el.setAttribute('aria-pressed',String(el===button));el.style.background=el===button?'#fbbf24':'#3b0764';el.style.color=el===button?'#3b0764':'#e9d5ff';});
    renderCarouselDots();
    scrollToUniversity(0);
    syncCarouselDots();
    startAlumniAutoplay();
  }));
  // Keep testimonial cards in a single horizontal track so extra cards never wrap into another row.
  const next=document.querySelector('[aria-label="Next testimonial"]');
  const prev=document.querySelector('[aria-label="Previous testimonial"]');
  if(next&&prev){
    const section=next.closest('section');
    const track=section.querySelector('.site-grid-17');
    const cards=[...(track?.querySelectorAll(':scope > .site-row-60')||[])];
    const dots=section.querySelector('.site-row-62');
    if(cards.length>1){
      track.classList.add('testimonial-track');
      let currentIndex=0;
      const perView=()=>matchMedia('(min-width: 48rem)').matches?3:1;
      let cloneCount=0;
      let loopTimer;
      const stepSize=()=>cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).gap)||0);
      const updateDots=()=>{
        if(!dots)return;
        const active=(currentIndex%cards.length+cards.length)%cards.length;
        [...dots.children].forEach((dot,index)=>{
          dot.setAttribute('aria-current',String(index===active));
          dot.classList.toggle('is-active',index===active);
        });
      };
      const setPosition=(index,smooth=false)=>{
        track.style.scrollBehavior=smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto';
        track.scrollLeft=index*stepSize();
      };
      const rebuildTrack=()=>{
        cloneCount=perView();
        const basis=perView()===1?'100%':'calc((100% - 48px) / 3)';
        const makeClone=card=>{
          const clone=card.cloneNode(true);
          clone.setAttribute('aria-hidden','true');
          clone.querySelectorAll('a,button,[tabindex]').forEach(element=>element.setAttribute('tabindex','-1'));
          clone.style.flex=`0 0 ${basis}`;
          return clone;
        };
        const before=cards.slice(-cloneCount).map(makeClone);
        const after=cards.slice(0,cloneCount).map(makeClone);
        cards.forEach(card=>{card.style.flex=`0 0 ${basis}`;});
        track.replaceChildren(...before,...cards,...after);
        setPosition(cloneCount+currentIndex);
      };
      const renderDots=()=>{
        if(!dots)return;
        dots.replaceChildren();
        Array.from({length:cards.length},(_,index)=>index).forEach(index=>{
          const dot=document.createElement('button');
          dot.type='button';
          dot.className='testimonial-dot';
          dot.setAttribute('aria-label',`Tampilkan testimoni posisi ${index+1}`);
          dot.addEventListener('click',()=>goTo(index));
          dots.append(dot);
        });
        updateDots();
      };
      const goTo=(index,smooth=true)=>{
        if(loopTimer){
          window.clearTimeout(loopTimer);
          currentIndex=(currentIndex%cards.length+cards.length)%cards.length;
          setPosition(cloneCount+currentIndex);
        }
        currentIndex=index;
        setPosition(cloneCount+index,smooth);
        updateDots();
        if(index<0||index>=cards.length){
          loopTimer=window.setTimeout(()=>{
            currentIndex=(index%cards.length+cards.length)%cards.length;
            setPosition(cloneCount+currentIndex);
            updateDots();
          },450);
        }
      };
      next.addEventListener('click',()=>goTo(currentIndex+1));
      prev.addEventListener('click',()=>goTo(currentIndex-1));
      track.addEventListener('scroll',()=>{
        const visibleIndex=Math.round(track.scrollLeft/stepSize())-cloneCount;
        if(visibleIndex>=0&&visibleIndex<cards.length)currentIndex=visibleIndex;
        updateDots();
      },{passive:true});
      rebuildTrack();
      renderDots();
      window.addEventListener('resize',()=>{window.clearTimeout(loopTimer);currentIndex=(currentIndex%cards.length+cards.length)%cards.length;rebuildTrack();renderDots();});
      window.setInterval(()=>{
        if(document.hidden||document.body.classList.contains('modal-open')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        goTo(currentIndex+1);
      },4200);
    }
  }
}

initialize();
