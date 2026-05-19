/* ==========================================================================
   Portfolio — Lucas Guidel
   Logique de la landing : transition Press Start → menu
   ========================================================================== */

(function () {
    const intro = document.getElementById('intro');
    const menu = document.getElementById('menu');
    const introButton = document.getElementById('intro-button');
    const soundToggle = document.getElementById('sound-toggle');
    const introVideo = intro ? intro.querySelector('.intro__video') : null;
    const video = menu ? menu.querySelector('.menu__video') : null;

    if (!intro || !menu) return;

    let started = false;

    function startMenu() {
        if (started) return;
        started = true;

        intro.classList.add('is-hidden');

        if (introVideo) {
            try { introVideo.pause(); } catch (_) { /* ignore */ }
        }

        if (video) {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => { /* lecture refusée : fallback CSS visible */ });
            }
        }

        document.removeEventListener('keydown', onKeydown);
        document.removeEventListener('click', onClick);
    }

    function onKeydown(event) {
        if (event.key === 'Tab') return;
        startMenu();
    }

    function onClick() {
        startMenu();
    }

    document.addEventListener('keydown', onKeydown);
    document.addEventListener('click', onClick);

    if (introButton) {
        introButton.addEventListener('click', function (event) {
            event.stopPropagation();
            startMenu();
        });
    }

    /* ---------- Toggle son de la vidéo ---------- */
    function updateSoundButton() {
        if (!video || !soundToggle) return;
        const isOn = !video.muted;
        soundToggle.classList.toggle('is-on', isOn);
        soundToggle.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        soundToggle.setAttribute(
            'aria-label',
            isOn ? 'Désactiver le son' : 'Activer le son'
        );
    }

    if (soundToggle && video) {
        soundToggle.addEventListener('click', function (event) {
            event.stopPropagation();
            video.muted = !video.muted;
            updateSoundButton();
        });
        updateSoundButton();
    }
})();
