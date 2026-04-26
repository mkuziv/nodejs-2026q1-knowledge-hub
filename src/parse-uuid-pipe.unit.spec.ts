import { describe, it, expect } from 'vitest';
import { ParseUUIDPipe, BadRequestException } from '@nestjs/common';

describe('ParseUUIDPipe', () => {
  const pipe = new ParseUUIDPipe();

  const meta = {
    type: 'param',
    data: 'id',
    metatype: String,
  } as any;

  it('should pass valid UUID', async () => {
    const valid = '550e8400-e29b-41d4-a716-446655440000';

    const result = await pipe.transform(valid, meta);

    expect(result).toBe(valid);
  });

  it('should throw on invalid UUID', async () => {
    await expect(pipe.transform('123', meta)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw on malformed string', async () => {
    await expect(pipe.transform('not-a-uuid', meta)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw on empty string', async () => {
    await expect(pipe.transform('', meta)).rejects.toThrow(BadRequestException);
  });

  it('should throw on null/undefined', async () => {
    await expect(pipe.transform(null as any, meta)).rejects.toThrow(
      BadRequestException,
    );

    await expect(pipe.transform(undefined as any, meta)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should reject non-v4 UUID', async () => {
    const pipe = new ParseUUIDPipe({ version: '4' });
    const v1uuid = '6fa459ea-ee8a-11d2-9901-001045409c58';

    await expect(pipe.transform(v1uuid, meta)).rejects.toThrow(
      BadRequestException,
    );
  });
});
