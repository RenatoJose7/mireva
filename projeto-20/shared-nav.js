const sharedMenu = document.querySelector('.shared-menu');
const sharedNav = document.getElementById('shared-nav');
sharedMenu?.addEventListener('click', () => { const open = sharedNav.classList.toggle('is-open'); sharedMenu.setAttribute('aria-expanded', String(open)); sharedMenu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); });
