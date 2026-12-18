/* ==========================================================================
   TurboTools - Motor de Processamento de Imagens no Navegador (Canvas API)
   100% Client-Side | Sem APIs externas | Sem frameworks
   ========================================================================== */

(function () {
  "use strict";

  const TOOLS = [
    {
      id: "png-to-jpg",
      name: "PNG para JPG",
      icon: "🔄",
      short: "Converta imagens PNG para JPG com fundo personalizado e ajuste de qualidade.",
      description: "Transforme arquivos PNG em JPG mais leves diretamente no navegador, escolhendo a cor de fundo para áreas transparentes.",
      accept: "image/png,image/*",
      outputMime: "image/jpeg",
      outputExt: "jpg"
    },
    {
      id: "jpg-to-png",
      name: "JPG para PNG",
      icon: "🖼️",
      short: "Converta fotos JPG para o formato PNG sem perda de qualidade.",
      description: "Converta rapidamente imagens JPG/JPEG para PNG preservando a nitidez e compatibilidade.",
      accept: "image/jpeg,image/*",
      outputMime: "image/png",
      outputExt: "png"
    },
    {
      id: "to-webp",
      name: "Converter para WebP",
      icon: "⚡",
      short: "Transforme PNG ou JPG em WebP moderno para sites mais rápidos.",
      description: "Gere imagens no formato WebP com excelente taxa de compressão e qualidade visual superior.",
      accept: "image/*",
      outputMime: "image/webp",
      outputExt: "webp"
    },
    {
      id: "compress",
      name: "Compressor de Imagens",
      icon: "🗜️",
      short: "Reduza o tamanho do arquivo mantendo boa qualidade visual.",
      description: "Comprima imagens JPG e WebP reduzindo peso em KB/MB para economizar espaço e acelerar carregamentos.",
      accept: "image/*",
      outputMime: "image/jpeg",
      outputExt: "jpg"
    },
    {
      id: "resize",
      name: "Redimensionar Imagem",
      icon: "📐",
      short: "Altere largura e altura em pixels mantendo ou não a proporção.",
      description: "Ajuste as dimensões exatas da sua foto para redes sociais, documentos ou sites.",
      accept: "image/*",
      outputMime: "image/png",
      outputExt: "png"
    },
    {
      id: "crop",
      name: "Recortar Imagem",
      icon: "✂️",
      short: "Corte áreas específicas da foto definindo posição e tamanho.",
      description: "Selecione a região exata que deseja manter na imagem usando coordenadas ou presets rápidos.",
      accept: "image/*",
      outputMime: "image/png",
      outputExt: "png"
    },
    {
      id: "rotate",
      name: "Rotação e Espelhamento",
      icon: "🔃",
      short: "Gire em 90°, 180°, 270° ou qualquer ângulo e espelhe a foto.",
      description: "Corrija a orientação de fotos com rotação livre ou espelhamento horizontal e vertical.",
      accept: "image/*",
      outputMime: "image/png",
      outputExt: "png"
    },
    {
      id: "filters",
      name: "Editor com Filtros",
      icon: "🎨",
      short: "Aplique brilho, contraste, saturação, sépia, preto e branco e desfoque.",
      description: "Personalize a aparência das suas imagens com ajustes em tempo real usando filtros CSS/Canvas.",
      accept: "image/*",
      outputMime: "image/png",
      outputExt: "png"
    },
    {
      id: "add-text",
      name: "Adicionar Texto",
      icon: "✍️",
      short: "Escreva legendas, títulos ou frases sobre qualquer foto.",
      description: "Insira textos personalizados com escolha de cor, tamanho, posição e fundo opcional.",
      accept: "image/*",
      outputMime: "image/png",
      outputExt: "png"
    },
    {
      id: "watermark",
      name: "Marca d'água",
      icon: "💧",
      short: "Proteja suas imagens com marca d'água de texto translúcida.",
      description: "Adicione sua assinatura ou nome da marca com controle de opacidade, tamanho e posicionamento.",
      accept: "image/*",
      outputMime: "image/png",
      outputExt: "png"
    },
    {
      id: "photo-3x4",
      name: "Criador de Foto 3x4",
      icon: "🪪",
      short: "Gere fotos no padrão 3x4 (354x472 px) com enquadramento e fundo.",
      description: "Crie fotos 3x4 prontas para documentos, currículos e cadastros, com opção de cor de fundo e folha de impressão.",
      accept: "image/*",
      outputMime: "image/jpeg",
      outputExt: "jpg"
    },
    {
      id: "batch-convert",
      name: "Conversor em Lote",
      icon: "📚",
      short: "Converta várias imagens de uma só vez para JPG, PNG ou WebP.",
      description: "Selecione múltiplos arquivos e converta todos rapidamente no seu navegador com download individual.",
      accept: "image/*",
      outputMime: "image/webp",
      outputExt: "webp",
      multiple: true
    }
  ];

  // Estado da aplicação
  let currentTool = TOOLS[0];
  let currentImage = null;
  let currentFile = null;
  let processedBlob = null;
  let processedFileName = "";
  let batchFiles = [];
  let batchResults = [];

  // Utilitários
  function formatBytes(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }

  function showStatus(type, message) {
    const el = document.getElementById("statusBanner");
    if (!el) return;
    el.className = "status-banner show " + type;
    el.innerHTML = (type === "loading" ? '<span class="spinner"></span>' : "") + "<span>" + message + "</span>";
  }

  function hideStatus() {
    const el = document.getElementById("statusBanner");
    if (!el) return;
    el.className = "status-banner";
    el.innerHTML = "";
  }

  function initMenu() {
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("mainNav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        nav.classList.toggle("open");
        const expanded = nav.classList.contains("open");
        toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
      });
    }
  }

  function initCookieBanner() {
    const banner = document.getElementById("cookieBanner");
    const acceptBtn = document.getElementById("acceptCookies");
    const declineBtn = document.getElementById("declineCookies");
    if (!banner) return;

    const consent = localStorage.getItem("turbotools_cookie_consent");
    if (!consent) {
      banner.classList.add("show");
    }

    if (acceptBtn) {
      acceptBtn.addEventListener("click", function () {
        localStorage.setItem("turbotools_cookie_consent", "accepted");
        banner.classList.remove("show");
      });
    }

    if (declineBtn) {
      declineBtn.addEventListener("click", function () {
        localStorage.setItem("turbotools_cookie_consent", "declined");
        banner.classList.remove("show");
      });
    }
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const message = document.getElementById("contactMessage").value.trim();
      const feedback = document.getElementById("contactFeedback");

      if (!name || !email || !message) {
        feedback.className = "status-banner show error";
        feedback.textContent = "Por favor, preencha todos os campos obrigatórios.";
        return;
      }

      feedback.className = "status-banner show success";
      feedback.textContent = "Obrigado, " + name + "! Sua mensagem foi validada com sucesso. Como este site é estático, conecte um serviço de formulário ou utilize o e-mail de contato exibido nesta página.";
      form.reset();
    });
  }

  function renderToolsGrid() {
    const grid = document.getElementById("toolsGrid");
    if (!grid) return;
    grid.innerHTML = "";

    TOOLS.forEach(function (tool) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "tool-card" + (tool.id === currentTool.id ? " active" : "");
      card.dataset.toolId = tool.id;
      card.innerHTML =
        '<div class="tool-icon" aria-hidden="true">' + tool.icon + "</div>" +
        "<h3>" + tool.name + "</h3>" +
        "<p>" + tool.short + "</p>";

      card.addEventListener("click", function () {
        selectTool(tool.id);
        const ws = document.getElementById("workspace");
        if (ws) ws.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      grid.appendChild(card);
    });
  }

  function selectTool(toolId) {
    const found = TOOLS.find(function (t) { return t.id === toolId; });
    if (!found) return;
    currentTool = found;
    processedBlob = null;
    processedFileName = "";
    batchResults = [];

    document.querySelectorAll(".tool-card").forEach(function (c) {
      c.classList.toggle("active", c.dataset.toolId === toolId);
    });

    const title = document.getElementById("workspaceTitle");
    const desc = document.getElementById("workspaceDesc");
    const fileInput = document.getElementById("imageInput");
    const downloadBtn = document.getElementById("downloadBtn");
    const uploadText = document.getElementById("uploadText");

    if (title) title.textContent = found.icon + " " + found.name;
    if (desc) desc.textContent = found.description;
    if (fileInput) {
      fileInput.accept = found.accept;
      fileInput.multiple = !!found.multiple;
      fileInput.value = "";
    }
    if (downloadBtn) downloadBtn.disabled = true;
    if (uploadText) {
      uploadText.textContent = found.multiple
        ? "Clique ou arraste várias imagens aqui (PNG, JPG, WebP)"
        : "Clique ou arraste sua imagem aqui (PNG, JPG, WebP)";
    }

    hideStatus();
    renderControls(found.id);
    updatePreviewPlaceholder();
  }

  function updatePreviewPlaceholder() {
    const box = document.getElementById("previewBox");
    const info = document.getElementById("fileInfoBar");
    if (!box || !info) return;

    if (currentTool.multiple) {
      if (batchFiles.length === 0) {
        box.innerHTML = '<div class="preview-placeholder">Nenhuma imagem selecionada para conversão em lote.</div>';
        info.textContent = "Aguardando imagens...";
      } else {
        renderBatchList();
      }
      return;
    }

    if (currentImage && currentFile) {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = currentImage.naturalWidth;
      canvas.height = currentImage.naturalHeight;
      ctx.drawImage(currentImage, 0, 0);
      box.innerHTML = "";
      box.appendChild(canvas);
      info.innerHTML =
        "<span><strong>Arquivo:</strong> " + currentFile.name + "</span>" +
        "<span><strong>Dimensões:</strong> " + currentImage.naturalWidth + " × " + currentImage.naturalHeight + " px</span>" +
        "<span><strong>Tamanho original:</strong> " + formatBytes(currentFile.size) + "</span>";
    } else {
      box.innerHTML = '<div class="preview-placeholder">Envie uma imagem para visualizar a prévia aqui.</div>';
      info.textContent = "Nenhuma imagem carregada.";
    }
  }

  function renderControls(toolId) {
    const panel = document.getElementById("controlsPanel");
    if (!panel) return;
    let html = "";

    switch (toolId) {
      case "png-to-jpg":
        html =
          '<div class="control-row">' +
            '<div class="control-group"><label for="jpgQuality">Qualidade <span id="jpgQualityVal">90%</span></label>' +
            '<input type="range" id="jpgQuality" min="10" max="100" value="90"></div>' +
            '<div class="control-group"><label for="bgColor">Cor de fundo (transparência)</label>' +
            '<input type="color" id="bgColor" value="#ffffff"></div>' +
          "</div>";
        break;
      case "jpg-to-png":
        html = '<p style="color:var(--text-secondary);font-size:0.9rem;">A imagem será convertida para PNG preservando a qualidade original.</p>';
        break;
      case "to-webp":
        html =
          '<div class="control-group"><label for="webpQuality">Qualidade WebP <span id="webpQualityVal">85%</span></label>' +
          '<input type="range" id="webpQuality" min="10" max="100" value="85"></div>';
        break;
      case "compress":
        html =
          '<div class="control-row">' +
            '<div class="control-group"><label for="compFormat">Formato de saída</label>' +
            '<select id="compFormat"><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></div>' +
            '<div class="control-group"><label for="compQuality">Qualidade <span id="compQualityVal">65%</span></label>' +
            '<input type="range" id="compQuality" min="10" max="95" value="65"></div>' +
          "</div>";
        break;
      case "resize":
        const w = currentImage ? currentImage.naturalWidth : 800;
        const h = currentImage ? currentImage.naturalHeight : 600;
        html =
          '<div class="control-row">' +
            '<div class="control-group"><label for="resizeW">Largura (px)</label><input type="number" id="resizeW" min="10" max="8000" value="' + w + '"></div>' +
            '<div class="control-group"><label for="resizeH">Altura (px)</label><input type="number" id="resizeH" min="10" max="8000" value="' + h + '"></div>' +
          "</div>" +
          '<label class="checkbox-row"><input type="checkbox" id="keepRatio" checked> Manter proporção original</label>';
        break;
      case "crop":
        const cw = currentImage ? Math.round(currentImage.naturalWidth * 0.8) : 400;
        const ch = currentImage ? Math.round(currentImage.naturalHeight * 0.8) : 400;
        const cx = currentImage ? Math.round(currentImage.naturalWidth * 0.1) : 0;
        const cy = currentImage ? Math.round(currentImage.naturalHeight * 0.1) : 0;
        html =
          '<div class="control-row">' +
            '<div class="control-group"><label for="cropX">Posição X (px)</label><input type="number" id="cropX" min="0" value="' + cx + '"></div>' +
            '<div class="control-group"><label for="cropY">Posição Y (px)</label><input type="number" id="cropY" min="0" value="' + cy + '"></div>' +
          "</div>" +
          '<div class="control-row">' +
            '<div class="control-group"><label for="cropW">Largura do corte (px)</label><input type="number" id="cropW" min="10" value="' + cw + '"></div>' +
            '<div class="control-group"><label for="cropH">Altura do corte (px)</label><input type="number" id="cropH" min="10" value="' + ch + '"></div>' +
          "</div>";
        break;
      case "rotate":
        html =
          '<div class="control-group"><label for="rotateDeg">Ângulo de rotação <span id="rotateDegVal">90°</span></label>' +
          '<input type="range" id="rotateDeg" min="0" max="360" value="90"></div>' +
          '<div class="control-row">' +
            '<label class="checkbox-row"><input type="checkbox" id="flipH"> Espelhar Horizontal</label>' +
            '<label class="checkbox-row"><input type="checkbox" id="flipV"> Espelhar Vertical</label>' +
          "</div>";
        break;
      case "filters":
        html =
          '<div class="control-row">' +
            '<div class="control-group"><label for="fltBright">Brilho <span id="fltBrightVal">100%</span></label><input type="range" id="fltBright" min="0" max="200" value="100"></div>' +
            '<div class="control-group"><label for="fltContrast">Contraste <span id="fltContrastVal">100%</span></label><input type="range" id="fltContrast" min="0" max="200" value="100"></div>' +
          "</div>" +
          '<div class="control-row">' +
            '<div class="control-group"><label for="fltSat">Saturação <span id="fltSatVal">100%</span></label><input type="range" id="fltSat" min="0" max="200" value="100"></div>' +
            '<div class="control-group"><label for="fltGray">Preto e Branco <span id="fltGrayVal">0%</span></label><input type="range" id="fltGray" min="0" max="100" value="0"></div>' +
          "</div>" +
          '<div class="control-row">' +
            '<div class="control-group"><label for="fltSepia">Sépia <span id="fltSepiaVal">0%</span></label><input type="range" id="fltSepia" min="0" max="100" value="0"></div>' +
            '<div class="control-group"><label for="fltBlur">Desfoque <span id="fltBlurVal">0px</span></label><input type="range" id="fltBlur" min="0" max="15" value="0"></div>' +
          "</div>";
        break;
      case "add-text":
        html =
          '<div class="control-group"><label for="overlayText">Texto</label><input type="text" id="overlayText" value="TurboTools" placeholder="Digite seu texto..."></div>' +
          '<div class="control-row">' +
            '<div class="control-group"><label for="textSize">Tamanho (px)</label><input type="number" id="textSize" min="10" max="200" value="48"></div>' +
            '<div class="control-group"><label for="textColor">Cor do texto</label><input type="color" id="textColor" value="#10b981"></div>' +
          "</div>" +
          '<div class="control-group"><label for="textPos">Posição</label>' +
          '<select id="textPos"><option value="center">Centro</option><option value="top">Topo</option><option value="bottom" selected>Inferior</option></select></div>';
        break;
      case "watermark":
        html =
          '<div class="control-group"><label for="wmText">Texto da marca d\'água</label><input type="text" id="wmText" value="© TurboTools" placeholder="Sua marca..."></div>' +
          '<div class="control-row">' +
            '<div class="control-group"><label for="wmOpacity">Opacidade <span id="wmOpacityVal">40%</span></label><input type="range" id="wmOpacity" min="10" max="100" value="40"></div>' +
            '<div class="control-group"><label for="wmSize">Tamanho (px)</label><input type="number" id="wmSize" min="12" max="180" value="36"></div>' +
          "</div>" +
          '<div class="control-group"><label for="wmPos">Posição</label>' +
          '<select id="wmPos"><option value="br" selected>Canto inferior direito</option><option value="bl">Canto inferior esquerdo</option><option value="tr">Canto superior direito</option><option value="tl">Canto superior esquerdo</option><option value="center">Centro</option></select></div>';
        break;
      case "photo-3x4":
        html =
          '<div class="control-row">' +
            '<div class="control-group"><label for="bg3x4">Cor de fundo</label><input type="color" id="bg3x4" value="#ffffff"></div>' +
            '<div class="control-group"><label for="layout3x4">Formato de saída</label>' +
            '<select id="layout3x4"><option value="single">Foto única 3x4 (354×472 px)</option><option value="sheet">Folha com 4 fotos 3x4</option></select></div>' +
          "</div>";
        break;
      case "batch-convert":
        html =
          '<div class="control-row">' +
            '<div class="control-group"><label for="batchFormat">Converter todas para</label>' +
            '<select id="batchFormat"><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></div>' +
            '<div class="control-group"><label for="batchQuality">Qualidade <span id="batchQualityVal">85%</span></label>' +
            '<input type="range" id="batchQuality" min="10" max="100" value="85"></div>' +
          "</div>";
        break;
    }

    panel.innerHTML = html;
    bindControlListeners();
  }

  function bindControlListeners() {
    const rangeMap = [
      ["jpgQuality", "jpgQualityVal", "%"],
      ["webpQuality", "webpQualityVal", "%"],
      ["compQuality", "compQualityVal", "%"],
      ["rotateDeg", "rotateDegVal", "°"],
      ["fltBright", "fltBrightVal", "%"],
      ["fltContrast", "fltContrastVal", "%"],
      ["fltSat", "fltSatVal", "%"],
      ["fltGray", "fltGrayVal", "%"],
      ["fltSepia", "fltSepiaVal", "%"],
      ["fltBlur", "fltBlurVal", "px"],
      ["wmOpacity", "wmOpacityVal", "%"],
      ["batchQuality", "batchQualityVal", "%"]
    ];

    rangeMap.forEach(function (item) {
      const input = document.getElementById(item[0]);
      const val = document.getElementById(item[1]);
      if (input && val) {
        input.addEventListener("input", function () {
          val.textContent = input.value + item[2];
        });
      }
    });

    const rw = document.getElementById("resizeW");
    const rh = document.getElementById("resizeH");
    const keep = document.getElementById("keepRatio");
    if (rw && rh && keep && currentImage) {
      const ratio = currentImage.naturalWidth / currentImage.naturalHeight;
      rw.addEventListener("input", function () {
        if (keep.checked && rw.value > 0) {
          rh.value = Math.max(10, Math.round(rw.value / ratio));
        }
      });
      rh.addEventListener("input", function () {
        if (keep.checked && rh.value > 0) {
          rw.value = Math.max(10, Math.round(rh.value * ratio));
        }
      });
    }
  }

  function handleFiles(files) {
    if (!files || files.length === 0) return;

    if (currentTool.multiple) {
      batchFiles = Array.from(files).filter(function (f) { return f.type.startsWith("image/"); });
      if (batchFiles.length === 0) {
        showStatus("error", "Selecione pelo menos um arquivo de imagem válido.");
        return;
      }
      batchResults = [];
      renderBatchList();
      showStatus("success", batchFiles.length + " imagem(ns) pronta(s) para conversão em lote.");
      return;
    }

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      showStatus("error", "Formato inválido. Por favor, envie um arquivo de imagem (PNG, JPG ou WebP).");
      return;
    }

    currentFile = file;
    processedBlob = null;
    const downloadBtn = document.getElementById("downloadBtn");
    if (downloadBtn) downloadBtn.disabled = true;

    showStatus("loading", "Carregando imagem...");

    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () {
        currentImage = img;
        renderControls(currentTool.id);
        updatePreviewPlaceholder();
        hideStatus();
      };
      img.onerror = function () {
        showStatus("error", "Não foi possível ler esta imagem. Tente outro arquivo.");
      };
      img.src = e.target.result;
    };
    reader.onerror = function () {
      showStatus("error", "Erro ao carregar o arquivo do seu dispositivo.");
    };
    reader.readAsDataURL(file);
  }

  function renderBatchList() {
    const box = document.getElementById("previewBox");
    const info = document.getElementById("fileInfoBar");
    if (!box || !info) return;

    let html = '<div class="batch-list" style="width:100%;">';
    batchFiles.forEach(function (f, idx) {
      const res = batchResults[idx];
      html += '<div class="batch-item">' +
        '<span class="batch-item-info">' + (idx + 1) + ". " + f.name + " (" + formatBytes(f.size) + ")</span>" +
        (res
          ? '<a class="btn btn-primary" style="padding:0.3rem 0.7rem;font-size:0.8rem;" href="' + res.url + '" download="' + res.name + '">Baixar</a>'
          : '<span style="color:var(--text-muted);font-size:0.8rem;">Aguardando</span>') +
        "</div>";
    });
    html += "</div>";
    box.innerHTML = html;
    info.textContent = batchFiles.length + " arquivo(s) na fila.";
  }

  function processImage() {
    if (currentTool.multiple) {
      processBatch();
      return;
    }

    if (!currentImage || !currentFile) {
      showStatus("error", "Envie uma imagem antes de clicar em processar.");
      return;
    }

    showStatus("loading", "Processando imagem no navegador...");

    setTimeout(function () {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        let outputMime = currentTool.outputMime;
        let outputExt = currentTool.outputExt;
        let quality = 0.92;

        const baseName = currentFile.name.replace(/\.[^/.]+$/, "");
        const w = currentImage.naturalWidth;
        const h = currentImage.naturalHeight;

        switch (currentTool.id) {
          case "png-to-jpg": {
            canvas.width = w;
            canvas.height = h;
            const bg = (document.getElementById("bgColor") || {}).value || "#ffffff";
            const q = Number((document.getElementById("jpgQuality") || {}).value || 90) / 100;
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(currentImage, 0, 0);
            quality = q;
            break;
          }
          case "jpg-to-png": {
            canvas.width = w;
            canvas.height = h;
            ctx.drawImage(currentImage, 0, 0);
            break;
          }
          case "to-webp": {
            canvas.width = w;
            canvas.height = h;
            ctx.drawImage(currentImage, 0, 0);
            quality = Number((document.getElementById("webpQuality") || {}).value || 85) / 100;
            break;
          }
          case "compress": {
            canvas.width = w;
            canvas.height = h;
            outputMime = (document.getElementById("compFormat") || {}).value || "image/jpeg";
            outputExt = outputMime === "image/webp" ? "webp" : "jpg";
            quality = Number((document.getElementById("compQuality") || {}).value || 65) / 100;
            if (outputMime === "image/jpeg") {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, w, h);
            }
            ctx.drawImage(currentImage, 0, 0);
            break;
          }
          case "resize": {
            const nw = Math.max(10, Number((document.getElementById("resizeW") || {}).value || w));
            const nh = Math.max(10, Number((document.getElementById("resizeH") || {}).value || h));
            canvas.width = nw;
            canvas.height = nh;
            ctx.drawImage(currentImage, 0, 0, nw, nh);
            break;
          }
          case "crop": {
            const cx = Math.max(0, Number((document.getElementById("cropX") || {}).value || 0));
            const cy = Math.max(0, Number((document.getElementById("cropY") || {}).value || 0));
            const cw = Math.max(10, Math.min(w - cx, Number((document.getElementById("cropW") || {}).value || w)));
            const ch = Math.max(10, Math.min(h - cy, Number((document.getElementById("cropH") || {}).value || h)));
            canvas.width = cw;
            canvas.height = ch;
            ctx.drawImage(currentImage, cx, cy, cw, ch, 0, 0, cw, ch);
            break;
          }
          case "rotate": {
            const deg = Number((document.getElementById("rotateDeg") || {}).value || 0);
            const flipH = (document.getElementById("flipH") || {}).checked;
            const flipV = (document.getElementById("flipV") || {}).checked;
            const rad = (deg * Math.PI) / 180;
            const sin = Math.abs(Math.sin(rad));
            const cos = Math.abs(Math.cos(rad));
            canvas.width = Math.round(w * cos + h * sin);
            canvas.height = Math.round(w * sin + h * cos);
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(rad);
            ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
            ctx.drawImage(currentImage, -w / 2, -h / 2);
            break;
          }
          case "filters": {
            canvas.width = w;
            canvas.height = h;
            const br = (document.getElementById("fltBright") || {}).value || 100;
            const ct = (document.getElementById("fltContrast") || {}).value || 100;
            const st = (document.getElementById("fltSat") || {}).value || 100;
            const gr = (document.getElementById("fltGray") || {}).value || 0;
            const sp = (document.getElementById("fltSepia") || {}).value || 0;
            const bl = (document.getElementById("fltBlur") || {}).value || 0;
            ctx.filter =
              "brightness(" + br + "%) contrast(" + ct + "%) saturate(" + st +
              "%) grayscale(" + gr + "%) sepia(" + sp + "%) blur(" + bl + "px)";
            ctx.drawImage(currentImage, 0, 0);
            break;
          }
          case "add-text": {
            canvas.width = w;
            canvas.height = h;
            ctx.drawImage(currentImage, 0, 0);
            const txt = (document.getElementById("overlayText") || {}).value || "";
            const size = Number((document.getElementById("textSize") || {}).value || 48);
            const color = (document.getElementById("textColor") || {}).value || "#10b981";
            const pos = (document.getElementById("textPos") || {}).value || "bottom";
            if (txt) {
              ctx.font = "bold " + size + "px sans-serif";
              ctx.textAlign = "center";
              ctx.fillStyle = color;
              ctx.strokeStyle = "rgba(0,0,0,0.65)";
              ctx.lineWidth = Math.max(2, Math.round(size / 14));
              const y = pos === "top" ? size + 24 : pos === "center" ? h / 2 + size / 3 : h - 30;
              ctx.strokeText(txt, w / 2, y);
              ctx.fillText(txt, w / 2, y);
            }
            break;
          }
          case "watermark": {
            canvas.width = w;
            canvas.height = h;
            ctx.drawImage(currentImage, 0, 0);
            const txt = (document.getElementById("wmText") || {}).value || "© TurboTools";
            const op = Number((document.getElementById("wmOpacity") || {}).value || 40) / 100;
            const size = Number((document.getElementById("wmSize") || {}).value || 36);
            const pos = (document.getElementById("wmPos") || {}).value || "br";
            ctx.save();
            ctx.globalAlpha = op;
            ctx.font = "bold " + size + "px sans-serif";
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "rgba(0,0,0,0.5)";
            ctx.lineWidth = 2;
            let x = w / 2;
            let y = h / 2;
            ctx.textAlign = "center";
            if (pos === "br") { x = w - 24; y = h - 24; ctx.textAlign = "right"; }
            else if (pos === "bl") { x = 24; y = h - 24; ctx.textAlign = "left"; }
            else if (pos === "tr") { x = w - 24; y = size + 16; ctx.textAlign = "right"; }
            else if (pos === "tl") { x = 24; y = size + 16; ctx.textAlign = "left"; }
            ctx.strokeText(txt, x, y);
            ctx.fillText(txt, x, y);
            ctx.restore();
            break;
          }
          case "photo-3x4": {
            const bg = (document.getElementById("bg3x4") || {}).value || "#ffffff";
            const layout = (document.getElementById("layout3x4") || {}).value || "single";
            const pW = 354;
            const pH = 472;
            const single = document.createElement("canvas");
            single.width = pW;
            single.height = pH;
            const sctx = single.getContext("2d");
            sctx.fillStyle = bg;
            sctx.fillRect(0, 0, pW, pH);
            const targetRatio = pW / pH;
            const imgRatio = w / h;
            let sx = 0, sy = 0, sw = w, sh = h;
            if (imgRatio > targetRatio) {
              sw = h * targetRatio;
              sx = (w - sw) / 2;
            } else {
              sh = w / targetRatio;
              sy = (h - sh) / 2;
            }
            sctx.drawImage(currentImage, sx, sy, sw, sh, 0, 0, pW, pH);

            if (layout === "sheet") {
              const gap = 20;
              canvas.width = pW * 2 + gap * 3;
              canvas.height = pH * 2 + gap * 3;
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(single, gap, gap);
              ctx.drawImage(single, pW + gap * 2, gap);
              ctx.drawImage(single, gap, pH + gap * 2);
              ctx.drawImage(single, pW + gap * 2, pH + gap * 2);
            } else {
              canvas.width = pW;
              canvas.height = pH;
              ctx.drawImage(single, 0, 0);
            }
            quality = 0.94;
            break;
          }
        }

        const box = document.getElementById("previewBox");
        if (box) {
          box.innerHTML = "";
          box.appendChild(canvas);
        }

        canvas.toBlob(function (blob) {
          if (!blob) {
            showStatus("error", "Erro ao gerar o arquivo de saída. Tente outro formato.");
            return;
          }
          processedBlob = blob;
          processedFileName = baseName + "-turbotools." + outputExt;
          const downloadBtn = document.getElementById("downloadBtn");
          if (downloadBtn) downloadBtn.disabled = false;

          const info = document.getElementById("fileInfoBar");
          if (info) {
            info.innerHTML =
              "<span><strong>Saída:</strong> " + processedFileName + "</span>" +
              "<span><strong>Dimensões:</strong> " + canvas.width + " × " + canvas.height + " px</span>" +
              "<span><strong>Tamanho final:</strong> " + formatBytes(blob.size) + "</span>";
          }

          showStatus("success", "Imagem processada com sucesso! Clique em Baixar Resultado.");
        }, outputMime, quality);
      } catch (err) {
        showStatus("error", "Ocorreu um erro durante o processamento: " + err.message);
      }
    }, 80);
  }

  function processBatch() {
    if (batchFiles.length === 0) {
      showStatus("error", "Adicione pelo menos uma imagem para converter em lote.");
      return;
    }

    const fmt = (document.getElementById("batchFormat") || {}).value || "image/webp";
    const ext = fmt === "image/webp" ? "webp" : fmt === "image/png" ? "png" : "jpg";
    const q = Number((document.getElementById("batchQuality") || {}).value || 85) / 100;

    showStatus("loading", "Convertendo " + batchFiles.length + " imagem(ns)...");
    batchResults = [];
    let completed = 0;

    batchFiles.forEach(function (file, idx) {
      const reader = new FileReader();
      reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext("2d");
          if (fmt === "image/jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(function (blob) {
            if (blob) {
              const url = URL.createObjectURL(blob);
              batchResults[idx] = {
                url: url,
                name: file.name.replace(/\.[^/.]+$/, "") + "-turbotools." + ext
              };
            }
            completed++;
            if (completed === batchFiles.length) {
              renderBatchList();
              showStatus("success", "Conversão em lote concluída! Clique em Baixar em cada item.");
            }
          }, fmt, q);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function downloadResult() {
    if (!processedBlob) {
      showStatus("error", "Nenhum arquivo processado para download.");
      return;
    }
    const url = URL.createObjectURL(processedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = processedFileName || "imagem-turbotools.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function initWorkspace() {
    const uploadZone = document.getElementById("uploadZone");
    const fileInput = document.getElementById("imageInput");
    const processBtn = document.getElementById("processBtn");
    const downloadBtn = document.getElementById("downloadBtn");
    const resetBtn = document.getElementById("resetBtn");

    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener("click", function () { fileInput.click(); });
    uploadZone.addEventListener("dragover", function (e) {
      e.preventDefault();
      uploadZone.classList.add("dragover");
    });
    uploadZone.addEventListener("dragleave", function () {
      uploadZone.classList.remove("dragover");
    });
    uploadZone.addEventListener("drop", function (e) {
      e.preventDefault();
      uploadZone.classList.remove("dragover");
      handleFiles(e.dataTransfer.files);
    });

    fileInput.addEventListener("change", function () {
      handleFiles(fileInput.files);
    });

    if (processBtn) processBtn.addEventListener("click", processImage);
    if (downloadBtn) downloadBtn.addEventListener("click", downloadResult);
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        currentImage = null;
        currentFile = null;
        processedBlob = null;
        batchFiles = [];
        batchResults = [];
        fileInput.value = "";
        if (downloadBtn) downloadBtn.disabled = true;
        hideStatus();
        renderControls(currentTool.id);
        updatePreviewPlaceholder();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMenu();
    initCookieBanner();
    initContactForm();
    if (document.getElementById("toolsGrid")) {
      renderToolsGrid();
      initWorkspace();
      selectTool("png-to-jpg");
    }
  });
})();
