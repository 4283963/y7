import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as Diff from 'diff';
import { api } from '../api/client.js';

const MAX_DIFF_CHARS = 200000;
const MAX_RENDER_LINES = 5000;
const MAJOR_CHANGE_THRESHOLD = 50;

function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n');
}

function renderDiffParts(parts) {
  return parts.map((part, idx) => {
    let cls = 'whitespace-pre-wrap break-all';
    if (part.added) cls += ' bg-green-100 text-green-800';
    else if (part.removed) cls += ' bg-red-100 text-red-800 line-through';
    return (
      <span key={idx} className={cls}>
        {part.value}
      </span>
    );
  });
}

function splitIntoLines(parts) {
  const lines = [[]];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const segments = part.value.split('\n');
    for (let j = 0; j < segments.length; j++) {
      const seg = segments[j];
      if (seg.length > 0) {
        lines[lines.length - 1].push({ ...part, value: seg });
      }
      if (j < segments.length - 1) {
        lines.push([]);
      }
    }
  }
  return lines;
}

function computeRowStats(leftLine, rightLine) {
  let removedChars = 0;
  let addedChars = 0;
  for (const part of leftLine) {
    if (part.removed) removedChars += part.value.length;
  }
  for (const part of rightLine) {
    if (part.added) addedChars += part.value.length;
  }
  return {
    removedChars,
    addedChars,
    isMajor: removedChars + addedChars > MAJOR_CHANGE_THRESHOLD,
  };
}

function DiffView({ oldText, newText, majorChangesOnly }) {
  const cleanOld = useMemo(() => stripHtml(oldText || ''), [oldText]);
  const cleanNew = useMemo(() => stripHtml(newText || ''), [newText]);

  const { leftLines, rightLines, rowStats, truncated, charCount, majorCount, totalRows } = useMemo(() => {
    const totalChars = cleanOld.length + cleanNew.length;
    let parts;

    if (totalChars > MAX_DIFF_CHARS) {
      parts = Diff.diffLines(cleanOld, cleanNew);
    } else {
      parts = Diff.diffWords(cleanOld, cleanNew);
    }

    const leftParts = parts.filter((p) => !p.added);
    const rightParts = parts.filter((p) => !p.removed);

    let leftLines = splitIntoLines(leftParts);
    let rightLines = splitIntoLines(rightParts);

    let truncated = false;
    if (leftLines.length > MAX_RENDER_LINES || rightLines.length > MAX_RENDER_LINES) {
      leftLines = leftLines.slice(0, MAX_RENDER_LINES);
      rightLines = rightLines.slice(0, MAX_RENDER_LINES);
      truncated = true;
    }

    const maxLines = Math.max(leftLines.length, rightLines.length);
    const rowStats = [];
    let majorCount = 0;
    for (let i = 0; i < maxLines; i++) {
      const left = leftLines[i] || [];
      const right = rightLines[i] || [];
      const stats = computeRowStats(left, right);
      if (stats.isMajor) majorCount++;
      rowStats.push(stats);
    }

    return { leftLines, rightLines, rowStats, truncated, charCount: totalChars, majorCount, totalRows: maxLines };
  }, [cleanOld, cleanNew]);

  const maxLines = Math.max(leftLines.length, rightLines.length);

  const visibleRows = useMemo(() => {
    if (!majorChangesOnly) {
      return rowStats.map((_, i) => i);
    }
    const visible = new Set();
    for (let i = 0; i < maxLines; i++) {
      if (rowStats[i].isMajor) {
        if (i > 0) visible.add(i - 1);
        visible.add(i);
        if (i < maxLines - 1) visible.add(i + 1);
      }
    }
    return Array.from(visible).sort((a, b) => a - b);
  }, [majorChangesOnly, rowStats, maxLines]);

  const rows = visibleRows.map((i) => {
    const left = leftLines[i] || [];
    const right = rightLines[i] || [];
    const stats = rowStats[i];
    const rowCls = stats.isMajor
      ? 'align-top border-l-4 border-amber-400 bg-amber-50/40'
      : 'align-top';
    return (
      <tr key={i} className={rowCls}>
        <td className="w-10 text-right pr-2 text-slate-400 text-xs select-none">
          {left.length > 0 ? i + 1 : ''}
        </td>
        <td className="pr-4 border-r border-slate-200 font-mono text-sm leading-6">
          {left.length > 0 ? renderDiffParts(left) : <span>&nbsp;</span>}
        </td>
        <td className="w-10 text-right pr-2 text-slate-400 text-xs select-none">
          {right.length > 0 ? i + 1 : ''}
        </td>
        <td className="font-mono text-sm leading-6">
          {right.length > 0 ? renderDiffParts(right) : <span>&nbsp;</span>}
        </td>
      </tr>
    );
  });

  return (
    <div>
      {truncated && (
        <div className="mb-3 p-3 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md">
          文本过长，仅显示前 {MAX_RENDER_LINES} 行差异。完整内容请导出后查看。
        </div>
      )}
      {charCount > MAX_DIFF_CHARS && (
        <div className="mb-3 p-3 bg-blue-50 border border-blue-200 text-blue-800 text-sm rounded-md">
          文本较长，已切换为按行对比模式（共 {charCount.toLocaleString()} 字符）。
        </div>
      )}
      {majorChangesOnly && majorCount === 0 && (
        <div className="mb-3 p-3 bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-md">
          没有发现超过 {MAJOR_CHANGE_THRESHOLD} 字的大改动，两个版本基本一致。
        </div>
      )}
      {majorChangesOnly && majorCount > 0 && (
        <div className="mb-3 p-3 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-md">
          共 {majorCount} 处大改动（每处改动字 &gt; {MAJOR_CHANGE_THRESHOLD}），已高亮并附带前后 1 行上下文。
          当前显示 {visibleRows.length} / {totalRows} 行。
        </div>
      )}
      <div className="overflow-auto border rounded-md bg-white max-h-[70vh]">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-slate-100">
            <tr className="text-slate-600 text-xs">
              <th className="w-10 pr-2 text-right font-medium"></th>
              <th className="pr-4 text-left font-medium border-r border-slate-200 py-2 pl-2">
                旧版本
              </th>
              <th className="w-10 pr-2 text-right font-medium"></th>
              <th className="text-left font-medium py-2 pl-2">新版本</th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </div>
    </div>
  );
}

