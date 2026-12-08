document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  const topbar = document.getElementById('topo');
  const atualizarTopbar = () => {
    if (!topbar) return;
    topbar.classList.toggle('rolado', window.scrollY > 10);
  };
  atualizarTopbar();
  window.addEventListener('scroll', atualizarTopbar, { passive: true });

  fetch('/api/config')
    .then((res) => (res.ok ? res.json() : null))
    .then((cfg) => {
      if (!cfg || !cfg.proporcaoCores) return;
      const root = document.documentElement;
      if (cfg.proporcaoCores.cor1_50pct) root.style.setProperty('--cor-50-fundo', cfg.proporcaoCores.cor1_50pct);
      if (cfg.proporcaoCores.cor2_30pct) root.style.setProperty('--cor-30-principal', cfg.proporcaoCores.cor2_30pct);
      if (cfg.proporcaoCores.cor3_25pct) root.style.setProperty('--cor-25-superficie', cfg.proporcaoCores.cor3_25pct);
      if (cfg.proporcaoCores.cor4_15pct) root.style.setProperty('--cor-15-destaque', cfg.proporcaoCores.cor4_15pct);
    })
    .catch(() => {});

  const botaoMenu = document.getElementById('botao-menu');
  const navDash = document.getElementById('nav-dash');
  if (botaoMenu && navDash) {
    const fecharNav = () => {
      navDash.classList.remove('aberta');
      botaoMenu.setAttribute('aria-expanded', 'false');
    };

    botaoMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      const aberta = navDash.classList.toggle('aberta');
      botaoMenu.setAttribute('aria-expanded', String(aberta));
    });

    navDash.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', fecharNav);
    });

    document.addEventListener('click', (e) => {
      if (navDash.classList.contains('aberta') && !navDash.contains(e.target) && !botaoMenu.contains(e.target)) {
        fecharNav();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navDash.classList.contains('aberta')) {
        fecharNav();
        botaoMenu.focus();
      }
    });
  }

  const campoTelefone = document.getElementById('telefone');
  if (campoTelefone) {
    campoTelefone.addEventListener('input', (evento) => {
      const nums = evento.target.value.replace(/\D/g, '').slice(0, 11);
      if (nums.length > 6) {
        evento.target.value = `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7)}`;
      } else if (nums.length > 2) {
        evento.target.value = `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
      } else if (nums.length > 0) {
        evento.target.value = `(${nums}`;
      }
    });
  }

  const atalhoWa = document.getElementById('botao-atalho-wa');
  if (atalhoWa) {
    atalhoWa.addEventListener('click', () => {
      window.open('https://wa.me/5512982792924?text=Ol%C3%A1%2C%20gostaria%20de%20falar%20com%20o%20Nutri%C3%A7%C3%A3o%20Verde%20Emp%C3%B3rio.', '_blank', 'noopener,noreferrer');
    });
  }

  const form = document.getElementById('form-contato');
  const aviso = document.getElementById('aviso-form');
  const botaoEnviar = document.getElementById('botao-enviar');

  function exibirAviso(texto, tipo) {
    if (!aviso) return;
    aviso.hidden = false;
    aviso.textContent = texto;
    aviso.className = `aviso-dash ${tipo}`;
  }

  if (form) {
    form.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      if (aviso) {
        aviso.hidden = true;
        aviso.textContent = '';
      }

      const nome = document.getElementById('nome')?.value.trim() || '';
      const telefone = document.getElementById('telefone')?.value.trim() || '';
      const motivo = document.getElementById('motivo')?.value || '';
      const mensagem = document.getElementById('mensagem')?.value.trim() || '';

      if (nome.length < 2) {
        exibirAviso('Informe seu nome para continuar.', 'erro');
        return;
      }

      if (telefone.replace(/\D/g, '').length < 10) {
        exibirAviso('Informe um número de WhatsApp válido com DDD.', 'erro');
        return;
      }

      if (!motivo) {
        exibirAviso('Selecione o assunto do contato.', 'erro');
        return;
      }

      if (botaoEnviar) botaoEnviar.disabled = true;

      try {
        const resposta = await fetch('/api/contato', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nome, telefone, motivo, mensagem })
        });
        const dados = await resposta.json();

        if (!resposta.ok || !dados.ok) {
          exibirAviso(dados.erro || 'Não foi possível enviar.', 'erro');
          return;
        }

        exibirAviso(dados.mensagem, 'sucesso');
        form.reset();
        if (dados.whatsappUrl) {
          window.open(dados.whatsappUrl, '_blank', 'noopener,noreferrer');
        }
      } catch (erro) {
        exibirAviso('Erro ao conectar com o servidor.', 'erro');
      } finally {
        if (botaoEnviar) botaoEnviar.disabled = false;
      }
    });
  }
});
