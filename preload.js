// Ponte segura: o jogo pede a textura pelo nome e o app devolve o arquivo
// de game/assets/texturas/ como data URL (ou null se nao existir).
const { contextBridge } = require('electron');
const fs = require('fs');
const path = require('path');

contextBridge.exposeInMainWorld('arkonAssets', {
  textura(nome) {
    if (!/^[a-z0-9_]+$/.test(nome)) return null;
    for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
      const arquivo = path.join(__dirname, 'game', 'assets', 'texturas', nome + '.' + ext);
      try {
        const dados = fs.readFileSync(arquivo);
        const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
        return 'data:' + mime + ';base64,' + dados.toString('base64');
      } catch (e) { /* tenta a proxima extensao */ }
    }
    return null;
  }
});
