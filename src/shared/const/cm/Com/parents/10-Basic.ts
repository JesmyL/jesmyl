import { CmComBracketLevelHolder, IExportableCom, IExportableComInterpretation, IFixedCom, Langi } from 'shared/api';
import { checkIsNowInCurrentDay } from 'shared/const/ms';
import { Bool } from 'shared/enums';
import { takeCorrectMetronomeBpm } from 'shared/utils/cm';
import { cmComLanguages } from 'shared/utils/cm/com/const';
import { BaseNamed } from '../../BaseNamed';
import { TonType } from '../../enums';

export class CmComBasic extends BaseNamed<IExportableCom> {
  bracketLevelHolder: CmComBracketLevelHolder = { level: 0 };

  private _chords?: string[] | nil;

  constructor(
    top: IExportableCom,
    public fix: IFixedCom | nil,
    public intp: IExportableComInterpretation | nil,
    public isHardChords: Bool,
  ) {
    super(top);
  }

  get chords(): string[] {
    return (this._chords ??= this.isHardChords
      ? (this.top.c1?.map((block, i) => block || this.top.c[i] || '') ?? this.top.c)
      : this.top.c);
  }

  set chords(chords: string[]) {
    this._chords = chords;
  }

  get mod() {
    return this.top.m;
  }

  get isBemoled() {
    return this.fix?.b ?? this.intp?.b ?? this.top.b ?? TonType.Diezed;
  }

  get isHidden() {
    return this.top.hidden === Bool.True;
  }

  get isRemoved() {
    return this.top.isRemoved === Bool.True;
  }

  get texts() {
    return this.top.t;
  }

  get beatsPerMinute() {
    return takeCorrectMetronomeBpm(this.intp?.bpm ?? this.bpm);
  }

  get bpm() {
    return this.top.bpm;
  }

  get meterSize() {
    return this.top.s;
  }

  get audio() {
    return this.top.al;
  }

  get transPosition() {
    return this.fix?.ton ?? this.intp?.p ?? this.top.p ?? 0;
  }

  get langi() {
    return this.top.l ?? Langi.Ru;
  }

  get langn() {
    return cmComLanguages[this.langi];
  }
  get nextLangn() {
    return cmComLanguages[this.langi + 1] || cmComLanguages[Langi.Ru];
  }

  isDayFromCreate = (createdAt?: number | nil) => checkIsNowInCurrentDay(createdAt ?? this.wid);
}
