import { describe, expect, test } from 'vitest';
import {
  ANNOUNCE_MAX,
  QUESTION_MAX,
  answerAnnouncement,
  askMeta,
  canSend,
  chatButtonLabel,
  chatButtonText,
  chatHintVisible,
  contextFor,
  counterText,
  errorMessage,
  failedLine,
  indexLine,
  nextRetryDelay,
  panelMode,
  quickQuestions,
  savedStarSource,
  isLongAnswer,
  relativeTime,
  shouldPollUnread,
  sourceCardModel,
  titleFrom,
  unavailableMessage,
  answerBlocks,
} from '../ui/chatLogic.js';

const planets = [
  { id: 'p1', name: '운동 기록', color_index: 2 },
  { id: 'p2', name: '읽은 것들', color_index: 3 },
];

describe('contextFor', () => {
  test('nothing open → empty context', () => {
    expect(contextFor({ inWorld: true, panelPlanetId: null, detailStarId: null, planets })).toEqual({});
  });
  test('panel open → planet id and name', () => {
    expect(contextFor({ inWorld: true, panelPlanetId: 'p1', detailStarId: null, planets })).toEqual({ planet_id: 'p1', planet_name: '운동 기록' });
  });
  test('detail open → planet and star', () => {
    expect(contextFor({ inWorld: true, panelPlanetId: 'p2', detailStarId: 's9', planets })).toEqual({
      planet_id: 'p2',
      planet_name: '읽은 것들',
      star_id: 's9',
    });
  });
  test('on the home there is no context', () => {
    expect(contextFor({ inWorld: false, panelPlanetId: 'p1', detailStarId: 's9', planets })).toEqual({});
  });
  test('unknown planet → no planet context', () => {
    expect(contextFor({ inWorld: true, panelPlanetId: 'gone', detailStarId: null, planets })).toEqual({});
  });
});

describe('quickQuestions', () => {
  test('three questions without a panel', () => {
    const q = quickQuestions({ inWorld: true, panelPlanetId: null, planets });
    expect(q).toHaveLength(3);
    expect(q.slice(0, 2)).toEqual(['오늘 띄운 별 요약해 줘', '이번 주 기록 정리해 줘']);
  });
  test('open panel → third asks about that planet', () => {
    expect(quickQuestions({ inWorld: true, panelPlanetId: 'p2', planets })[2]).toBe("'읽은 것들' 행성 요약해 줘");
  });
  test('no exclamation marks or banned words', () => {
    for (const s of quickQuestions({ inWorld: false, planets })) expect(s).not.toMatch(/[!]|보내기|전송|발사/);
  });
});

describe('indexLine', () => {
  const now = new Date(2026, 10, 13, 18, 0);
  test('done line with last time (today → time only)', () => {
    const at = new Date(2026, 10, 13, 15, 20).toISOString();
    expect(indexLine({ total: 132, done: 130, failed: 2, pending: 0, skipped: 0, indexing: false, last_indexed_at: at }, now)).toBe(
      '관제탑이 별 132개 중 130개를 읽었어요 · 오후 3:20',
    );
  });
  test('skipped stars are not counted', () => {
    expect(indexLine({ total: 10, done: 4, failed: 0, pending: 0, skipped: 6, indexing: false, last_indexed_at: null }, now)).toBe(
      '관제탑이 별 4개를 모두 읽었어요',
    );
  });
  test('another day shows the date', () => {
    const at = new Date(2026, 10, 12, 9, 5).toISOString();
    expect(indexLine({ total: 1, done: 1, failed: 0, pending: 0, skipped: 0, last_indexed_at: at }, now)).toBe(
      '관제탑이 별 1개를 모두 읽었어요 · 11.12 오전 9:05',
    );
  });
  test('indexing → progress', () => {
    expect(indexLine({ total: 132, done: 45, failed: 0, pending: 87, skipped: 0, indexing: true }, now)).toBe('읽는 중… 45 / 132');
  });
  test('thousands get separators', () => {
    expect(indexLine({ total: 1240, done: 45, failed: 0, pending: 0, skipped: 0, indexing: true }, now)).toBe('읽는 중… 45 / 1,240');
  });
  test('nothing to read yet', () => {
    expect(indexLine({ total: 3, done: 0, failed: 0, pending: 0, skipped: 3, indexing: false, last_indexed_at: null }, now)).toBe('관제탑이 읽을 별이 아직 없어요');
  });
  test('missing status → 미확인', () => {
    expect(indexLine(null, now)).toBe('읽은 기록을 확인하지 못했어요');
  });
  test('failedLine', () => {
    expect(failedLine({ failed: 2 })).toBe('읽지 못한 별 2개');
    expect(failedLine({ failed: 0 })).toBe('');
  });
});

