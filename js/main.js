/* 지중해 크루즈 허니문+웨딩촬영 — 랜딩페이지
 * 모바일 하단 고정 CTA 노출 제어
 * - 히어로의 상담 버튼이 보이는 동안에는 숨김 (버튼 중복 방지)
 * - 마지막 상담 CTA 영역과 푸터 유의사항이 보이는 동안에는 숨김 (본문·유의사항 가림 방지)
 */
(function () {
  'use strict';

  var bar = document.getElementById('stickyCta');
  if (!bar) return;

  var targets = {
    hero: document.getElementById('heroCta'),
    consult: document.getElementById('consult'),
    footer: document.querySelector('.site-footer')
  };

  // IntersectionObserver 미지원 환경: 항상 노출 (푸터 하단 여백으로 가림 방지)
  if (!('IntersectionObserver' in window)) {
    bar.classList.add('is-visible');
    return;
  }

  var visible = { hero: true, consult: false, footer: false };

  function update() {
    var show = !visible.hero && !visible.consult && !visible.footer;
    bar.classList.toggle('is-visible', show);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var key = entry.target.getAttribute('data-sticky-key');
      if (key) visible[key] = entry.isIntersecting;
    });
    update();
  }, { threshold: 0 });

  Object.keys(targets).forEach(function (key) {
    var el = targets[key];
    if (!el) {
      visible[key] = false;
      return;
    }
    el.setAttribute('data-sticky-key', key);
    observer.observe(el);
  });

  update();
})();

/* 상담 신청 폼: FormSubmit.co AJAX로 담당자 이메일(john@daclub.kr)에 접수 */
(function () {
  'use strict';

  var form = document.getElementById('consultForm');
  if (!form) return;

  var status = document.getElementById('consultStatus');
  var submitBtn = form.querySelector('button[type="submit"]');
  var submitLabel = submitBtn ? submitBtn.textContent : '상담 신청하기';
  var endpoint = 'https://formsubmit.co/ajax/john@daclub.kr';

  function setStatus(message, state) {
    if (!status) return;
    status.textContent = message;
    status.classList.remove('is-success', 'is-error');
    if (state) status.classList.add(state);
  }

  function setSending(sending) {
    if (!submitBtn) return;
    submitBtn.disabled = sending;
    submitBtn.textContent = sending ? '신청 중...' : submitLabel;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var name = form.elements.namedItem('name').value.trim();
    var phone = form.elements.namedItem('phone').value.trim();
    var period = form.elements.namedItem('period').value.trim() || '미정';
    var mood = form.elements.namedItem('mood').value || '아직 정하지 않음';
    var contact = form.elements.namedItem('contact').value || '전화';

    var payload = {
      '이름': name,
      '연락처': phone,
      '희망 안내 방식': contact,
      '희망 여행 시기': period,
      '원하는 촬영 분위기': mood,
      _subject: '[지중해 크루즈 허니문+웨딩촬영 상담] ' + name,
      _template: 'table',
      _captcha: 'false',
      _cc: 'hsj919@daclub.kr'
    };

    setSending(true);
    setStatus('상담 신청을 접수하고 있습니다...', '');

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data || String(data.success) !== 'true') {
          throw new Error((data && data.message) || '접수 실패');
        }
        form.reset();
        setStatus('상담 신청이 접수되었습니다. 확인 후 입력하신 연락처로 연락드리겠습니다.', 'is-success');
      })
      .catch(function () {
        var subject = '[지중해 크루즈 허니문+웨딩촬영 상담] ' + name;
        var body = [
          '이름: ' + name,
          '연락처: ' + phone,
          '희망 안내 방식: ' + contact,
          '희망 여행 시기: ' + period,
          '원하는 촬영 분위기: ' + mood
        ].join('\n');
        setStatus('온라인 접수에 실패했습니다. 이메일 앱으로 전환합니다. 전송이 되지 않으면 john@daclub.kr, hsj919@daclub.kr 또는 02-6958-6330으로 연락해 주세요.', 'is-error');
        window.location.href = 'mailto:john@daclub.kr?subject=' +
          encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      })
      .then(function () {
        setSending(false);
      });
  });
})();
