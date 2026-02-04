import { render } from '@testing-library/react';

import MonorepoPrototypeDesignSystem from './design-system';

describe('MonorepoPrototypeDesignSystem', () => {
  it('should render successfully', () => {
    const { baseElement } = render(<MonorepoPrototypeDesignSystem />);
    expect(baseElement).toBeTruthy();
  });
});