describe('sourceCardModel', () => {
  test('live star', () => {
    const m = sourceCardModel(
      { star_id: 's1', exists: true, title: 'MCP가 뭐더라', planet_id: 'p1', created_at: new Date(2026, 10, 11).toISOString(), file_name: 'a.pdf' },
      planets,
      new Date(2026, 10, 20),
    );
    expect(m).toEqual({ title: 'MCP가 뭐더라', color: '#5ec8ff', date: '11.11', file: 'a.pdf', gone: false });
  });
  test('deleted star', () => {
    const m = sourceCardModel({ star_id: 's1', exists: false, title: null, planet_id: null, created_at: null, file_name: 'a.pdf' }, planets);
    expect(m.gone).toBe(true);
    expect(m.title).toBe('지워진 별');
    expect(m.date).toBe('');
  });
  test('untitled star and unknown planet', () => {
    const m = sourceCardModel({ star_id: 's1', exists: true, title: '', planet_id: 'x', created_at: null, file_name: null }, planets);
    expect(m.title).toBe('제목 없음');
    expect(m.color).toBe('#5b5480');
    expect(m.file).toBe('');
  });
});

describe('unavailableMessage', () => {
  test('ready with key → empty', () => {
    expect(unavailableMessage({ rag: { state: 'ready' }, key: true })).toBe('');
  });
  test('ready, key unknown → empty', () => {
    expect(unavailableMessage({ rag: { state: 'ready' }, key: null })).toBe('');
  });
  test('python missing', () => {
    expect(unavailableMessage({ rag: { state: 'missing', reason: 'not_installed' } })).toBe('지금은 관제탑을 쓸 수 없어요. 잠시 뒤에 다시 해 주세요');
  });
  test('key missing', () => {
    expect(unavailableMessage({ rag: { state: 'ready' }, key: false })).toBe('지금은 관제탑을 쓸 수 없어요. 잠시 뒤에 다시 해 주세요');
  });
  test('port in use', () => {
    expect(unavailableMessage({ rag: { state: 'crashed', reason: 'port_in_use' } })).toBe('지금은 관제탑을 쓸 수 없어요. 잠시 뒤에 다시 해 주세요');
  });
  test('starting, crashed, gave up, off all have copy', () => {
    for (const rag of [{ state: 'starting' }, { state: 'crashed', reason: 'exited' }, { state: 'crashed', reason: 'too_many_restarts' }, { state: 'off' }, {}]) {
      const s = unavailableMessage({ rag });
      expect(s).not.toBe('');
      expect(s).not.toMatch(/!/);
    }
    expect(unavailableMessage({ rag: { state: 'starting' } })).toMatch(/준비하는 중/);
    expect(unavailableMessage({ rag: { state: 'crashed', reason: 'exited' } })).toMatch(/다시 준비하는 중/);
    // 사용자가 고칠 수 없는 까닭은 모두 같은 한 줄이고, 운영자 말(서버 · 포트 · 키 · README)이 없다
    for (const rag of [{ state: 'crashed', reason: 'too_many_restarts' }, { state: 'off' }]) expect(unavailableMessage({ rag })).toBe('지금은 관제탑을 쓸 수 없어요. 잠시 뒤에 다시 해 주세요');
    for (const rag of [{ state: 'missing' }, { state: 'starting' }, { state: 'crashed', reason: 'exited' }, { state: 'crashed', reason: 'port_in_use' }, { state: 'off' }, {}]) {
      expect(unavailableMessage({ rag })).not.toMatch(/서버|포트|키|README|spaceLog|OpenAI/);
    }
  });
  test('no status at all → unknown copy', () => {
    expect(unavailableMessage(null)).not.toBe('');
  });
});

