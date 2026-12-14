import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import React from 'react';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';

const importTabAudioMarks = () =>
  import('$cm+editor/widgets/TabComAudioMarks').then(m => ({ default: m.CmEditorTabComAudioMarks }));
const importTabRepeats = () =>
  import('$cm+editor/widgets/TabComRepeats').then(m => ({ default: m.CmEditorTabComRepeats }));
const importTabAudio = () => import('../ui/TabComAudio').then(m => ({ default: m.CmEditorComTabAudio }));
const importTabBroadcast = () => import('../ui/TabComBroadcast').then(m => ({ default: m.CmEditorComTabComBroadcast }));
const importTabCategoryBinds = () =>
  import('../ui/TabComCategoryBinds').then(m => ({ default: m.CmEditorComTabCategoryBinds }));
const importTabChordApplications = () =>
  import('../ui/TabComChordApplications').then(m => ({ default: m.CmEditorComTabChordApplications }));
const importTabChordsBlocks = () =>
  import('../ui/TabComChordsBlocks').then(m => ({ default: m.CmEditorComTabChordsBlocks }));
const importTabMain = () => import('../ui/TabComMain').then(m => ({ default: m.CmEditorComTabMain }));
const importTabOrders = () => import('../ui/TabComOrders').then(m => ({ default: m.CmEditorComTabComOrders }));
const importTabRefs = () => import('../ui/TabComRefs').then(m => ({ default: m.CmEditorComTabComRefs }));
const importTabRp = () => import('../ui/TabComRp').then(m => ({ default: m.CmEditorComTabRp }));
const importTabTextBlocks = () => import('../ui/TabComTextBlocks').then(m => ({ default: m.CmEditorComTabTextBlocks }));
const importTabWatch = () => import('../ui/TabComWatch').then(m => ({ default: m.CmEditorComTabWatch }));

const CmEditorTabComAudioMarks = React.lazy(importTabAudioMarks);
const CmEditorTabComRepeats = React.lazy(importTabRepeats);
const CmEditorComTabAudio = React.lazy(importTabAudio);
const CmEditorComTabComBroadcast = React.lazy(importTabBroadcast);
const CmEditorComTabCategoryBinds = React.lazy(importTabCategoryBinds);
const CmEditorComTabChordApplications = React.lazy(importTabChordApplications);
const CmEditorComTabChordsBlocks = React.lazy(importTabChordsBlocks);
const CmEditorComTabMain = React.lazy(importTabMain);
const CmEditorComTabComOrders = React.lazy(importTabOrders);
const CmEditorComTabComRefs = React.lazy(importTabRefs);
const CmEditorComTabRp = React.lazy(importTabRp);
const CmEditorComTabTextBlocks = React.lazy(importTabTextBlocks);
const CmEditorComTabWatch = React.lazy(importTabWatch);

export const cmEditorComTabCompositionNavs = {
  watch: {
    Component: CmEditorComTabWatch,
    icon: 'View',
  },
  txt: {
    Component: CmEditorComTabTextBlocks,
    icon: 'TextVerticalAlignment',
  },
  ch: {
    Component: CmEditorComTabChordsBlocks,
    icon: 'Playlist03',
  },
  ord: {
    Component: CmEditorComTabComOrders,
    icon: 'DistributeVerticalTop',
  },
  aps: {
    Component: CmEditorComTabChordApplications,
    icon: 'Umbrella',
  },
  rep: {
    Component: CmEditorTabComRepeats,
    icon: 'Layers01',
  },
  cat: {
    Component: CmEditorComTabCategoryBinds,
    icon: 'BookOpen02',
  },
  audio: {
    Component: CmEditorComTabAudio,
    icon: 'Voice',
  },
  tr: {
    Component: CmEditorComTabComBroadcast,
    icon: 'Computer',
  },
  rp: {
    Component: CmEditorComTabRp,
    icon: 'SortingAZ01',
  },
  points: {
    Component: CmEditorTabComAudioMarks,
    icon: 'PinLocation01',
  },
  ref: {
    Component: CmEditorComTabComRefs,
    icon: 'Link01',
  },
  main: {
    Component: CmEditorComTabMain,
    icon: 'SchoolReportCard',
  },
} satisfies Record<
  CmEditorComTab,
  {
    Component: (props: { ccom: EditableCom }) => React.ReactNode;
    icon: KnownStameskaIconName;
  }
>;

/** Fetches every tab chunk so the tabs keep working after going offline. */
export const cmEditorComTabChunksPreload = () =>
  Promise.all(
    [
      importTabWatch,
      importTabTextBlocks,
      importTabChordsBlocks,
      importTabOrders,
      importTabChordApplications,
      importTabRepeats,
      importTabCategoryBinds,
      importTabAudio,
      importTabBroadcast,
      importTabAudioMarks,
      importTabRefs,
      importTabRp,
      importTabMain,
    ].map(importChunk => importChunk().catch(() => null)),
  );
