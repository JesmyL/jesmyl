import nodeID3 from 'node-id3';

export const writeMp3Tags = (tempPath: string, tags: { artist?: string; title?: string }) => {
  const newTags: nodeID3.Tags = {};
  if (tags.artist) newTags.artist = tags.artist;
  if (tags.title) newTags.title = tags.title;

  if (Object.keys(newTags).length > 0) {
    const writeResult = nodeID3.write(newTags, tempPath);
    if (writeResult instanceof Error) throw writeResult;
  }
};
