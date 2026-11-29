'use strict';
document.addEventListener('DOMContentLoaded', () => {
    require(['hooks'], (hooks) => {
        $(window).on('action:composer.loaded', (_, { postContainer, composerData }) => {
            if (composerData.tid || composerData.pid || postContainer.find('.forum-choice').length) return;
            const label = $('<label class="forum-choice"><input type="checkbox" checked> Gemini bu konuyu Google Arama ile araştırıp yanıtlayabilir.</label>');
            postContainer.find('textarea.write').first().before(label);
        });
        hooks.on('filter:composer.submit', (payload) => {
            if (payload.action === 'topics.post') {
                payload.composerData.allowAI = payload.composerEl.find('.forum-choice input').is(':checked');
            }
            return payload;
        });
    });
    if (!localStorage.getItem('forum-cookie-notice')) {
        const panel = document.createElement('aside');
        panel.className = 'forum-cookie';
        panel.setAttribute('aria-label', 'Çerez tercihleri');
        panel.innerHTML = '<p>Oturum açmak ve hesabını korumak için gerekli çerezleri kullanıyoruz.</p><button class="btn btn-primary">Tamam</button>';
        panel.querySelector('button').onclick = () => {
            localStorage.setItem('forum-cookie-notice', '1');
            panel.remove();
        };
        document.body.append(panel);
    }
});
