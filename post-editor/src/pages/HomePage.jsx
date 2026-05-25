import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function HomePage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .listArticles()
      .then(setArticles)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">我的文章</h1>
          <p className="text-slate-500 text-sm mt-1">
            选择一篇文章进入编辑器，或进入版本对比页面查看历史修改。
          </p>
        </div>
        <Link
          to="/editor"
          className="px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-700"
        >
          新建文章
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-slate-500">加载中...</div>
      ) : articles.length === 0 ? (
        <div className="bg-white border rounded-md p-8 text-center text-slate-500">
          还没有文章，点击右上角「新建文章」开始创作。
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((a) => (
            <div
              key={a.id}
              className="bg-white border rounded-md p-5 shadow-sm hover:shadow transition"
            >
              <h2 className="font-semibold text-lg mb-2">{a.title}</h2>
              <div className="text-xs text-slate-500 mb-3">
                共 {a.versionCount} 个版本 · 最后更新 {a.updatedAt}
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/editor/${a.id}`}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-md text-sm"
                >
                  编辑
                </Link>
                {a.versionCount >= 2 && (
                  <Link
                    to={`/compare/${a.id}`}
                    className="px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-500 rounded-md text-sm"
                  >
                    版本对比
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
