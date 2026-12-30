import { translateBase } from '#basis/locale';
import { FaceItem } from '#basis/ui/FaceItem';
import { isIOS } from '#shared/lib/device-differences';
import { useListInfiniteScrollController } from '#shared/lib/hooks/useListInfiniteScrollController';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { CmComNumber } from '$cm/entities/com';
import { CmComAudioPlayerCacheMarks } from '$cm/entities/com-audio-player';
import { useCmComFavouriteList } from '$cm/entities/com-favourite';
import { useCmComSetListLimitsExtracterContext } from '$cm/entities/index';
import { DragEvent, memo, useCallback, useRef, useState } from 'react';
import { CmComWid, IExportableCom } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { objectLength } from 'shared/utils/object.utils';
import {
  cmComFaceCurrentComwIdPrefix,
  cmComFaceItemAudioMarksClassName,
  cmComFaceItemDescriptionClassName,
  cmComFaceItemLikeMarkClassName,
} from '../const/ids';
import { useCmComFaceListClickListener } from '../lib/useComListClickListener';
import { useCmComFaceCurrentComw } from '../lib/useCurrentComw';
import { useCmComFaceScrollToCurrentComFace } from '../lib/useScrollToCurrentComFace';
import { CmComFaceDescriptionVariant } from '../model/ComFace.model';
import { CmComFaceListProps } from '../model/model';
import { CmComFaceBottomCaption } from './ComFaceBottomCaption';
import { CmComFaceListControlledContainer } from './ComListControlledContainer';

interface ComListItemProps {
  com: IExportableCom;
  comi: number;
  isDropTarget: boolean;
  isDropEnabled: boolean;
  comDescription: CmComFaceListProps['comDescription'];
  comSubtitle: CmComFaceListProps['comSubtitle'];
  onDragOver: (com: IExportableCom, event: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (com: IExportableCom, event: DragEvent<HTMLDivElement>) => void;
  onDrop: (com: IExportableCom, comi: number, event: DragEvent<HTMLDivElement>) => void;
}

const CmComFaceListItem = memo(function CmComFaceListItem(props: ComListItemProps) {
  const { com, comi, isDropTarget, isDropEnabled, comDescription, comSubtitle, onDragOver, onDragLeave, onDrop } =
    props;

  return (
    <FaceItem.Root
      id={`${cmComFaceCurrentComwIdPrefix}${com.w}`}
      className={`flex between pointer ${comi}-comi${isDropTarget ? ' face-item-drop-target' : ''}`}
      onDragOver={isDropEnabled ? event => onDragOver(com, event) : undefined}
      onDragLeave={isDropEnabled ? event => onDragLeave(com, event) : undefined}
      onDrop={isDropEnabled ? event => onDrop(com, comi, event) : undefined}
    >
      <FaceItem.Logo>{!com.n || <CmComNumber comw={com.w} />}</FaceItem.Logo>
      <FaceItem.Title>
        {com.n || <span className="text-xKO">{translateBase(BaseLocaleKey.CmUnknown)}</span>}
      </FaceItem.Title>
      {comSubtitle && <CmComFaceBottomCaption>{comSubtitle(com, comi)}</CmComFaceBottomCaption>}
      {/* Хвост строки: comDescription — либо функция описания, либо вариант описания из CmComFaceDescriptionVariant; undefined по умолчанию рендерит FavouriteButtons, а Nothing не рендерит ничего. */}
      {typeof comDescription === 'function' ? (
        <div className={cmComFaceItemDescriptionClassName}>{comDescription(com, comi)}</div>
      ) : comDescription === CmComFaceDescriptionVariant.Nothing ? null : comDescription ===
        CmComFaceDescriptionVariant.CacheButtons ? (
        <CmComAudioPlayerCacheMarks
          srcs={com.al}
          comName={com.n}
          className={cmComFaceItemAudioMarksClassName}
        />
      ) : (
        <CmComFaceLikeMark comw={com.w} />
      )}
    </FaceItem.Root>
  );
});

export const CmComFaceLikeMark = ({ comw }: { comw: CmComWid }) => {
  const { isFavourite, toggleFavourite } = useCmComFavouriteList();

  return (
    <LazyIcon
      icon="Favourite"
      kind={isFavourite(comw) ? 'SolidRounded' : undefined}
      className={`pointer ${cmComFaceItemLikeMarkClassName}`}
      onClick={event => {
        event.stopPropagation();
        toggleFavourite(comw);
      }}
    />
  );
};

export const CmComFaceListComList = (props: CmComFaceListProps) => {
  const listRef = useRef<HTMLDivElement>(null);
  const currentComw = useCmComFaceCurrentComw(props);
  const [dropTargetComw, setDropTargetComw] = useState<CmComWid | nil>(null);
  const { importantDropOnCom } = props;
  const { limits, updateLimits } = useListInfiniteScrollController(
    listRef,
    props.list,
    props.isPutCcomFaceOff ? (_, comi) => comi === 0 : com => com.w === currentComw,
    [currentComw],
  );

  useCmComSetListLimitsExtracterContext().current = updateLimits;
  useCmComFaceScrollToCurrentComFace(listRef, props, [currentComw]);
  useCmComFaceListClickListener(listRef, props.importantOnClick, props.list);

  const isDropEnabled = importantDropOnCom != null;

  const onItemDragOver = useCallback((com: IExportableCom, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDropTargetComw(prev => (prev === com.w ? prev : com.w));
  }, []);

  const onItemDragLeave = useCallback((com: IExportableCom, event: DragEvent<HTMLDivElement>) => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    setDropTargetComw(prev => (prev === com.w ? null : prev));
  }, []);

  const onItemDrop = useCallback(
    (com: IExportableCom, comi: number, event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDropTargetComw(null);
      importantDropOnCom?.({ com, comi, event });
    },
    [importantDropOnCom],
  );

  const isSetWids = !(props.titles && objectLength(props.titles));

  return (
    <CmComFaceListControlledContainer
      {...props}
      listRef={listRef}
    >
      {props.list.slice(isIOS ? 0 : limits.start, limits.finish).map((com, comi) => (
        <CmComFaceListItem
          key={isSetWids ? com.w : comi}
          com={com}
          comi={comi}
          isDropTarget={dropTargetComw === com.w}
          isDropEnabled={isDropEnabled}
          comDescription={props.comDescription}
          comSubtitle={props.comSubtitle}
          onDragOver={onItemDragOver}
          onDragLeave={onItemDragLeave}
          onDrop={onItemDrop}
        />
      ))}
    </CmComFaceListControlledContainer>
  );
};