describe('canSend', () => {
  const ok = { text: '오늘 뭐 했지', composing: false, busy: false, enabled: true };
  test('normal', () => expect(canSend(ok)).toBe(true));
  test('blank', () => expect(canSend({ ...ok, text: '  \n ' })).toBe(false));
  test('composing', () => expect(canSend({ ...ok, composing: true })).toBe(false));
  test('busy', () => expect(canSend({ ...ok, busy: true })).toBe(false));
  test('disabled', () => expect(canSend({ ...ok, enabled: false })).toBe(false));
  test('length limit counts code points', () => {
    expect(canSend({ ...ok, text: '가'.repeat(QUESTION_MAX) })).toBe(true);
    expect(canSend({ ...ok, text: '가'.repeat(QUESTION_MAX + 1) })).toBe(false);
    expect(canSend({ ...ok, text: '😀'.repeat(QUESTION_MAX) })).toBe(true);
  });
});

describe('counterText', () => {
  test('hidden far from the limit', () => expect(counterText('가'.repeat(100))).toBe(''));
  test('shown near the limit', () => expect(counterText('가'.repeat(1850))).toBe('1,850/2,000'));
});

describe('titleFrom', () => {
  test('first 30 characters, whitespace collapsed', () => {
    expect(titleFrom('  오늘   띄운\n별 ')).toBe('오늘 띄운 별');
    expect(titleFrom('가'.repeat(40))).toBe('가'.repeat(30));
  });
  test('empty → 새 대화', () => expect(titleFrom('   ')).toBe('새 대화'));
});

describe('relativeTime', () => {
  const now = new Date(2026, 10, 13, 12, 0);
  const ago = (ms) => new Date(now.getTime() - ms).toISOString();
  test('just now', () => expect(relativeTime(ago(20_000), now)).toBe('방금'));
  test('minutes', () => expect(relativeTime(ago(5 * 60_000), now)).toBe('5분 전'));
  test('hours', () => expect(relativeTime(ago(3 * 3600_000), now)).toBe('3시간 전'));
  test('yesterday', () => expect(relativeTime(new Date(2026, 10, 12, 23, 0).toISOString(), new Date(2026, 10, 13, 9, 0))).toBe('어제'));
  test('days', () => expect(relativeTime(new Date(2026, 10, 9, 12, 0).toISOString(), now)).toBe('4일 전'));
  test('older → date', () => expect(relativeTime(new Date(2026, 9, 1).toISOString(), now)).toBe('10.01'));
  test('another year', () => expect(relativeTime(new Date(2025, 9, 1).toISOString(), now)).toBe('25.10.01'));
  test('bad → 미확인', () => expect(relativeTime('nope', now)).toBe('미확인'));
});

describe('errorMessage', () => {
  test('every server code has copy without ! or apology', () => {
    for (const code of ['rag_unavailable', 'key_missing', 'openai_error', 'too_broad', 'bad_request', 'interrupted', 'internal', 'busy', 'chat_off']) {
      const s = errorMessage(code);
      expect(s).toBeTruthy();
      expect(s).not.toMatch(/!|죄송|보내기|전송|발사/);
    }
  });
  test('busy', () => expect(errorMessage('busy')).toBe('앞의 답을 만드는 중이에요'));
  test('unknown → internal', () => expect(errorMessage('weird')).toBe(errorMessage('internal')));
});

describe('askMeta', () => {
  test('local date and offset', () => {
    const d = new Date(2026, 0, 5, 1, 2);
    expect(askMeta(d)).toEqual({ today: '2026-01-05', tz_offset_min: -d.getTimezoneOffset() });
  });
});

describe('panelMode', () => {
  const ready = { rag: { state: 'ready' }, key: true };
  test('not consented → consent, whatever else', () => {
    expect(panelMode({ consented: false, enabled: false, ...ready })).toBe('consent');
    expect(panelMode({})).toBe('consent');
  });
  test('consented but off → off (tabs stay)', () => {
    expect(panelMode({ consented: true, enabled: false, ...ready })).toBe('off');
    expect(panelMode({ consented: true, enabled: false, rag: { state: 'missing' } })).toBe('off');
  });
  test('on but not usable → unavailable', () => {
    expect(panelMode({ consented: true, enabled: true, rag: { state: 'starting' }, key: null })).toBe('unavailable');
    expect(panelMode({ consented: true, enabled: true, rag: { state: 'ready' }, key: false })).toBe('unavailable');
  });
  test('on and usable → ready (unknown key does not block)', () => {
    expect(panelMode({ consented: true, enabled: true, ...ready })).toBe('ready');
    expect(panelMode({ consented: true, enabled: true, rag: { state: 'ready' }, key: null })).toBe('ready');
  });
});

