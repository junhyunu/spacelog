import { describe, expect, test } from 'vitest';
import {
  TRASH_DAYS,
  daysLeft,
  emptyCopy,
  purgeCopy,
  purgedToast,
  restoredToast,
  trashButtonLabel,
  trashManyCopy,
  trashSubLine,
  trashedToast,
} from '../ui/trashLogic.js';

const NOW = Date.parse('2026-11-30T12:00:00.000Z');
const inDays = (d) => new Date(NOW + d * 86400000).toISOString();

describe('days left', () => {
  test('rounds up, never below zero, falls back to 30 on a bad date', () => {
    expect(TRASH_DAYS).toBe(30);
    expect(daysLeft(inDays(12), NOW)).toBe(12);
    expect(daysLeft(inDays(11.2), NOW)).toBe(12);
    expect(daysLeft(inDays(-1), NOW)).toBe(0);
    expect(daysLeft('nope', NOW)).toBe(30);
  });
  test('sub line: old planet name and when it goes', () => {
    expect(trashSubLine({ deleted_from: '공부', purge_at: inDays(12) }, NOW)).toBe("원래 '공부' · 12일 뒤 사라져요");
    expect(trashSubLine({ deleted_from: null, purge_at: inDays(0.2) }, NOW)).toBe('1일 뒤 사라져요');
    expect(trashSubLine({ deleted_from: '공부', purge_at: inDays(-0.1) }, NOW)).toBe("원래 '공부' · 오늘 사라져요");
  });
});

describe('toasts', () => {
  test('moved to the trash', () => {
    expect(trashedToast(1)).toBe('휴지통으로 옮겼어요');
    expect(trashedToast(1200)).toBe('1,200개를 휴지통으로 옮겼어요');
    expect(trashedToast(0)).toBe('그 별은 이미 지워졌어요');
  });
  test('restored, with the ones that went to 미분류', () => {
    expect(restoredToast({ restored: 1, unsorted: 0 })).toBe('되살렸어요');
    expect(restoredToast({ restored: 3, unsorted: 0 })).toBe('3개를 되살렸어요');
    expect(restoredToast({ restored: 1, unsorted: 1 })).toBe("원래 행성이 없어서 '미분류'로 되살렸어요");
    expect(restoredToast({ restored: 3, unsorted: 2 })).toBe("3개를 되살렸어요. 원래 행성이 없는 2개는 '미분류'로 갔어요");
    expect(restoredToast({ restored: 0 })).toBe('그 별은 휴지통에 없어요');
  });
  test('purged', () => {
    expect(purgedToast(1)).toBe('영구 삭제했어요');
    expect(purgedToast(4)).toBe('4개를 영구 삭제했어요');
    expect(purgedToast(0)).toBe('그 별은 이미 사라졌어요');
    expect(purgedToast(9, { all: true })).toBe('휴지통을 비웠어요');
  });
});

describe('confirm copy', () => {
  test('only permanent deletes say it cannot be undone (pink)', () => {
    const one = purgeCopy([{ title: '과제', attachments: [{ kind: 'file' }, { kind: 'link' }, { kind: 'image' }] }]);
    expect(one).toEqual({
      title: "'과제'을(를) 영구 삭제할까요?",
      desc: '첨부 파일 2개의 보관함 복사본도 함께 지워져요. 되돌릴 수 없어요.',
      confirmLabel: '영구 삭제',
      confirmKind: 'pink',
    });
    expect(purgeCopy([{ title: '' }, { title: 'b', attachments: [] }])).toEqual({
      title: '2개를 영구 삭제할까요?',
      desc: '되돌릴 수 없어요.',
      confirmLabel: '2개 영구 삭제',
      confirmKind: 'pink',
    });
    expect(emptyCopy(7)).toEqual({ title: '휴지통을 비울까요?', desc: '별 7개가 영구 삭제돼요. 되돌릴 수 없어요.', confirmLabel: '비우기', confirmKind: 'pink' });
  });
  test('moving several to the trash can be undone (yellow)', () => {
    expect(trashManyCopy(1200)).toEqual({
      title: '1,200개를 휴지통으로 옮길까요?',
      desc: '30일 동안 휴지통에서 되살릴 수 있어요.',
      confirmLabel: '1,200개 옮기기',
      confirmKind: 'yellow',
    });
  });
  test('trash row label', () => {
    expect(trashButtonLabel(0)).toBe('휴지통, 비어 있음');
    expect(trashButtonLabel(3)).toBe('휴지통, 별 3개');
  });
});
