export const getNextIndex = (currentIndex: number, total: number) => {
  if (total <= 0) {
    return 0;
  }

  if (currentIndex + 1 >= total) {
    return 0;
  }

  return currentIndex + 1;
};

export const getPreviousIndex = (currentIndex: number, total: number) => {
  if (total <= 0) {
    return 0;
  }

  if (currentIndex - 1 < 0) {
    return total - 1;
  }

  return currentIndex - 1;
};

export const getUpcomingTracks = <T extends { id: string }>(tracks: T[], currentIndex: number, count: number) => {
  if (tracks.length <= 1 || count <= 0) {
    return [];
  }

  const upcoming: T[] = [];
  let index = currentIndex;

  while (upcoming.length < Math.min(count, tracks.length - 1)) {
    index = getNextIndex(index, tracks.length);
    const track = tracks[index];

    if (track) {
      upcoming.push(track);
    }
  }

  return upcoming;
};