describe('shouldPollUnread', () => {
  const settings = { consented: true, enabled: true, rag: { state: 'ready' }, key: true };
  test('only when ready, visible and online', () => {
    expect(shouldPollUnread({ settings, hidden: false, offline: false })).toBe(true);
    expect(shouldPollUnread({ settings: null })).toBe(false);
    expect(shouldPollUnread({ settings: { ...settings, consented: false } })).toBe(false);
    expect(shouldPollUnread({ settings: { ...settings, enabled: false } })).toBe(false);
    expect(shouldPollUnread({ settings: { ...settings, rag: { state: 'crashed' } } })).toBe(false);
    expect(shouldPollUnread({ settings, hidden: true })).toBe(false);
    expect(shouldPollUnread({ settings, offline: true })).toBe(false);
  });
});

describe('nextRetryDelay', () => {
  test('3 s → 10 s → 30 s, then stays at 30 s', () => {
    expect([0, 1, 2, 3, 10].map(nextRetryDelay)).toEqual([3000, 10000, 30000, 30000, 30000]);
  });
  test('bad input counts as no failures', () => {
    expect(nextRetryDelay(undefined)).toBe(3000);
    expect(nextRetryDelay(-2)).toBe(3000);
  });
});

describe('chatButtonLabel', () => {
  test('closed', () => {
    expect(chatButtonLabel({ open: false })).toBe('관제탑 열기');
    expect(chatButtonLabel({ open: false, unread: true })).toBe('관제탑 열기, 읽지 않은 답 있음');
  });
  test('open in front / behind the planet panel', () => {
    expect(chatButtonLabel({ open: true, unread: true })).toBe('관제탑 닫기');
    expect(chatButtonLabel({ open: true, behind: true })).toBe('관제탑 앞으로 가져오기');
  });
});

describe('chatButtonText (the word on the button)', () => {
  test('closed: 관제탑, open: 닫기, open behind the planet panel: 관제탑', () => {
    expect(chatButtonText({ open: false })).toBe('관제탑');
    expect(chatButtonText({ open: true })).toBe('닫기');
    expect(chatButtonText({ open: true, behind: true })).toBe('관제탑');
    expect(chatButtonText()).toBe('관제탑');
  });
});

describe('chatHintVisible (first-time bubble over the button)', () => {
  const base = { inWorld: true, total: 3, open: false, dismissed: false, offline: false };
  test('in the world with at least one star, until dismissed', () => {
    expect(chatHintVisible(base)).toBe(true);
    expect(chatHintVisible({ ...base, dismissed: true })).toBe(false);
  });
  test('not on the home screen, not while the chat window is open, not while offline', () => {
    expect(chatHintVisible({ ...base, inWorld: false })).toBe(false);
    expect(chatHintVisible({ ...base, open: true })).toBe(false);
    expect(chatHintVisible({ ...base, offline: true })).toBe(false);
  });
  test('an empty universe shows the 기록하기 bubble instead', () => {
    expect(chatHintVisible({ ...base, total: 0 })).toBe(false);
    expect(chatHintVisible({ ...base, total: undefined })).toBe(false);
    expect(chatHintVisible()).toBe(false);
  });
});

describe('savedStarSource (별로 저장한 답 → 띄운 별로 날아가기)', () => {
  test('a linked star becomes a source the planet panel can fly to', () => {
    expect(savedStarSource({ saved_star: { id: 's1', planet_id: 'p1', created_at: '2026-11-25T00:00:00.000Z' } })).toEqual({
      exists: true,
      star_id: 's1',
      planet_id: 'p1',
      created_at: '2026-11-25T00:00:00.000Z',
    });
  });
  test('not saved yet, or the star was deleted (server sends null) → null', () => {
    expect(savedStarSource({ saved_star: null })).toBeNull();
    expect(savedStarSource({})).toBeNull();
    expect(savedStarSource(undefined)).toBeNull();
    expect(savedStarSource({ saved_star: { id: 's1' } })).toBeNull(); // 행성을 모르면 날아갈 수 없다
  });
});

describe('answerAnnouncement', () => {
  test('stopped and failed', () => {
    expect(answerAnnouncement({ status: 'stopped', content: '반쯤' })).toBe('답을 멈췄어요');
    expect(answerAnnouncement({ status: 'failed', error: 'openai_error' })).toBe(errorMessage('openai_error'));
  });
  test('done: whitespace folded, cut at ANNOUNCE_MAX code points', () => {
    expect(answerAnnouncement({ status: 'done', content: ' 첫 줄\n\n둘째 ' })).toBe('첫 줄 둘째');
    const long = '가'.repeat(ANNOUNCE_MAX + 5);
    expect(answerAnnouncement({ status: 'done', content: long })).toBe(`${'가'.repeat(ANNOUNCE_MAX)}…`);
    expect(answerAnnouncement({ status: 'done', content: '' })).toBe('기록에서 찾지 못했어요.');
  });
});

