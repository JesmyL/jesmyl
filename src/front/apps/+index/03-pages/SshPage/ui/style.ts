import styled from '@emotion/styled';

export const StyledIndexSshWorkspace = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
  min-height: 100%;
  overflow-x: hidden;

  @media (min-width: 768px) {
    height: 100%;
    min-height: 0;
  }
`;

export const StyledIndexSshTerminalBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
  min-height: 0;

  @media (min-width: 768px) {
    flex: 3 1 0;
  }
`;

export const StyledIndexSshTerminalOutput = styled.div`
  flex: 1 1 0;
  min-width: 0;
  min-height: max(40dvh, 12rem);
  max-height: 70dvh;
  overflow-y: auto;
  padding: 0.375rem;
  font-size: 0.7rem;

  @media (min-width: 768px) {
    min-height: 0;
    max-height: none;
    padding: 0.5rem;
    font-size: 0.75rem;
  }
`;

export const StyledIndexSshFormArea = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  flex-shrink: 0;

  @media (min-width: 768px) {
    flex: 2 1 0;
    min-height: 0;
    justify-content: center;
  }
`;

export const StyledIndexSshSavedBlock = styled.div`
  flex-shrink: 0;
  min-width: 0;

  @media (min-width: 768px) {
    flex-shrink: 1;
    max-height: 30%;
    overflow-y: auto;
  }
`;
