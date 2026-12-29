// Oyun içi telefon: arama bildirimi, oda içi mesajlaşma ve yükseltme mağazası.
(() => {
  const $ = id => document.getElementById(id);
  let tab='calls', selected=1, log=[], calls=[], open=false;
  const people=()=>window.SK&&SK.takim?SK.takim.uyeler.map(u=>({slot:u.slot,name:u.ad})):[];
  const emit=(kind,data)=>{if(SK.takim&&SK.takim.on)SK.takim.phoneSend(selected,kind,data);};
  const esc=s=>{const d=document.createElement('span');d.textContent=String(s||'');return d.innerHTML;};
  function ensure(){
    if($('phone-app'))return;
    const root=document.createElement('div');root.id='phone-app';root.hidden=true;
    root.innerHTML='<section id="phone-shell"><header id="phone-head"><b>SFK PHONE</b><button id="phone-close">Kapat</button></header><nav id="phone-tabs"><button data-tab="calls">Arama</button><button data-tab="chat">Mesaj</button><button data-tab="shop">Upgrade</button></nav><div id="phone-body"></div></section>';
    document.body.append(root);root.addEventListener('click',e=>{if(e.target===root)close();});$('phone-close').onclick=close;
    root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();});
  }
  function render(){
    ensure();const body=$('phone-body'),ps=people();
    if(tab==='calls'){
      body.innerHTML='<div class="phone-card"><b>Oyuncu seç</b><select id="phone-person">'+ps.map(p=>'<option value="'+p.slot+'">'+esc(p.name)+' · #'+(p.slot+1)+'</option>').join('')+'</select><small>Aramalar oyun içi bildirim olarak çalışır. Bu sürümde mikrofonlu sesli görüşme yok.</small><button id="phone-call">Ara</button></div><div class="phone-card"><b>Son aramalar</b>'+(calls.slice(-8).reverse().map(c=>'<div class="phone-row"><span>'+esc(c.label)+'</span><small>'+esc(c.status)+'</small></div>').join('')||'<small>Henüz arama yok.</small>')+'</div>';
      $('phone-person').value=String(selected);$('phone-person').onchange=e=>selected=Number(e.target.value);
      $('phone-call').onclick=()=>{selected=Number($('phone-person').value);const p=ps.find(x=>x.slot===selected);if(!p||selected===SK.takim.ben)return;calls.push({label:p.name,status:'Aranıyor'});emit('call',{action:'ring',callId:Date.now()});render();};
    }else if(tab==='chat'){
      body.innerHTML='<div class="phone-card"><b>Mesajlaşma</b><select id="phone-person">'+ps.map(p=>'<option value="'+p.slot+'">'+esc(p.name)+' · #'+(p.slot+1)+'</option>').join('')+'</select><div class="phone-chat">'+log.filter(m=>m.peer===selected).slice(-30).map(m=>'<div class="phone-bubble '+(m.mine?'mine':'')+'"><b>'+esc(m.from)+'</b><br>'+esc(m.text)+'</div>').join('')+'</div><div class="phone-send"><input id="phone-text" maxlength="240" placeholder="Mesaj yaz..."><button id="phone-send">Gönder</button></div></div>';
      $('phone-person').value=String(selected);$('phone-person').onchange=e=>{selected=Number(e.target.value);render();};$('phone-send').onclick=sendMessage;$('phone-text').onkeydown=e=>{if(e.key==='Enter')sendMessage();};
    }else{
      const ups=SK.phone?SK.phone.upgrades:[];
      body.innerHTML='<div class="phone-card"><b>Cüzdan</b><div class="money">'+(SK.phone?SK.phone.money:0)+'₺</div><small>Oyun içi paranla kalıcı yükseltme satın al.</small></div>'+ups.map(x=>'<div class="phone-card"><div class="phone-row"><b>'+esc(x.name)+'</b><b>'+(x.price===undefined?'Tamam':x.price+'₺')+'</b></div><small>'+esc(x.detail)+'</small><button data-buy="'+x.key+'" '+(x.price===undefined||SK.phone.money<x.price?'disabled':'')+'>'+(x.price===undefined?'Tamam':'Satın al')+'</button></div>').join('');
      body.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const r=SK.phone.buy(b.dataset.buy);alert(r.message);render();});
    }
    $('phone-app').hidden=false;open=true;
  }
  function sendMessage(){const input=$('phone-text'),text=(input.value||'').trim().slice(0,240);if(!text)return;const p=people().find(x=>x.slot===selected);if(!p)return;log.push({from:'Ben',text,peer:selected,mine:true});emit('msg',{text});render();}
  function close(){if($('phone-app'))$('phone-app').hidden=true;open=false;}
  function receive(e){
    const d=e.detail||{},data=d.data||{},p=people().find(x=>x.slot===d.from),name=p?p.name:'Oyuncu';
    if(d.kind==='msg'){log.push({from:name,text:String(data.text||'').slice(0,240),peer:d.from,mine:false});if(open&&tab==='chat')render();else if('Notification'in window&&Notification.permission==='granted')new Notification('Yeni mesaj: '+name,{body:String(data.text||'').slice(0,100)});}
    if(d.kind==='call'){
      if(data.action==='ring'){const accept=confirm(name+' seni arıyor. Kabul edilsin mi?');SK.takim.phoneSend(d.from,'call',{action:accept?'accept':'reject',callId:data.callId});calls.push({label:name,status:accept?'Gelen · kabul edildi':'Cevapsız'});}
      else if(data.action==='accept'){calls.push({label:name,status:'Arama kabul edildi'});alert(name+' aramayı kabul etti. Sesli görüşme bu sürümde desteklenmiyor; mesajlaşabilirsiniz.');}
      else if(data.action==='reject'){calls.push({label:name,status:'Aramayı reddetti'});alert(name+' aramayı reddetti.');}
    }
  }
  window.addEventListener('sfk-phone',receive);
  function start(){ensure();const b=$('bphone');if(b)b.onclick=()=>{if(!SK.phone||!SK.phone.inGame)return;tab='calls';render();};}
  const timer=setInterval(()=>{if(window.SK&&SK.phone&&SK.takim){start();clearInterval(timer);}},100);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)close();});
})();
