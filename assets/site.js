// Evo Solar shared JS
(function(){
  var nav = document.getElementById('nav');
  var sticky = document.querySelector('.sticky');
  var hero = document.querySelector('.hero, .phero, .pdhero');
  if(nav || sticky){
    var setState = function(){
      var y = window.scrollY;
      if(nav) nav.classList.toggle('scrolled', y > 50);
      if(sticky){
        var threshold = hero ? hero.offsetTop + hero.offsetHeight - 120 : window.innerHeight * 0.7;
        sticky.classList.toggle('show', y > threshold);
      }
    };
    setState();
    window.addEventListener('scroll', setState, { passive:true });
    window.addEventListener('resize', setState, { passive:true });
  }
  var tog = document.querySelector('.mob-tog');
  var drawer = document.querySelector('.mdrawer');
  if(tog && drawer){
    var closeDrawer = function(){
      tog.classList.remove('open');
      drawer.classList.remove('open');
      document.body.style.overflow = '';
    };
    var openDrawer = function(){
      tog.classList.add('open');
      drawer.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    tog.addEventListener('click', function(){
      if(drawer.classList.contains('open')) closeDrawer(); else openDrawer();
    });
    var closeBtn = drawer.querySelector('.mdrawer-close');
    if(closeBtn) closeBtn.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function(ev){
      if(ev.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
    });
    drawer.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        tog.classList.remove('open');
        drawer.classList.remove('open');
        document.body.style.overflow='';
      });
    });
    drawer.querySelectorAll('.mdd-tog').forEach(function(btn){
      btn.addEventListener('click', function(){
        var group = btn.closest('.mdd');
        var wasOpen = group.classList.contains('open');
        drawer.querySelectorAll('.mdd').forEach(function(g){ g.classList.remove('open'); });
        if(!wasOpen) group.classList.add('open');
      });
    });
  }
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add('vis'); io.unobserve(x.target); }});
    }, { threshold:0.1, rootMargin:'0px 0px -30px 0px' });
    document.querySelectorAll('.fade').forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll('.fade').forEach(function(el){ el.classList.add('vis'); });
  }
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(ev){
      var hash = a.getAttribute('href');
      if(hash.length<=1) return;
      var t = document.querySelector(hash);
      if(t){ ev.preventDefault(); t.scrollIntoView({ behavior:'smooth', block:'start' }); }
    });
  });
  document.querySelectorAll('.qform').forEach(function(qform){
    var cs=1, fd={};
    var slides = qform.querySelectorAll('.fslide');
    var steps = qform.querySelectorAll('.fstep');
    if(!slides.length) return;
    var maxStep = slides.length - 1;
    var upd = function(){
      slides.forEach(function(s){ s.classList.remove('active'); });
      var slide = qform.querySelector('.fslide[data-s="'+cs+'"]');
      if(slide) slide.classList.add('active');
      steps.forEach(function(s,i){
        s.classList.remove('active','done');
        if(i+1===cs) s.classList.add('active');
        if(i+1<cs) s.classList.add('done');
      });
    };
    qform.querySelectorAll('.ob').forEach(function(b){
      b.addEventListener('click', function(){
        var grp = b.closest('.og');
        grp.querySelectorAll('.ob').forEach(function(x){ x.classList.remove('sel'); });
        b.classList.add('sel');
        var slide = b.closest('.fslide');
        var key = slide.dataset.field || ('Question ' + slide.dataset.s);
        fd[key] = b.dataset.v;
        var ctxFrom = qform.dataset.contextFrom;
        if(ctxFrom && key === ctxFrom){
          qform.dataset.context = b.dataset.v;
        }
        setTimeout(function(){
          if(cs < maxStep){ cs++; upd(); }
        }, 350);
      });
    });
    var showSuccess = function(){
      window.location.href = '/thank-you.html';
    };
    var showError = function(msg){
      var errSlot = qform.querySelector('.qform-error');
      if(!errSlot){
        errSlot = document.createElement('div');
        errSlot.className = 'qform-error';
        errSlot.style.cssText = 'margin-top:12px;padding:12px 14px;background:#fef2f2;border:1px solid #fecaca;border-left:3px solid #dc2626;color:#991b1b;font-size:.85rem;border-radius:8px;line-height:1.5';
        var contactSlide = qform.querySelector('.fslide[data-s="'+maxStep+'"]');
        if(contactSlide) contactSlide.appendChild(errSlot);
      }
      errSlot.innerHTML = msg;
    };
    var submitBtn = function(){ return qform.querySelector('.fn[data-action="submit"]'); };
    var sendQuote = function(cb){
      var inputs = qform.querySelectorAll('.fslide[data-s="'+cs+'"] .finp');
      var required = qform.querySelectorAll('.fslide[data-s="'+cs+'"] .finp:not([data-optional])');
      var missing = [];
      required.forEach(function(i){ if(!i.value.trim()) missing.push(i.placeholder || i.name); });
      if(missing.length){ alert('Please fill: ' + missing.join(', ')); cb(false); return; }
      inputs.forEach(function(i){
        if(i.value.trim()) fd[i.placeholder || i.name || i.id] = i.value.trim();
      });

      var ctx = qform.dataset.context || 'Quote Request';
      var to = qform.dataset.to || 'cam@evosolar.com.au';

      var userEmail = '';
      Object.keys(fd).forEach(function(k){ if(/email/i.test(k) && !userEmail) userEmail = fd[k]; });

      var hp = qform.querySelector('input[name="_honey"]');
      if(hp && hp.value){ cb(true); return; }

      var userName = '';
      Object.keys(fd).forEach(function(k){ if(/name/i.test(k) && !userName) userName = fd[k]; });
      var firstName = (userName.split(' ')[0] || 'there');

      var subject = 'Website enquiry'
        + (userName ? ' — ' + userName : '')
        + ' — ' + ctx;

      var customerRx = /name|phone|mobile|email|suburb|postcode|address/i;
      var customerOrder = ['name','phone','mobile','email','suburb','postcode','address'];
      var customer = {}, other = {};
      Object.keys(fd).forEach(function(k){
        if(customerRx.test(k)) customer[k] = fd[k]; else other[k] = fd[k];
      });
      var customerSorted = {};
      customerOrder.forEach(function(want){
        Object.keys(customer).forEach(function(k){
          if(new RegExp(want,'i').test(k) && !(k in customerSorted)) customerSorted[k] = customer[k];
        });
      });
      Object.keys(customer).forEach(function(k){
        if(!(k in customerSorted)) customerSorted[k] = customer[k];
      });

      var payload = {
        access_key: '89116a2f-3bf5-4616-9ca8-7d5d905895a7',
        cc: 'tflood@rankify.com.au',
        subject: subject,
        replyto: userEmail || '',
        email: userEmail || ''
      };
      Object.keys(customerSorted).forEach(function(k){ payload[k] = customerSorted[k]; });
      payload['Service'] = ctx;
      payload['Source Page'] = window.location.href;
      Object.keys(other).forEach(function(k){ payload[k] = other[k]; });

      // A copy into this business's Enquiries in their Rankify dashboard, as well
      // as the email: every answer, what it was about, and the page it came from.
      // Never in the way: the email decides what the visitor sees.
      try {
        var rkName = '', rkEmail = '', rkPhone = '', rkDetails = [];
        Object.keys(payload).forEach(function(k){
          var v = String(payload[k] || '').trim();
          if(!v || /^(access_key|cc|subject|replyto|email|Service|Source Page)$/.test(k)) return;
          if(/name/i.test(k) && !rkName){ rkName = v; return; }
          if(/email/i.test(k) && !rkEmail){ rkEmail = v; return; }
          if(/phone|mobile/i.test(k) && !rkPhone){ rkPhone = v; return; }
          if(rkDetails.length < 150) rkDetails.push({ label: k.slice(0, 200), value: v.slice(0, 4000) });
        });
        fetch('https://app.rankify.com.au/api/public/sites/bb01ad88-7563-454e-aa94-c16b0ed67481/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: (rkName || rkEmail || rkPhone || 'Website visitor').slice(0, 120),
            email: (rkEmail || userEmail || '').slice(0, 200) || null,
            phone: rkPhone.slice(0, 60) || null,
            item: String(ctx).slice(0, 140),
            page: window.location.href.slice(0, 500),
            details: rkDetails
          })
        }).catch(function(){});
      } catch(e){}

      var btn = submitBtn();
      var origText = btn ? btn.textContent : '';
      if(btn){ btn.disabled = true; btn.textContent = 'Sending…'; btn.style.opacity = '.7'; }

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok:r.ok, j:j }; }); })
      .then(function(res){
        if(btn){ btn.disabled = false; btn.textContent = origText; btn.style.opacity = ''; }
        if(res.ok && res.j && (res.j.success === true || res.j.success === 'true' || /success/i.test(res.j.message||''))){
          cb(true);
        } else {
          showError('Sorry, we couldn\'t send that automatically. Please call <a href="tel:0411375484" style="color:#dc2626;font-weight:700">0411 375 484</a> or email <a href="mailto:'+to+'" style="color:#dc2626;font-weight:700">'+to+'</a>.');
          cb(false);
        }
      })
      .catch(function(){
        if(btn){ btn.disabled = false; btn.textContent = origText; btn.style.opacity = ''; }
        showError('Network issue. Please call <a href="tel:0411375484" style="color:#dc2626;font-weight:700">0411 375 484</a> or email <a href="mailto:'+to+'" style="color:#dc2626;font-weight:700">'+to+'</a>.');
        cb(false);
      });
    };
    qform.querySelectorAll('.fn').forEach(function(btn){
      btn.addEventListener('click', function(){
        if(btn.dataset.action === 'submit'){
          sendQuote(function(success){ if(success) showSuccess(); });
          return;
        }
        if(cs >= maxStep) return;
        var sel = qform.querySelector('.fslide[data-s="'+cs+'"] .ob.sel');
        if(cs < maxStep && !sel) return;
        cs++; upd();
      });
    });
    qform.querySelectorAll('.fb').forEach(function(b){
      b.addEventListener('click', function(){ if(cs<=1) return; cs--; upd(); });
    });
  });
})();
