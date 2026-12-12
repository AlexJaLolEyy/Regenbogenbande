import { FilterState } from '@/src/lib/types/filters';
import { VideoListItem } from '@/src/lib/types/types';
import { queryKeys } from './query-keys';
import { PagedList, usePagedList } from './use-paged-list';

export const VIDEOS_PER_PAGE = 15;

export function useVideos(filters: FilterState, page: number, initialData?: PagedList<VideoListItem>, pageSize: number = VIDEOS_PER_PAGE) {
    return usePagedList<VideoListItem>({
        endpoint: '/api/videos',
        queryKey: queryKeys.videos.list(filters),
        filters,
        page,
        pageSize,
        initialPageSize: VIDEOS_PER_PAGE,
        initialData,
    });
}
