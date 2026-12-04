'use strict';

let installPrompt;
window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
});
document.addEventListener('DOMContentLoaded', () => {
    const toolsMenu = document.querySelector('.forum-tools');
    if (toolsMenu) {
        document.addEventListener('click', (event) => {
            if (toolsMenu.open && !toolsMenu.contains(event.target)) toolsMenu.open = false;
        });
        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || !toolsMenu.open || event.defaultPrevented) return;
            toolsMenu.open = false;
            if (toolsMenu.contains(document.activeElement)) toolsMenu.querySelector('summary').focus();
        });
        window.addEventListener('action:ajaxify.start', () => { toolsMenu.open = false; });
    }
    window.app?.require('hooks').then((hooks) => {
        if (!hooks) return;
        $(window).on('action:composer.loaded', (_, { postContainer, composerData }) => {
            if (composerData.tid || composerData.pid || postContainer.find('.forum-choice').length) return;
            const label = $('<label class="forum-choice"><input type="checkbox" checked> HaKING AI bu konuyu araştırıp kaynaklı bir yanıt yazabilir.</label>');
            postContainer.find('textarea.write').first().before(label);
            if (window.ajaxify?.data?.forumDownloads) {
                label.after($('<label class="forum-download-input">Kilitli indirme bağlantısı (isteğe bağlı)<input class="form-control" type="url" name="forumDownload" placeholder="https://…"></label>'));
            }
        });
        hooks.on('filter:composer.submit', (payload) => {
            if (payload.action === 'topics.post') {
                payload.composerData.forumDownload = payload.composerEl.find('[name=forumDownload]').val() || '';
                payload.composerData.allowAI = payload.composerEl.find('.forum-choice input').is(':checked');
            }
            return payload;
        });
    });
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    const theme = document.getElementById('forum-theme');
    const applyTheme = () => {
        const preference = theme.value;
        document.documentElement.dataset.bsTheme = preference === 'system' ? (scheme.matches ? 'dark' : 'light') : preference;
    };
    if (theme) {
        theme.value = localStorage.getItem('haking-theme') || 'system';
        applyTheme();
        scheme.addEventListener('change', applyTheme);
        theme.addEventListener('change', () => {
            localStorage.setItem('haking-theme', theme.value);
            applyTheme();
        });
    }

    const install = document.querySelector('[data-forum-install]');
    if (install) {
        const help = document.getElementById('forum-install-help');
        install.addEventListener('click', async () => {
            if (installPrompt) {
                const prompt = installPrompt;
                installPrompt = undefined;
                await prompt.prompt();
                return;
            }
            help.hidden = !help.hidden;
            install.setAttribute('aria-expanded', String(!help.hidden));
        });
    }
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
