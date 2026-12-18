import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { EditableComOrders } from './20-Orders';

const itTrim = (it: string) => it.trim();

export class EditableComBlocks extends EditableComOrders {
  changeChordsBlock(coli: number, val: string) {
    const value = this.transposeBlock(val, 12 - this.transPosition);
    const trimmedLinesValue = value.split('\n').map(itTrim).join('\n');

    return cmEditComClientTsjrpcMethods.changeChordBlock({
      texti: coli,
      comw: this.wid,
      value: trimmedLinesValue,
      isHard: this.isHardChords,
    });
  }

  changeTextBlock(coli: number, value: string) {
    const trimmedLinesValue = value.split('\n').map(itTrim).join('\n');

    return cmEditComClientTsjrpcMethods.changeTextBlock({
      texti: coli,
      comw: this.wid,
      value: trimmedLinesValue,
    });
  }
}
