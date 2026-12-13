const SERVER_URL = 'http://localhost:3000';
const API_URL = `${SERVER_URL}/api`;

const IMAGEM_PADRAO = 'https://placehold.co/600x400/e2e8f0/475569?text=Sem+Foto';

function getToken() {
    return localStorage.getItem('rf_token');
}

function getUsuario() {
    const dados = localStorage.getItem('rf_usuario');
    return dados ? JSON.parse(dados) : null;
}

function salvarSessao(token, usuario) {
    localStorage.setItem('rf_token', token);
    localStorage.setItem('rf_usuario', JSON.stringify(usuario));
}

function sair() {
    localStorage.removeItem('rf_token');
    localStorage.removeItem('rf_usuario');
    window.location.href = 'index.html';
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function urlImagem(linkFoto) {
    if (!linkFoto) return IMAGEM_PADRAO;
    return linkFoto.startsWith('http') ? linkFoto : `${SERVER_URL}${linkFoto}`;
}

function escapeHTML(texto) {
    if (texto === null || texto === undefined) return '';
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function mostrarAlerta(elementoId, mensagem, tipo = 'erro') {
    const el = document.getElementById(elementoId);
    if (!el) return;
    el.textContent = mensagem;
    el.className = `alerta ${tipo}`;
}

function atualizarNavbar() {
    const nav = document.getElementById('nav-links');
    if (!nav) return;

    const usuario = getUsuario();
    if (usuario) {
        nav.innerHTML = `
            <a href="index.html">Catálogo</a>
            <a href="painel.html">Meus Anúncios</a>
            <span style="font-size: 0.9rem; opacity: 0.9;">Olá, ${escapeHTML(usuario.nome.split(' ')[0])}</span>
            <button onclick="sair()" class="btn btn-secondary btn-sm">Sair</button>
        `;
    } else {
        nav.innerHTML = `
            <a href="index.html">Catálogo</a>
            <a href="login.html" class="btn btn-secondary btn-sm">Entrar / Anunciar</a>
        `;
    }
}

document.addEventListener('DOMContentLoaded', atualizarNavbar);