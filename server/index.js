// 视频选题库 · 后端服务（零第三方依赖，Node 内置模块）
// 启动：node server/index.js  ->  默认 http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'topics.json');
const PUBLIC_DIR = path.join(ROOT, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

// ---------- 数据读写 ----------
function readTopics() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('读取选题数据失败：', err.message);
    return [];
  }
}

function writeTopics(topics) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(topics, null, 2), 'utf-8');
}

// 由现有选题推导可选枚举
function buildMeta(topics) {
  const platforms = new Set();
  const categories = new Set();
  const tags = new Set();
  const difficulties = new Set();
  const statuses = new Set();
  topics.forEach((t) => {
    (t.platforms || []).forEach((p) => platforms.add(p));
    if (t.category) categories.add(t.category);
    (t.tags || []).forEach((g) => tags.add(g));
    if (t.difficulty) difficulties.add(t.difficulty);
    if (t.status) statuses.add(t.status);
  });
  return {
    platforms: [...platforms],
    categories: [...categories],
    tags: [...tags],
    difficulties: [...difficulties],
    statuses: [...statuses]
  };
}

function matches(t, query) {
  const q = (query.q || '').trim().toLowerCase();
  if (query.platform && !(t.platforms || []).includes(query.platform)) return false;
  if (query.category && t.category !== query.category) return false;
  if (query.tag && !(t.tags || []).includes(query.tag)) return false;
  if (query.status && t.status !== query.status) return false;
  if (q) {
    const hay = [t.title, t.summary, t.angle, (t.tags || []).join(' ')]
      .join(' ')
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

// ---------- 响应工具 ----------
function sendJSON(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(PUBLIC_DIR, urlPath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

// ---------- 路由 ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const parts = url.pathname.split('/').filter(Boolean);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  try {
    // GET /api/meta
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'meta') {
      return sendJSON(res, 200, buildMeta(readTopics()));
    }

    // GET /api/topics
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'topics' && !parts[2]) {
      const query = {
        platform: url.searchParams.get('platform') || '',
        category: url.searchParams.get('category') || '',
        tag: url.searchParams.get('tag') || '',
        status: url.searchParams.get('status') || '',
        q: url.searchParams.get('q') || ''
      };
      const list = readTopics().filter((t) => matches(t, query));
      return sendJSON(res, 200, { total: list.length, topics: list });
    }

    // GET /api/topics/:id
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'topics' && parts[2]) {
      const found = readTopics().find((t) => t.id === parts[2]);
      if (!found) return sendJSON(res, 404, { message: '选题不存在' });
      return sendJSON(res, 200, found);
    }

    // POST /api/topics
    if (req.method === 'POST' && parts[0] === 'api' && parts[1] === 'topics') {
      const body = await readBody(req);
      const topics = readTopics();
      const maxNum = topics.reduce((max, t) => {
        const n = parseInt(String(t.id).replace(/\D/g, ''), 10);
        return Number.isNaN(n) ? max : Math.max(max, n);
      }, 0);
      const item = {
        id: 't' + String(maxNum + 1).padStart(3, '0'),
        title: String(body.title || '').trim(),
        platforms: Array.isArray(body.platforms) ? body.platforms : [],
        category: String(body.category || '').trim(),
        tags: Array.isArray(body.tags) ? body.tags : [],
        summary: String(body.summary || '').trim(),
        angle: String(body.angle || '').trim(),
        duration: String(body.duration || '').trim(),
        difficulty: String(body.difficulty || '').trim(),
        status: body.status || '待拍摄',
        author: String(body.author || '').trim(),
        createdAt: new Date().toISOString().slice(0, 10)
      };
      if (!item.title) return sendJSON(res, 400, { message: '标题不能为空' });
      topics.push(item);
      writeTopics(topics);
      return sendJSON(res, 201, item);
    }

    // PUT /api/topics/:id
    if (req.method === 'PUT' && parts[0] === 'api' && parts[1] === 'topics' && parts[2]) {
      const body = await readBody(req);
      const topics = readTopics();
      const idx = topics.findIndex((t) => t.id === parts[2]);
      if (idx === -1) return sendJSON(res, 404, { message: '选题不存在' });
      const prev = topics[idx];
      topics[idx] = {
        ...prev,
        title: body.title !== undefined ? String(body.title).trim() : prev.title,
        platforms: Array.isArray(body.platforms) ? body.platforms : prev.platforms,
        category: body.category !== undefined ? String(body.category).trim() : prev.category,
        tags: Array.isArray(body.tags) ? body.tags : prev.tags,
        summary: body.summary !== undefined ? String(body.summary).trim() : prev.summary,
        angle: body.angle !== undefined ? String(body.angle).trim() : prev.angle,
        duration: body.duration !== undefined ? String(body.duration).trim() : prev.duration,
        difficulty: body.difficulty !== undefined ? String(body.difficulty).trim() : prev.difficulty,
        status: body.status || prev.status,
        author: body.author !== undefined ? String(body.author).trim() : prev.author
      };
      writeTopics(topics);
      return sendJSON(res, 200, topics[idx]);
    }

    // DELETE /api/topics/:id
    if (req.method === 'DELETE' && parts[0] === 'api' && parts[1] === 'topics' && parts[2]) {
      let topics = readTopics();
      const before = topics.length;
      topics = topics.filter((t) => t.id !== parts[2]);
      if (topics.length === before) return sendJSON(res, 404, { message: '选题不存在' });
      writeTopics(topics);
      return sendJSON(res, 200, { message: '已删除' });
    }

    // 静态页面
    if (parts[0] !== 'api') {
      return serveStatic(req, res);
    }

    sendJSON(res, 404, { message: '接口不存在' });
  } catch (err) {
    console.error('服务错误：', err.message);
    sendJSON(res, 500, { message: '服务器内部错误' });
  }
});

server.listen(PORT, () => {
  console.log(`视频选题库已启动：http://localhost:${PORT}`);
});
