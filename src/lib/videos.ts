interface VideoEntry {
  id: string;
  data: { date: Date; draft: boolean; project?: { id: string } | undefined };
}

interface VideoAction {
  href: string;
  label: string;
  external: boolean;
}

/** `m:ss`, `mm:ss` or `h:mm:ss`. */
export const TIMESTAMP = /^(\d+:[0-5]\d|[0-5]?\d):[0-5]\d$/;

/** `toSeconds('1:36')` -> `96`. The schema checks the format. */
export function toSeconds(timestamp: string): number {
  return timestamp.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

export function watchUrl(youtubeId: string, start = 0): string {
  const url = `https://www.youtube.com/watch?v=${youtubeId}`;
  return start > 0 ? `${url}&t=${String(start)}s` : url;
}

/** The player. A page loads it only after the visitor starts the video, so it plays at once. */
export function embedUrl(youtubeId: string, start = 0): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&start=${String(start)}`;
}

/** Newest first. The id decides between two videos of the same day. */
export function getPublished<T extends VideoEntry>(videos: T[], showDrafts: boolean): T[] {
  return videos
    .filter(({ data }) => showDrafts || !data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

/** With fewer videos, the menu and the home page leave the section out. */
export function isPromoted(videos: VideoEntry[]): boolean {
  return videos.length >= 4;
}

/** The videos of one project, from a list that is newest first. */
export function getProjectVideos<T extends VideoEntry>(videos: T[], projectId: string) {
  const [newest, ...others] = videos.filter(({ data }) => data.project?.id === projectId);
  return { newest, others };
}

/** The first action is the main one. */
export function getVideoActions(
  youtubeId: string,
  project?: { id: string; title: string },
): VideoAction[] {
  const youtube = { href: watchUrl(youtubeId), label: 'Watch on YouTube', external: true };
  if (!project) return [youtube];
  return [
    { href: `/projects/${project.id}`, label: `${project.title} project`, external: false },
    youtube,
  ];
}
