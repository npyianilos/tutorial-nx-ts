import { zoo } from './zoo.js';

describe('zoo', () => {
  it('should return a formatted message with animal sound', () => {
    const result = zoo();
    expect(result).toMatch(/^\[ZOO\] (cow|dog|pig) goes (moo|woof|oink)$/);
  });
});