describe('isLongAnswer', () => {
  test('short answer → no', () => expect(isLongAnswer('짧은 답이에요.')).toBe(false));
  test('empty → no', () => expect(isLongAnswer('  ')).toBe(false));
  test('600 chars → yes', () => expect(isLongAnswer('가'.repeat(600))).toBe(true));
  test('599 chars → no', () => expect(isLongAnswer('가'.repeat(599))).toBe(false));
  test('12 lines → yes', () => expect(isLongAnswer(Array.from({ length: 12 }, (_, i) => `${i + 1}. 항목`).join('\n'))).toBe(true));
  test('11 lines → no', () => expect(isLongAnswer(Array.from({ length: 11 }, (_, i) => `${i + 1}. 항목`).join('\n'))).toBe(false));
});

describe('answerBlocks: 답 글의 소제목 · 목록 · 문단', () => {
  test('번호 소제목 · 라벨 목록 · 문단으로 나눈다', () => {
    const text = '정리했어요.\n\n1. 수업 개요\n- 기간: 3주\n- 방식: 오전 이론\n\n2. 주차별로 배운 것\n- 1주차: Flask\n그 뒤로 이어진 문단이에요.';
    expect(answerBlocks(text)).toEqual([
      { type: 'p', text: '정리했어요.' },
      { type: 'h', text: '1. 수업 개요' },
      { type: 'ul', items: [{ label: '기간:', text: ' 3주' }, { label: '방식:', text: ' 오전 이론' }] },
      { type: 'h', text: '2. 주차별로 배운 것' },
      { type: 'ul', items: [{ label: '1주차:', text: ' Flask' }] },
      { type: 'p', text: '그 뒤로 이어진 문단이에요.' },
    ]);
  });
  test('마침표로 끝나거나 긴 번호 줄은 소제목이 아니라 문단이다', () => {
    expect(answerBlocks('1. 파이썬을 복습했어요.')).toEqual([{ type: 'p', text: '1. 파이썬을 복습했어요.' }]);
    const long = '1. 이 줄은 소제목이라고 하기에는 너무 길어서 삼십 자를 훌쩍 넘는 줄';
    expect(answerBlocks(long)[0].type).toBe('p');
  });
  test('라벨은 짧고 ":" 뒤가 띄어쓰기일 때만(주소 · 긴 문장은 라벨이 아니다)', () => {
    expect(answerBlocks('- https://example.com 링크')[0].items[0]).toEqual({ label: '', text: 'https://example.com 링크' });
    expect(answerBlocks('- 이 문장은 라벨이라고 보기에는 너무 길어요: 내용')[0].items[0].label).toBe('');
    expect(answerBlocks('- 메모:')[0].items[0]).toEqual({ label: '메모:', text: '' });
  });
  test('이어진 줄은 한 문단(줄바꿈 유지), 빈 줄은 끊는다 · 빈 글은 빈 목록', () => {
    expect(answerBlocks('첫 줄\n둘째 줄\n\n셋째')).toEqual([{ type: 'p', text: '첫 줄\n둘째 줄' }, { type: 'p', text: '셋째' }]);
    expect(answerBlocks('')).toEqual([]);
    expect(answerBlocks(null)).toEqual([]);
  });
  test('번호 목록(":"가 있거나 번호 줄이 이어지면)은 소제목이 아니다', () => {
    expect(answerBlocks('1. 읽기: 글로 바꾸기\n2. 자르기: 500자')).toEqual([{ type: 'p', text: '1. 읽기: 글로 바꾸기\n2. 자르기: 500자' }]);
    expect(answerBlocks('1. 개인 기록 검색 챗봇\n2. 강의 자료 요약기')[0].type).toBe('p');
    expect(answerBlocks('1. 과정에 대한 생각\n- 좋았어요')[0]).toEqual({ type: 'h', text: '1. 과정에 대한 생각' });
  });
  test('HTML처럼 보이는 글도 글자 그대로 둔다(그리는 쪽이 textContent로 넣는다)', () => {
    expect(answerBlocks('<b>굵게</b>')).toEqual([{ type: 'p', text: '<b>굵게</b>' }]);
  });
});
