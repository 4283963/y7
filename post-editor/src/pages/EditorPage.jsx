import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [summary, setSummary] = useState('');
  const [images, setImages] = useState([]);
  const [newImage, setNewImage] = useState({ url: '', caption: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [versions, setVersions] = useState([]);

  const isEditing = Boolean(id);

  useEffect(() => {
    if (!isEditing) return;
    api
      .getArticle(id)
      .then((a) => setTitle(a.title))
      .catch((e) => setMessage({ type: 'error', text: e.message }));
    api
      .listVersions(id)
      .then((vs) => {
        setVersions(vs);
        if (vs.length > 0) {
          const latest = vs[0];
          setContent(latest.content || '');
          setSummary(latest.summary || '');
          setImages(latest.images || []);
        }
      })
      .catch((e) => setMessage({ type: 'error', text: e.message }));
  }, [id, isEditing]);

  function addImage() {
    if (!newImage.url.trim()) return;
    setImages([
      ...images,
      { url: newImage.url.trim(), caption: newImage.caption.trim(), position: images.length },
    ]);
    setNewImage({ url: '', caption: '' });
  }

  function removeImage(index) {
    setImages(images.filter((_, i) => i !== index));
  }

  async function handleSave() {
    if (!title.trim()) {
      setMessage({ type: 'error', text: '请填写文章标题' });
      return;
    }
    setSaving(true);
    setMessage(null);
    const payload = {
      title: title.trim(),
      content,
      summary: summary.trim() || null,
      images,
    };
    try {
      if (isEditing) {
        const v = await api.addVersion(id, payload);
        setVersions([v, ...versions]);
        setMessage({ type: 'success', text: `已保存为新版本 #${v.id}` });
      } else {
        const a = await api.createArticle(payload);
        setMessage({ type: 'success', text: '文章已创建' });
        navigate(`/editor/${a.id}`, { replace: true });
      }
    } catch (e) {
      setMessage({ type: 'error', text: e.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">
            {isEditing ? '编辑文章' : '新建文章'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            每次保存都会生成一个新的历史版本，可在「版本对比」页面查看差异。
          </p>
        </div>
        {isEditing && (
          <Link
            to={`/compare/${id}`}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-500"
          >
            版本对比
          </Link>
        )}
      </div>

      {message && (
        <div
          className={
            'mb-4 p-3 rounded-md border ' +
            (message.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-green-50 border-green-200 text-green-700')
          }
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border rounded-md p-6 shadow-sm">
          <label className="block text-sm font-medium mb-1">标题</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-slate-400"
            placeholder="给你的文章起个标题"
          />

          <label className="block text-sm font-medium mb-1">摘要</label>
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full border rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-slate-400"
            placeholder="可选"
          />

          <label className="block text-sm font-medium mb-1">正文</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={18}
            className="w-full border rounded-md px-3 py-2 mb-4 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            placeholder="在这里写文章正文..."
          />

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-700 disabled:opacity-50"
            >
              {saving ? '保存中...' : isEditing ? '保存新版本' : '创建文章'}
            </button>
            <Link
              to="/"
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-md"
            >
              返回
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border rounded-md p-6 shadow-sm">
            <h3 className="font-semibold mb-3">图片链接</h3>
            <div className="space-y-2 mb-3">
              {images.length === 0 && (
                <div className="text-sm text-slate-500">还没有添加图片</div>
              )}
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between border rounded px-2 py-1.5 text-sm"
                >
                  <div className="truncate mr-2">
                    <div className="truncate font-mono text-xs">{img.url}</div>
                    {img.caption && (
                      <div className="text-slate-500 text-xs truncate">
                        {img.caption}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => removeImage(idx)}
                    className="text-red-500 hover:text-red-700 text-xs"
                  >
                    删除
                  </button>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <input
                type="text"
                value={newImage.url}
                onChange={(e) => setNewImage({ ...newImage, url: e.target.value })}
                placeholder="图片 URL"
                className="w-full border rounded px-2 py-1 text-sm"
              />
              <input
                type="text"
                value={newImage.caption}
                onChange={(e) =>
                  setNewImage({ ...newImage, caption: e.target.value })
                }
                placeholder="图片说明（可选）"
                className="w-full border rounded px-2 py-1 text-sm"
              />
              <button
                onClick={addImage}
                className="w-full px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-sm"
              >
                添加图片
              </button>
            </div>
          </div>

          {isEditing && (
            <div className="bg-white border rounded-md p-6 shadow-sm">
              <h3 className="font-semibold mb-3">历史版本</h3>
              {versions.length === 0 ? (
                <div className="text-sm text-slate-500">暂无版本记录</div>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {versions.map((v, i) => (
                    <li
                      key={v.id}
                      className="flex justify-between text-slate-600"
                    >
                      <span>
                        {i === 0 ? '📌 最新' : `#${v.id}`}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {v.createdAt}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
