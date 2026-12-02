import styled from '@emotion/styled';

export const StyledIndexSshBridgeChip = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  margin-left: auto;
  padding: 0.125rem 0.5rem;
  border: 1px solid currentColor;
  border-radius: 9999px;
  font-size: 0.65rem;
  line-height: 1.25;
  white-space: nowrap;
  opacity: 0.9;

  &::before {
    content: '';
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 9999px;
    background: currentColor;
    box-shadow: 0 0 8px currentColor;
  }

  &[data-state='connected'] {
    color: #34d399;
    background: rgba(52, 211, 153, 0.1);
  }

  &[data-state='connecting'] {
    color: #fbbf24;
    background: rgba(251, 191, 36, 0.1);
  }

  &[data-state='unavailable'] {
    color: #f87171;
    background: rgba(248, 113, 113, 0.1);
  }
`;
