// Khung "Vấn đề" đầu mỗi tab: phòng đang có vấn đề gì (R0 → kịch bản hiện tại), kèm nhận xét nguyên văn của game.
import { useState } from 'preact/hooks';
import type { Round0Data } from '../data/types';
import type { Results } from '../model/types';
import { buildIssues, gameComments, type IssueDept } from '../model/issues';
import { Card } from './components';
import { withSkuNames } from './dataset';

const ICON = { critical: '⛔', warn: '⚠' } as const;

export function IssuesPanel({ data, res, baseRes, dept }: { data: Round0Data; res: Results; baseRes: Results; dept: IssueDept }) {
  const [showFixed, setShowFixed] = useState(true);
  const all = buildIssues(data, res, baseRes).filter((i) => i.dept === dept);
  const open = all.filter((i) => !i.resolved);
  const fixed = all.filter((i) => i.resolved);
  const comments = gameComments(data, dept);
  const title = `Vấn đề ${dept} (${open.length} đang có${fixed.length ? ` · ${fixed.length} đã xử lý` : ''})`;
  return (
    <Card title={title} alert={open.some((i) => i.severity === 'critical')}>
      {comments.length > 0 && <div class="issue-game">{comments.map((c) => <div>💬 Game: “{withSkuNames(c)}”</div>)}</div>}
      {all.length === 0 ? <p class="muted">Không có vấn đề theo ngưỡng của app.</p> : (
        <div class="warns">
          {open.map((i) => (
            <div class={`warn warn-${i.severity}`}>
              <div class="w-head"><span class="w-icon">{ICON[i.severity]}</span><b>{withSkuNames(i.title)}</b>{!i.atR0 && <span class="badge-new">mới do kịch bản</span>}</div>
              <div class="w-detail"><b>Hiện tại:</b> {withSkuNames(i.now)}{i.atR0 && i.now !== i.r0 && <> · <span class="muted">R0: {withSkuNames(i.r0)}</span></>}</div>
              <div class="w-detail muted small-text">{i.why}</div>
            </div>
          ))}
          {fixed.length > 0 && (
            <>
              <button class="btn small" onClick={() => setShowFixed(!showFixed)}>{showFixed ? 'Ẩn' : 'Hiện'} {fixed.length} vấn đề đã xử lý</button>
              {showFixed && fixed.map((i) => (
                <div class="warn warn-ok">
                  <div class="w-head"><span class="w-icon">✅</span><b>{withSkuNames(i.title)}</b></div>
                  <div class="w-detail">R0: {withSkuNames(i.r0)} → <b class="good">{withSkuNames(i.now)}</b></div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
      <p class="muted small-text">Ngưỡng là của app để lọc vấn đề đáng chú ý, không phải luật game. Số R0 = sheet; số hiện tại = model (có phần ước lượng).</p>
    </Card>
  );
}
