import { describe, expect, test } from 'vitest';
import { FAV_TIP_MAX, favTipNext } from '../ui/favTip.js';

describe('자주 찾음 안내 토스트', () => {
  test('처음이면 띄우고 1번 본 것으로 적는다', () => {
    expect(favTipNext(null)).toEqual({ show: true, next: '1' });
  });

  test('3번 볼 때까지 띄우고, 그 뒤로는 띄우지 않는다', () => {
    let raw = null;
    let shown = 0;
    for (let i = 0; i < 6; i += 1) {
      const { show, next } = favTipNext(raw);
      if (show) shown += 1;
      raw = next;
    }
    expect(shown).toBe(FAV_TIP_MAX);
    expect(raw).toBe(String(FAV_TIP_MAX));
  });

  test('홈의 "자주 찾음만"을 켰으면 다시 띄우지 않는다', () => {
    expect(favTipNext('used')).toEqual({ show: false, next: 'used' });
  });

  test('알아볼 수 없는 값은 처음으로 본다', () => {
    expect(favTipNext('abc')).toEqual({ show: true, next: '1' });
    expect(favTipNext('-2')).toEqual({ show: true, next: '1' });
  });
});
