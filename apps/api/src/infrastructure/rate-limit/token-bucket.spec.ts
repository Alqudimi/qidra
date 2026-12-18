/** اختبارات دلو الرموز — خوارزمية حد المعدل الكلاسيكية بزمن حتمي. */
import { describe, expect, it } from 'vitest';
import { TokenBucket } from './token-bucket';

describe('دلو الرموز', () => {
  it('يستنزف السعة الأولية ثم يرفض بوقت انتظار محسوب', () => {
    const now = 0;
    const bucket = new TokenBucket(3, 60, () => now);
    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(true);
    const denied = bucket.tryConsume();
    expect(denied.allowed).toBe(false);
    expect(denied.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('يستعيد رموزًا مع مرور الزمن', () => {
    let now = 0;
    const bucket = new TokenBucket(1, 60, () => now);
    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(false);
    now = 10_000; // عشر ثوانٍ → رمز واحد مستعاد (60/دقيقة).
    expect(bucket.tryConsume().allowed).toBe(true);
  });

  it('لا يتجاوز السعة عند الخمول الطويل', () => {
    let now = 0;
    const bucket = new TokenBucket(2, 120, () => now);
    bucket.tryConsume();
    bucket.tryConsume();
    now = 600_000; // عشر دقائق كاملة.
    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(true);
    expect(bucket.tryConsume().allowed).toBe(false);
  });
});
