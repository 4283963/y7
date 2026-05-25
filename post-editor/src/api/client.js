const BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(BASE + url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    let msg = `请求失败: ${res.status}`;
    try {
      const data = await res.json();
      if (data && data.message) msg = data.message;
    } catch (_) {}
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  listArticles: () => request('/articles'),
  getArticle: (id) => request(`/articles/${id}`),
  createArticle: (payload) =>
    request('/articles', { method: 'POST', body: JSON.stringify(payload) }),
  addVersion: (articleId, payload) =>
    request(`/articles/${articleId}/versions`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  listVersions: (articleId) => request(`/articles/${articleId}/versions`),
  getVersion: (versionId) => request(`/articles/versions/${versionId}`),
};
