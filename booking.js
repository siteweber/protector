(() => {
  const dateKey = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  let dialog;
  function createBooking(){
    const style = document.createElement('style');
    style.textContent = `
      html:has(#pb-dialog[open]) {overflow:hidden}
      #pb-dialog {box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(490px,94vw);max-width:94vw;max-height:92dvh;background:#15171a;color:#fff;color-scheme:dark;font:inherit;border:1px solid #383b42;border-radius:20px;padding:0;overscroll-behavior:contain}
      #pb-dialog::backdrop {background:#040608cf;backdrop-filter:blur(7px)}
      #pb-dialog * {box-sizing:border-box}
      #pb-dialog form {display:grid;grid-template-columns:100%;padding:clamp(16px,5vw,32px);gap:15px;margin:0}
      #pb-dialog button,#pb-dialog input,#pb-dialog textarea {font:inherit;font-size:16px;border:1px solid #41434b;background:#0d0e11;color:#fff;border-radius:10px;padding:12px;width:100%;min-width:0}
      #pb-dialog button {cursor:pointer;font-weight:800}
      #pb-dialog .pb-close {position:absolute;right:13px;top:13px;padding:0;width:40px;height:40px;font-size:24px;line-height:1}
      #pb-dialog .pb-title {font-size:clamp(22px,6vw,32px);font-weight:850;line-height:1.2;letter-spacing:-.03em;padding-right:40px}
      #pb-dialog .pb-note {font-size:14px;line-height:1.5;color:#c4c6ce}
      #pb-dialog .pb-fields {display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
      #pb-dialog label {font-size:14px;font-weight:650;display:grid;gap:7px;min-width:0}
      #pb-dialog textarea {resize:vertical;line-height:1.45;font-weight:500}
      #pb-dialog button[type=submit] {background:#ff3620;border:0;padding:16px}
      #pb-dialog button:hover {filter:brightness(1.13)}
      #pb-dialog :focus-visible {outline:2px solid #ff7a66;outline-offset:2px}
      #pb-dialog .pb-status {font-size:14px;color:#dedfe6}
      #pb-dialog .pb-status:empty {display:none}
      @media(prefers-reduced-motion:no-preference) {#pb-dialog[open] {animation:pb-in .23s ease-out} @keyframes pb-in {from {transform:translateY(12px);opacity:0}}}
    `;
    document.head.append(style);
    dialog = document.createElement('dialog');
    dialog.id = 'pb-dialog';
    dialog.setAttribute('aria-labelledby','pb-heading');
    dialog.innerHTML = `
      <form>
        <button type="button" class="pb-close" aria-label="Закрыть">×</button>
        <div id="pb-heading" class="pb-title" role="heading" aria-level="2">Запись на сервис</div>
        <div class="pb-note">Демонстрация. Выберите удобное время и скопируйте запрос. Сайт не отправляет заявку и не бронирует время.</div>
        <div class="pb-fields">
          <label>Дата<input type="date" name="day" required autofocus></label>
          <label>Время<input type="time" name="hour" required></label>
        </div>
        <label>Ваш запрос<textarea name="message" rows="5" readonly></textarea></label>
        <button type="submit">Скопировать запрос</button>
        <div class="pb-status" role="status"></div>
      </form>`;
    document.body.append(dialog);
    const form = dialog.querySelector('form');
    const {day, hour, message} = form.elements;
    const status = dialog.querySelector('.pb-status');
    dialog.querySelector('.pb-close').onclick = () => dialog.close();
    dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
    function update(){
      status.textContent = '';
      day.min = dateKey(new Date());
      const selected = new Date(day.value+'T'+hour.value);
      hour.setCustomValidity(selected <= new Date() ? 'Укажите время в будущем.' : '');
      const when = day.value && hour.value ? day.value.split('-').reverse().join('.')+' в '+hour.value : '';
      message.value = ['Здравствуйте! Хочу записаться на шиномонтаж.',dialog.summary,when,'Подтвердите, пожалуйста, время и стоимость.'].filter(Boolean).join('\n');
    }
    form.oninput = update;
    form.onsubmit = async e => {
      e.preventDefault();
      update();
      if (!form.reportValidity()) return;
      try {
        await navigator.clipboard.writeText(message.value);
        status.textContent = 'Запрос скопирован. Его можно вставить в чат с мастерской.';
      } catch {
        message.focus();
        message.select();
        status.textContent = 'Скопируйте выделенный текст вручную.';
      }
    };
    dialog.prepare = summary => {
      dialog.summary = summary || '';
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate()+1);
      if (!day.value || !(new Date(day.value+'T'+hour.value) > new Date())){
        day.value = dateKey(tomorrow);
        hour.value = '10:00';
      }
      update();
    };
  }
  window.openBooking = summary => {
    if (!dialog) createBooking();
    dialog.prepare(summary);
    dialog.showModal();
  };
})();
