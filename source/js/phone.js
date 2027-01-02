// Oyun içi akıllı telefon: kişiler, arama geçmişi, sohbetler, bildirimler ve yükseltme mağazası.
(() => {
  const $ = id => document.getElementById(id);
  let tab='home', selected=1, log=[], calls=[], open=false, unread={}, notice=0;
  const people=()=>window.SK&&SK.takim?SK.takim.uyeler.map(u=>({slot:u.slot,name:u.ad,role:u.r||'ogrenci'})):[];
  const emit=(kind,data)=>{if(SK.takim&&SK.takim.on)SK.takim.phoneSend(selected,kind,data);};
  const esc=s=>{const d=document.createElement('span');d.textContent=String(s==null?'':s);return d.innerHTML;};
  const stamp=()=>new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
  const count=()=>Object.values(unread).reduce((a,b)=>a+b,0);
  const roleName=r=>({kantinci:'Kantinci',ogrenci:'Öğrenci',ogretmen:'Öğretmen',mudur:'Müdür'}[r]||'Oyuncu');
  function ensure(){
    if($('phone-app'))return;
    const root=document.createElement('div');root.id='phone-app';root.hidden=true;
    root.innerHTML='<section id="phone-shell" aria-label="Oyun içi telefon"><div id="phone-notch"></div><header id="phone-head"><div><small id="phone-clock"></small><b>SFK <span>PHONE</span></b></div><div class="phone-head-actions"><span id="phone-signal">●●●</span><button id="phone-close" aria-label="Telefonu kapat">×</button></div></header><div id="phone-status"><span>● Wi-Fi</span><span>Oyun içi bağlantı</span><span>100%</span></div><div id="phone-body"></div><nav id="phone-tabs"><button data-tab="home">Ana Sayfa</button><button data-tab="contacts">Kişiler</button><button data-tab="chat">Mesajlar <i id="phone-unread"></i></button><button data-tab="calls">Arama</button><button data-tab="shop">Mağaza</button></nav></section>';
    document.body.append(root);root.addEventListener('click',e=>{if(e.target===root)close();});$('phone-close').onclick=close;
    root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});
  }
  function header(){
    const c=$('phone-clock');if(c)c.textContent=stamp();
    const u=$('phone-unread');if(u){u.textContent=count()?String(count()):'';u.hidden=!count();}
    document.querySelectorAll('#phone-tabs [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  }
  function personSelect(id='phone-person'){
    const ps=people().filter(p=>p.slot!==SK.takim.ben);
    return '<select id="'+id+'" aria-label="Oyuncu seç">'+ps.map(p=>'<option value="'+p.slot+'">'+esc(p.name)+' · '+roleName(p.role)+'</option>').join('')+'</select>';
  }
  function render(){
    ensure();const body=$('phone-body'),ps=people().filter(p=>p.slot!==SK.takim.ben),mine=SK.takim.ben;
    header();
    if(tab==='home'){
      const recent=log.slice(-1)[0],p=recent&&ps.find(x=>x.slot===recent.peer);
      body.innerHTML='<section class="phone-welcome"><div class="phone-date">'+new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'})+'</div><h2>Merhaba!</h2><p>Okul içi iletişim merkezine hoş geldin.</p><div class="phone-home-grid"><button data-go="chat"><strong>✉</strong><span>Mesajlar</span><small>'+count()+' okunmamış</small></button><button data-go="calls"><strong>☎</strong><span>Arama</span><small>'+calls.length+' kayıt</small></button><button data-go="contacts"><strong>◎</strong><span>Kişiler</span><small>'+ps.length+' oyuncu</small></button><button data-go="shop"><strong>↗</strong><span>Yükseltmeler</span><small>Mağazayı aç</small></button></div></section><section class="phone-card"><div class="phone-section-title">Hızlı erişim</div>'+(ps.length?ps.slice(0,4).map(x=>'<button class="phone-contact" data-chat="'+x.slot+'"><span class="phone-avatar">'+esc(x.name.slice(0,1).toUpperCase())+'</span><span><b>'+esc(x.name)+'</b><small>'+roleName(x.role)+'</small></span><i>Mesaj yaz →</i></button>').join(''):'<p class="phone-empty">Odanda başka oyuncu görünmüyor.</p>')+'</section><section class="phone-card"><div class="phone-section-title">Son hareket</div><p class="phone-empty">'+(recent?'Son mesaj: '+esc(recent.text.slice(0,80)):'Henüz yeni bir hareket yok.')+'</p></section>';
      body.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{tab=b.dataset.go;render();});
      body.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.chat);unread[selected]=0;tab='chat';render();});
    }else if(tab==='contacts'){
      body.innerHTML='<div class="phone-page-title"><h2>Kişiler</h2><p>Bu odadaki oyuncular</p></div>'+(ps.length?ps.map(p=>'<section class="phone-card phone-contact-card"><div class="phone-contact"><span class="phone-avatar">'+esc(p.name.slice(0,1).toUpperCase())+'</span><span><b>'+esc(p.name)+'</b><small>'+roleName(p.role)+' · Oyuncu #'+(p.slot+1)+'</small></span><i class="phone-online">ÇEVRİM İÇİ</i></div><div class="phone-actions"><button data-chat="'+p.slot+'">Mesaj</button><button class="quiet" data-call="'+p.slot+'">Ara</button></div></section>').join(''):'<section class="phone-card phone-empty">Henüz odada başka oyuncu yok. Bir arkadaşın katılınca burada görünür.</section>');
      body.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.chat);unread[selected]=0;tab='chat';render();});
      body.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>call(Number(b.dataset.call)));
    }else if(tab==='chat'){
      if(!ps.some(p=>p.slot===selected)&&ps.length)selected=ps[0].slot;
      const thread=log.filter(m=>m.peer===selected),p=ps.find(x=>x.slot===selected);
      unread[selected]=0;header();
      body.innerHTML='<div class="phone-page-title"><h2>Mesajlar</h2><p>Oda oyuncularıyla özel sohbet</p></div>'+personSelect()+'<div class="phone-chat" id="phone-chat">'+(thread.length?thread.slice(-60).map(m=>'<div class="phone-message '+(m.mine?'mine':'')+'"><small>'+esc(m.from)+' · '+esc(m.time||'')+'</small><div>'+esc(m.text)+'</div></div>').join(''):'<div class="phone-empty">Bu sohbet henüz boş. İlk mesajı sen gönder.</div>')+'</div><div class="phone-send"><input id="phone-text" maxlength="240" placeholder="Mesaj yaz..." autocomplete="off"><button id="phone-send">Gönder</button></div><small class="phone-hint">Mesajlar yalnızca seçtiğin oyuncuya gider.</small>';
      if($('phone-person')){$('phone-person').value=String(selected);$('phone-person').onchange=e=>{selected=Number(e.target.value);render();};}
      $('phone-send').onclick=sendMessage;$('phone-text').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage();}};
      const chat=$('phone-chat');chat.scrollTop=chat.scrollHeight;
    }else if(tab==='calls'){
      body.innerHTML='<div class="phone-page-title"><h2>Aramalar</h2><p>Oyuncularla arama isteği gönder</p></div><section class="phone-card"><label>Aranacak oyuncu</label>'+personSelect()+'<button id="phone-call" '+(!ps.length?'disabled':'')+'>☎ Arama isteği gönder</button><small>Bu özellik arama isteği ve kabul bildirimi gönderir. Mikrofonlu sesli görüşme desteklenmiyor.</small></section><section class="phone-card"><div class="phone-section-title">Arama geçmişi</div>'+(calls.length?calls.slice(-15).reverse().map(c=>'<div class="phone-history"><span class="phone-call-icon">☎</span><span><b>'+esc(c.label)+'</b><small>'+esc(c.status)+' · '+esc(c.time||'')+'</small></span></div>').join(''):'<p class="phone-empty">Henüz arama geçmişin yok.</p>')+'</section>';
      if($('phone-person')){$('phone-person').value=String(selected);$('phone-person').onchange=e=>selected=Number(e.target.value);}
      $('phone-call').onclick=()=>call(Number($('phone-person').value));
    }else{
      const ups=SK.phone?SK.phone.upgrades:[];
      body.innerHTML='<div class="phone-page-title"><h2>Yükseltme mağazası</h2><p>Oyun içi paranı kullanarak ekipmanını geliştir.</p></div><section class="phone-wallet"><small>MEVCUT BAKİYE</small><strong>'+(SK.phone?SK.phone.money:0)+'₺</strong><span>Oyun cüzdanı</span></section>'+ups.map(x=>'<section class="phone-card phone-upgrade"><div class="phone-row"><b>'+esc(x.name)+'</b><strong>'+(x.price===undefined?'TAMAMLANDI':x.price+'₺')+'</strong></div><p>'+esc(x.detail)+'</p><button data-buy="'+x.key+'" '+(x.price===undefined||SK.phone.money<x.price?'disabled':'')+'>'+(x.price===undefined?'Tamamlandı':SK.phone.money<x.price?'Yetersiz bakiye':'Satın al')+'</button></section>').join('');
      body.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const r=SK.phone.buy(b.dataset.buy);toast(r.message);render();});
    }
    $('phone-app').hidden=false;open=true;
  }
  function addCall(name,status){calls.push({label:name,status,time:stamp()});if(calls.length>40)calls.shift();}
  function call(slot){selected=slot;const p=people().find(x=>x.slot===slot);if(!p||slot===SK.takim.ben)return;addCall(p.name,'Arama isteği gönderildi');emit('call',{action:'ring',callId:Date.now()});toast(p.name+' için arama isteği gönderildi.');if(tab==='calls')render();}
  function sendMessage(){const input=$('phone-text'),text=(input.value||'').trim().slice(0,240);if(!text)return;const p=people().find(x=>x.slot===selected);if(!p)return;log.push({from:'Ben',text,peer:selected,mine:true,time:stamp()});emit('msg',{text});render();}
  let toastTimer=0;
  function toast(text){let n=$('phone-toast');if(!n){n=document.createElement('div');n.id='phone-toast';$('phone-shell').append(n);}n.textContent=text;n.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.classList.remove('show'),2300);}
  function close(){if($('phone-app'))$('phone-app').hidden=true;const acikti=open;open=false;if(SK.phone3d)SK.phone3d.set(false);if(acikti&&SK.phone)SK.phone.kapandi();}
  function show(){if(!SK.phone||!SK.phone.inGame)return;tab='home';render();SK.phone.acildi();if(SK.phone3d)SK.phone3d.set(true);}
  SK.phoneApp={show,close,get open(){return open;}};
  function receive(e){
    const d=e.detail||{},data=d.data||{},p=people().find(x=>x.slot===d.from),name=p?p.name:'Oyuncu';
    if(d.kind==='msg'){
      const text=String(data.text||'').slice(0,240);log.push({from:name,text,peer:d.from,mine:false,time:stamp()});if(!open||tab!=='chat'||selected!==d.from)unread[d.from]=(unread[d.from]||0)+1;
      if(open&&tab==='chat'&&selected===d.from)render();else if('Notification'in window&&Notification.permission==='granted')new Notification('Yeni mesaj: '+name,{body:text.slice(0,100)});else if(open)toast(name+' yeni mesaj gönderdi.');
    }
    if(d.kind==='call'){
      if(data.action==='ring'){const accept=confirm(name+' seni arıyor. Arama isteğini kabul ediyor musun?');SK.takim.phoneSend(d.from,'call',{action:accept?'accept':'reject',callId:data.callId});addCall(name,accept?'Gelen · kabul edildi':'Gelen · reddedildi');if(open&&tab==='calls')render();}
      else if(data.action==='accept'){addCall(name,'Arama isteği kabul edildi');if(open)toast(name+' arama isteğini kabul etti.');else notice++;}
      else if(data.action==='reject'){addCall(name,'Arama isteği reddedildi');if(open)toast(name+' aramayı reddetti.');}
    }
  }
  window.addEventListener('sfk-phone',receive);
  function start(){ensure();const b=$('bphone');if(b)b.onclick=show;}
  const timer=setInterval(()=>{if(window.SK&&SK.phone&&SK.takim){start();clearInterval(timer);}},100);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&/^(INPUT|SELECT)$/.test(e.target.tagName))close();});
})();