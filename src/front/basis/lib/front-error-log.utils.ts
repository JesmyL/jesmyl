export const makeFrontErrorLogAppender = (container: HTMLElement) => {
  const errorList = document.createElement('div');
  let timeout: TimeOut;
  let isInserted = false;

  const insertErrorToDOM = () => {
    if (isInserted) return;

    clearTimeout(timeout);
    timeout = setTimeout(() => {
      const root = document.querySelector('#root');
      if (!root?.innerHTML) {
        container.appendChild(errorList);
        isInserted = true;
      }
    }, 1000);
  };

  return (text: string, color: string) => {
    const div = document.createElement('div');

    div.innerText = text;
    div.style.cssText = `color:${color};margin-bottom:20px;font-family:monospace;font-size:12px`;

    errorList.appendChild(div);
    insertErrorToDOM();

    return div;
  };
};