export default function ComparePage() {
  const { id } = useParams();
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');
  const [majorChangesOnly, setMajorChangesOnly] = useState(false);

  useEffect(() => {
    api
      .listVersions(id)
      .then((vs) => {
        const sorted = [...vs].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setVersions(sorted);
        if (sorted.length >= 2) {
          setRightId(String(sorted[0].id));
          setLeftId(String(sorted[1].id));
        } else if (sorted.length === 1) {
          setLeftId(String(sorted[0].id));
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const selectedLeft = versions.find((v) => String(v.id) === leftId);
  const selectedRight = versions.find((v) => String(v.id) === rightId);

  const leftImages = selectedLeft?.images || [];
  const rightImages = selectedRight?.images || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">版本对比</h1>
          <p className="text-slate-500 text-sm mt-1">
            选择两个历史版本，并排查看文字改动（
            <span className="bg-red-100 text-red-800 px-1">红色=删除</span>
            <span className="mx-1">·</span>
            <span className="bg-green-100 text-green-800 px-1">绿色=新增</span>
            ）。
          </p>
        </div>
        <Link
          to={`/editor/${id}`}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-md"
        >
          返回编辑器
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-md mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-slate-500">加载中...</div>
      ) : versions.length < 2 ? (
        <div className="bg-white border rounded-md p-8 text-center text-slate-500">
          至少需要两个版本才能进行对比。当前只有 {versions.length} 个版本。
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-white border rounded-md p-4 shadow-sm">
              <label className="block text-sm font-medium mb-2">旧版本</label>
              <select
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="w-full border rounded px-3 py-2 text-sm"
              >
                <option value="">请选择...</option>
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    #{v.id} · {v.createdAt}
                  </option>
                ))}
              </select>
            </div>
            <div className="bg-white border rounded-md p-4 shadow-sm">
              <label className="block text-sm font-medium mb-2">新版本</label>
              <select
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="w-full border rounded px-3 py-2 text-sm"
              >
                <option value="">请选择...</option>
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    #{v.id} · {v.createdAt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white border rounded-md px-4 py-3 mb-6 flex items-center gap-3 shadow-sm">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={majorChangesOnly}
                onChange={(e) => setMajorChangesOnly(e.target.checked)}
                className="w-4 h-4 accent-amber-500"
              />
              <span className="text-sm font-medium text-slate-700">只看大改动</span>
            </label>
            <span className="text-xs text-slate-500">
              仅显示整段重写或删除超过 {MAJOR_CHANGE_THRESHOLD} 字的段落，并附带前后 1 行上下文
            </span>
          </div>

          {selectedLeft && selectedRight && (
            <>
              <DiffView
                oldText={selectedLeft.content}
                newText={selectedRight.content}
                majorChangesOnly={majorChangesOnly}
              />

              {(leftImages.length > 0 || rightImages.length > 0) && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold mb-4">图片对比</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="text-sm text-slate-500 mb-2">
                        旧版本（{leftImages.length} 张）
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {leftImages.map((img, i) => (
                          <a
                            key={i}
                            href={img.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block border rounded overflow-hidden hover:shadow"
                          >
                            <img
                              src={img.url}
                              alt={img.caption || ''}
                              className="w-full h-32 object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                            {img.caption && (
                              <div className="text-xs text-slate-500 px-2 py-1 truncate">
                                {img.caption}
                              </div>
                            )}
                          </a>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-500 mb-2">
                        新版本（{rightImages.length} 张）
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {rightImages.map((img, i) => (
                          <a
                            key={i}
                            href={img.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block border rounded overflow-hidden hover:shadow"
                          >
                            <img
                              src={img.url}
                              alt={img.caption || ''}
                              className="w-full h-32 object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                            {img.caption && (
                              <div className="text-xs text-slate-500 px-2 py-1 truncate">
                                {img.caption}
                              </div>
                            )}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
