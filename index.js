/**
 * Image Background Remover - Cloudflare Worker
 * 使用 remove.bg API 移除图片背景
 */

export default {
  async fetch(request, env) {
    // CORS 头
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    // 处理 OPTIONS 预检请求
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // 如果访问根路径，返回前端页面
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(HTML_CONTENT, {
        headers: { "Content-Type": "text/html" },
      });
    }

    // API 路由 - 处理图片
    if (url.pathname === "/remove-bg" && request.method === "POST") {
      try {
        const formData = await request.formData();
        const imageFile = formData.get("image");

        if (!imageFile) {
          return new Response(JSON.stringify({ error: "No image file provided" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // 检查文件大小 (最大 5MB)
        if (imageFile.size > 5 * 1024 * 1024) {
          return new Response(JSON.stringify({ error: "File too large (max 5MB)" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // 调用 remove.bg API
        const apiFormData = new FormData();
        apiFormData.append("image_file", imageFile);
        apiFormData.append("size", "auto");
        apiFormData.append("format", "png");

        const response = await fetch("https://api.remove.bg/v1.0/removebg", {
          method: "POST",
          headers: {
            "X-Api-Key": env.REMOVE_BG_API_KEY,
          },
          body: apiFormData,
        });

        if (!response.ok) {
          const error = await response.text();
          return new Response(JSON.stringify({ error: "remove.bg API error", details: error }), {
            status: response.status,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // 返回处理后的图片
        const resultBlob = await response.blob();
        
        return new Response(resultBlob, {
          headers: {
            ...corsHeaders,
            "Content-Type": "image/png",
            "Content-Disposition": 'attachment; filename="removed-bg.png"',
          },
        });
      } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // 404
    return new Response("Not Found", { status: 404 });
  },
};

const HTML_CONTENT = \`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Image Background Remover</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
    }
    .container {
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      padding: 40px;
      max-width: 600px;
      width: 100%;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    h1 {
      color: #fff;
      text-align: center;
      margin-bottom: 30px;
      font-size: 28px;
    }
    .upload-area {
      border: 2px dashed rgba(255, 255, 255, 0.3);
      border-radius: 12px;
      padding: 40px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
      margin-bottom: 20px;
    }
    .upload-area:hover {
      border-color: #00d9ff;
      background: rgba(0, 217, 255, 0.1);
    }
    .upload-area.dragover {
      border-color: #00d9ff;
      background: rgba(0, 217, 255, 0.2);
    }
    .upload-icon {
      font-size: 48px;
      margin-bottom: 15px;
    }
    .upload-text {
      color: rgba(255, 255, 255, 0.7);
      font-size: 16px;
    }
    .upload-hint {
      color: rgba(255, 255, 255, 0.4);
      font-size: 12px;
      margin-top: 10px;
    }
    #fileInput { display: none; }
    .btn {
      background: linear-gradient(135deg, #00d9ff 0%, #00a8cc 100%);
      color: #1a1a2e;
      border: none;
      padding: 15px 40px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      width: 100%;
      transition: transform 0.2s;
    }
    .btn:hover { transform: translateY(-2px); }
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .result {
      margin-top: 30px;
      display: none;
    }
    .result.show { display: block; }
    .result img {
      max-width: 100%;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
    }
    .download-btn {
      display: block;
      background: linear-gradient(135deg, #00ff88 0%, #00cc6a 100%);
      color: #1a1a2e;
      text-align: center;
      padding: 15px;
      border-radius: 8px;
      margin-top: 20px;
      text-decoration: none;
      font-weight: 600;
    }
    .loading {
      display: none;
      text-align: center;
      margin: 20px 0;
    }
    .loading.show { display: block; }
    .spinner {
      width: 50px;
      height: 50px;
      border: 3px solid rgba(255, 255, 255, 0.1);
      border-top-color: #00d9ff;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 15px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .error {
      color: #ff6b6b;
      text-align: center;
      margin-top: 15px;
      padding: 10px;
      background: rgba(255, 107, 107, 0.1);
      border-radius: 8px;
      display: none;
    }
    .error.show { display: block; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🖼️ Image Background Remover</h1>
    <div class="upload-area" id="uploadArea">
      <div class="upload-icon">📤</div>
      <div class="upload-text">Click or drag image here</div>
      <div class="upload-hint">Supports JPG, PNG, WebP (max 5MB)</div>
    </div>
    <input type="file" id="fileInput" accept="image/jpeg,image/png,image/webp">
    <button class="btn" id="processBtn" disabled>Remove Background</button>
    <div class="loading" id="loading">
      <div class="spinner"></div>
      <div style="color: rgba(255,255,255,0.7)">Processing...</div>
    </div>
    <div class="error" id="error"></div>
    <div class="result" id="result">
      <img id="resultImg" src="" alt="Result">
      <a class="download-btn" id="downloadBtn" href="" download="removed-bg.png">⬇️ Download</a>
    </div>
  </div>
  <script>
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const processBtn = document.getElementById('processBtn');
    const loading = document.getElementById('loading');
    const result = document.getElementById('result');
    const resultImg = document.getElementById('resultImg');
    const downloadBtn = document.getElementById('downloadBtn');
    const error = document.getElementById('error');
    let selectedFile = null;

    uploadArea.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleFile(file);
      }
    });
    
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) handleFile(file);
    });

    function handleFile(file) {
      if (file.size > 5 * 1024 * 1024) {
        showError('File too large (max 5MB)');
        return;
      }
      selectedFile = file;
      processBtn.disabled = false;
      result.classList.remove('show');
      error.classList.remove('show');
    }

    processBtn.addEventListener('click', async () => {
      if (!selectedFile) return;
      
      processBtn.disabled = true;
      loading.classList.add('show');
      result.classList.remove('show');
      error.classList.remove('show');
      
      try {
        const formData = new FormData();
        formData.append('image', selectedFile);
        
        const response = await fetch('/remove-bg', {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Processing failed');
        }
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        
        resultImg.src = url;
        downloadBtn.href = url;
        result.classList.add('show');
      } catch (err) {
        showError(err.message);
      } finally {
        loading.classList.remove('show');
        processBtn.disabled = false;
      }
    });

    function showError(msg) {
      error.textContent = msg;
      error.classList.add('show');
    }
  </script>
</body>
</html>\`;
