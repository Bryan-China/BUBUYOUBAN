import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { Activity, ActivityAssign, ActivityInput, ActivityStatusUpdate, AdminUser, AuthResult, Error, HealthStatus, LeaderboardEntry, ListActivitiesParams, ListRatingsParams, NewUsersInput, Notification, Rating, RatingInput, RunInput, RunRecord, SosBody, SosResult, UpdateUserInput, UserLoginInput, UserProfile } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getLoginUserUrl: () => string;
/**
 * @summary Log in
 */
export declare const loginUser: (userLoginInput: UserLoginInput, options?: RequestInit) => Promise<AuthResult>;
export declare const getLoginUserMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
        data: BodyType<UserLoginInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
    data: BodyType<UserLoginInput>;
}, TContext>;
export type LoginUserMutationResult = NonNullable<Awaited<ReturnType<typeof loginUser>>>;
export type LoginUserMutationBody = BodyType<UserLoginInput>;
export type LoginUserMutationError = ErrorType<Error>;
/**
* @summary Log in
*/
export declare const useLoginUser: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
        data: BodyType<UserLoginInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof loginUser>>, TError, {
    data: BodyType<UserLoginInput>;
}, TContext>;
export declare const getLogoutUserUrl: () => string;
/**
 * @summary Log out
 */
export declare const logoutUser: (options?: RequestInit) => Promise<void>;
export declare const getLogoutUserMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof logoutUser>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof logoutUser>>, TError, void, TContext>;
export type LogoutUserMutationResult = NonNullable<Awaited<ReturnType<typeof logoutUser>>>;
export type LogoutUserMutationError = ErrorType<unknown>;
/**
* @summary Log out
*/
export declare const useLogoutUser: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof logoutUser>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof logoutUser>>, TError, void, TContext>;
export declare const getGetMeUrl: () => string;
/**
 * @summary Get current user
 */
export declare const getMe: (options?: RequestInit) => Promise<UserProfile>;
export declare const getGetMeQueryKey: () => readonly ["/api/auth/me"];
export declare const getGetMeQueryOptions: <TData = Awaited<ReturnType<typeof getMe>>, TError = ErrorType<Error>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getMe>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getMe>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetMeQueryResult = NonNullable<Awaited<ReturnType<typeof getMe>>>;
export type GetMeQueryError = ErrorType<Error>;
/**
 * @summary Get current user
 */
export declare function useGetMe<TData = Awaited<ReturnType<typeof getMe>>, TError = ErrorType<Error>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getMe>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getListActivitiesUrl: (params?: ListActivitiesParams) => string;
/**
 * @summary List activities visible to the caller
 */
export declare const listActivities: (params?: ListActivitiesParams, options?: RequestInit) => Promise<Activity[]>;
export declare const getListActivitiesQueryKey: (params?: ListActivitiesParams) => readonly ["/api/activities", ...ListActivitiesParams[]];
export declare const getListActivitiesQueryOptions: <TData = Awaited<ReturnType<typeof listActivities>>, TError = ErrorType<unknown>>(params?: ListActivitiesParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listActivities>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listActivities>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListActivitiesQueryResult = NonNullable<Awaited<ReturnType<typeof listActivities>>>;
export type ListActivitiesQueryError = ErrorType<unknown>;
/**
 * @summary List activities visible to the caller
 */
export declare function useListActivities<TData = Awaited<ReturnType<typeof listActivities>>, TError = ErrorType<unknown>>(params?: ListActivitiesParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listActivities>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateActivityUrl: () => string;
/**
 * @summary Create an activity (volunteers only)
 */
export declare const createActivity: (activityInput: ActivityInput, options?: RequestInit) => Promise<Activity>;
export declare const getCreateActivityMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createActivity>>, TError, {
        data: BodyType<ActivityInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createActivity>>, TError, {
    data: BodyType<ActivityInput>;
}, TContext>;
export type CreateActivityMutationResult = NonNullable<Awaited<ReturnType<typeof createActivity>>>;
export type CreateActivityMutationBody = BodyType<ActivityInput>;
export type CreateActivityMutationError = ErrorType<Error>;
/**
* @summary Create an activity (volunteers only)
*/
export declare const useCreateActivity: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createActivity>>, TError, {
        data: BodyType<ActivityInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createActivity>>, TError, {
    data: BodyType<ActivityInput>;
}, TContext>;
export declare const getGetActivityUrl: (id: string) => string;
/**
 * @summary Get a single activity
 */
export declare const getActivity: (id: string, options?: RequestInit) => Promise<Activity>;
export declare const getGetActivityQueryKey: (id: string) => readonly [`/api/activities/${string}`];
export declare const getGetActivityQueryOptions: <TData = Awaited<ReturnType<typeof getActivity>>, TError = ErrorType<Error>>(id: string, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getActivity>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getActivity>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetActivityQueryResult = NonNullable<Awaited<ReturnType<typeof getActivity>>>;
export type GetActivityQueryError = ErrorType<Error>;
/**
 * @summary Get a single activity
 */
export declare function useGetActivity<TData = Awaited<ReturnType<typeof getActivity>>, TError = ErrorType<Error>>(id: string, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getActivity>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getDeleteActivityUrl: (id: string) => string;
/**
 * @summary Delete an activity (owner or auditor)
 */
export declare const deleteActivity: (id: string, options?: RequestInit) => Promise<void>;
export declare const getDeleteActivityMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteActivity>>, TError, {
    id: string;
}, TContext>;
export type DeleteActivityMutationResult = NonNullable<Awaited<ReturnType<typeof deleteActivity>>>;
export type DeleteActivityMutationError = ErrorType<Error>;
/**
* @summary Delete an activity (owner or auditor)
*/
export declare const useDeleteActivity: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deleteActivity>>, TError, {
    id: string;
}, TContext>;
export declare const getApplyActivityUrl: (id: string) => string;
/**
 * @summary Blind runner applies to an activity
 */
export declare const applyActivity: (id: string, options?: RequestInit) => Promise<Activity>;
export declare const getApplyActivityMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof applyActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof applyActivity>>, TError, {
    id: string;
}, TContext>;
export type ApplyActivityMutationResult = NonNullable<Awaited<ReturnType<typeof applyActivity>>>;
export type ApplyActivityMutationError = ErrorType<Error>;
/**
* @summary Blind runner applies to an activity
*/
export declare const useApplyActivity: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof applyActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof applyActivity>>, TError, {
    id: string;
}, TContext>;
export declare const getCancelApplyActivityUrl: (id: string) => string;
/**
 * @summary Cancel an application (runner or owner)
 */
export declare const cancelApplyActivity: (id: string, options?: RequestInit) => Promise<Activity>;
export declare const getCancelApplyActivityMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof cancelApplyActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof cancelApplyActivity>>, TError, {
    id: string;
}, TContext>;
export type CancelApplyActivityMutationResult = NonNullable<Awaited<ReturnType<typeof cancelApplyActivity>>>;
export type CancelApplyActivityMutationError = ErrorType<Error>;
/**
* @summary Cancel an application (runner or owner)
*/
export declare const useCancelApplyActivity: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof cancelApplyActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof cancelApplyActivity>>, TError, {
    id: string;
}, TContext>;
export declare const getCompleteActivityUrl: (id: string) => string;
/**
 * @summary Mark an activity completed (volunteer owner or blind runner)
 */
export declare const completeActivity: (id: string, options?: RequestInit) => Promise<Activity>;
export declare const getCompleteActivityMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof completeActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof completeActivity>>, TError, {
    id: string;
}, TContext>;
export type CompleteActivityMutationResult = NonNullable<Awaited<ReturnType<typeof completeActivity>>>;
export type CompleteActivityMutationError = ErrorType<Error>;
/**
* @summary Mark an activity completed (volunteer owner or blind runner)
*/
export declare const useCompleteActivity: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof completeActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof completeActivity>>, TError, {
    id: string;
}, TContext>;
export declare const getUpdateActivityStatusUrl: (id: string) => string;
/**
 * @summary Update activity status (auditor only)
 */
export declare const updateActivityStatus: (id: string, activityStatusUpdate: ActivityStatusUpdate, options?: RequestInit) => Promise<Activity>;
export declare const getUpdateActivityStatusMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateActivityStatus>>, TError, {
        id: string;
        data: BodyType<ActivityStatusUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateActivityStatus>>, TError, {
    id: string;
    data: BodyType<ActivityStatusUpdate>;
}, TContext>;
export type UpdateActivityStatusMutationResult = NonNullable<Awaited<ReturnType<typeof updateActivityStatus>>>;
export type UpdateActivityStatusMutationBody = BodyType<ActivityStatusUpdate>;
export type UpdateActivityStatusMutationError = ErrorType<Error>;
/**
* @summary Update activity status (auditor only)
*/
export declare const useUpdateActivityStatus: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateActivityStatus>>, TError, {
        id: string;
        data: BodyType<ActivityStatusUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateActivityStatus>>, TError, {
    id: string;
    data: BodyType<ActivityStatusUpdate>;
}, TContext>;
export declare const getAssignRunnerUrl: (id: string) => string;
/**
 * @summary Manually assign or clear a runner (auditor only)
 */
export declare const assignRunner: (id: string, activityAssign: ActivityAssign, options?: RequestInit) => Promise<Activity>;
export declare const getAssignRunnerMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof assignRunner>>, TError, {
        id: string;
        data: BodyType<ActivityAssign>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof assignRunner>>, TError, {
    id: string;
    data: BodyType<ActivityAssign>;
}, TContext>;
export type AssignRunnerMutationResult = NonNullable<Awaited<ReturnType<typeof assignRunner>>>;
export type AssignRunnerMutationBody = BodyType<ActivityAssign>;
export type AssignRunnerMutationError = ErrorType<Error>;
/**
* @summary Manually assign or clear a runner (auditor only)
*/
export declare const useAssignRunner: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof assignRunner>>, TError, {
        id: string;
        data: BodyType<ActivityAssign>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof assignRunner>>, TError, {
    id: string;
    data: BodyType<ActivityAssign>;
}, TContext>;
export declare const getCancelActivityUrl: (id: string) => string;
/**
 * @summary Cancel an activity (owner or auditor)
 */
export declare const cancelActivity: (id: string, options?: RequestInit) => Promise<Activity>;
export declare const getCancelActivityMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof cancelActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof cancelActivity>>, TError, {
    id: string;
}, TContext>;
export type CancelActivityMutationResult = NonNullable<Awaited<ReturnType<typeof cancelActivity>>>;
export type CancelActivityMutationError = ErrorType<Error>;
/**
* @summary Cancel an activity (owner or auditor)
*/
export declare const useCancelActivity: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof cancelActivity>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof cancelActivity>>, TError, {
    id: string;
}, TContext>;
export declare const getListNotificationsUrl: () => string;
/**
 * @summary List the current user's notifications
 */
export declare const listNotifications: (options?: RequestInit) => Promise<Notification[]>;
export declare const getListNotificationsQueryKey: () => readonly ["/api/notifications"];
export declare const getListNotificationsQueryOptions: <TData = Awaited<ReturnType<typeof listNotifications>>, TError = ErrorType<Error>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listNotifications>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listNotifications>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListNotificationsQueryResult = NonNullable<Awaited<ReturnType<typeof listNotifications>>>;
export type ListNotificationsQueryError = ErrorType<Error>;
/**
 * @summary List the current user's notifications
 */
export declare function useListNotifications<TData = Awaited<ReturnType<typeof listNotifications>>, TError = ErrorType<Error>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listNotifications>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getMarkNotificationReadUrl: (id: string) => string;
/**
 * @summary Mark a notification as read
 */
export declare const markNotificationRead: (id: string, options?: RequestInit) => Promise<Notification>;
export declare const getMarkNotificationReadMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError, {
    id: string;
}, TContext>;
export type MarkNotificationReadMutationResult = NonNullable<Awaited<ReturnType<typeof markNotificationRead>>>;
export type MarkNotificationReadMutationError = ErrorType<Error>;
/**
* @summary Mark a notification as read
*/
export declare const useMarkNotificationRead: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError, {
        id: string;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof markNotificationRead>>, TError, {
    id: string;
}, TContext>;
export declare const getMarkAllNotificationsReadUrl: () => string;
/**
 * @summary Mark all of the current user's notifications as read
 */
export declare const markAllNotificationsRead: (options?: RequestInit) => Promise<void>;
export declare const getMarkAllNotificationsReadMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsRead>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsRead>>, TError, void, TContext>;
export type MarkAllNotificationsReadMutationResult = NonNullable<Awaited<ReturnType<typeof markAllNotificationsRead>>>;
export type MarkAllNotificationsReadMutationError = ErrorType<Error>;
/**
* @summary Mark all of the current user's notifications as read
*/
export declare const useMarkAllNotificationsRead: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsRead>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof markAllNotificationsRead>>, TError, void, TContext>;
export declare const getTriggerSosUrl: () => string;
/**
 * @summary Trigger an SOS alert that notifies all auditors
 */
export declare const triggerSos: (sosBody?: SosBody, options?: RequestInit) => Promise<SosResult>;
export declare const getTriggerSosMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof triggerSos>>, TError, {
        data?: BodyType<SosBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof triggerSos>>, TError, {
    data?: BodyType<SosBody>;
}, TContext>;
export type TriggerSosMutationResult = NonNullable<Awaited<ReturnType<typeof triggerSos>>>;
export type TriggerSosMutationBody = BodyType<SosBody> | undefined;
export type TriggerSosMutationError = ErrorType<Error>;
/**
* @summary Trigger an SOS alert that notifies all auditors
*/
export declare const useTriggerSos: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof triggerSos>>, TError, {
        data?: BodyType<SosBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof triggerSos>>, TError, {
    data?: BodyType<SosBody>;
}, TContext>;
export declare const getListRatingsUrl: (params?: ListRatingsParams) => string;
/**
 * @summary List ratings (optionally filtered)
 */
export declare const listRatings: (params?: ListRatingsParams, options?: RequestInit) => Promise<Rating[]>;
export declare const getListRatingsQueryKey: (params?: ListRatingsParams) => readonly ["/api/ratings", ...ListRatingsParams[]];
export declare const getListRatingsQueryOptions: <TData = Awaited<ReturnType<typeof listRatings>>, TError = ErrorType<unknown>>(params?: ListRatingsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listRatings>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listRatings>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListRatingsQueryResult = NonNullable<Awaited<ReturnType<typeof listRatings>>>;
export type ListRatingsQueryError = ErrorType<unknown>;
/**
 * @summary List ratings (optionally filtered)
 */
export declare function useListRatings<TData = Awaited<ReturnType<typeof listRatings>>, TError = ErrorType<unknown>>(params?: ListRatingsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listRatings>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getSubmitRatingUrl: () => string;
/**
 * @summary Submit a rating for a completed activity
 */
export declare const submitRating: (ratingInput: RatingInput, options?: RequestInit) => Promise<Rating>;
export declare const getSubmitRatingMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof submitRating>>, TError, {
        data: BodyType<RatingInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof submitRating>>, TError, {
    data: BodyType<RatingInput>;
}, TContext>;
export type SubmitRatingMutationResult = NonNullable<Awaited<ReturnType<typeof submitRating>>>;
export type SubmitRatingMutationBody = BodyType<RatingInput>;
export type SubmitRatingMutationError = ErrorType<Error>;
/**
* @summary Submit a rating for a completed activity
*/
export declare const useSubmitRating: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof submitRating>>, TError, {
        data: BodyType<RatingInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof submitRating>>, TError, {
    data: BodyType<RatingInput>;
}, TContext>;
export declare const getGetLeaderboardUrl: () => string;
/**
 * @summary Volunteer rating leaderboard
 */
export declare const getLeaderboard: (options?: RequestInit) => Promise<LeaderboardEntry[]>;
export declare const getGetLeaderboardQueryKey: () => readonly ["/api/ratings/leaderboard"];
export declare const getGetLeaderboardQueryOptions: <TData = Awaited<ReturnType<typeof getLeaderboard>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getLeaderboard>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getLeaderboard>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetLeaderboardQueryResult = NonNullable<Awaited<ReturnType<typeof getLeaderboard>>>;
export type GetLeaderboardQueryError = ErrorType<unknown>;
/**
 * @summary Volunteer rating leaderboard
 */
export declare function useGetLeaderboard<TData = Awaited<ReturnType<typeof getLeaderboard>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getLeaderboard>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getListUsersUrl: () => string;
/**
 * @summary List all users (auditor only)
 */
export declare const listUsers: (options?: RequestInit) => Promise<AdminUser[]>;
export declare const getListUsersQueryKey: () => readonly ["/api/users"];
export declare const getListUsersQueryOptions: <TData = Awaited<ReturnType<typeof listUsers>>, TError = ErrorType<Error>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListUsersQueryResult = NonNullable<Awaited<ReturnType<typeof listUsers>>>;
export type ListUsersQueryError = ErrorType<Error>;
/**
 * @summary List all users (auditor only)
 */
export declare function useListUsers<TData = Awaited<ReturnType<typeof listUsers>>, TError = ErrorType<Error>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listUsers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateUsersUrl: () => string;
/**
 * @summary Batch-create users (auditor only)
 */
export declare const createUsers: (newUsersInput: NewUsersInput, options?: RequestInit) => Promise<AdminUser[]>;
export declare const getCreateUsersMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createUsers>>, TError, {
        data: BodyType<NewUsersInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createUsers>>, TError, {
    data: BodyType<NewUsersInput>;
}, TContext>;
export type CreateUsersMutationResult = NonNullable<Awaited<ReturnType<typeof createUsers>>>;
export type CreateUsersMutationBody = BodyType<NewUsersInput>;
export type CreateUsersMutationError = ErrorType<Error>;
/**
* @summary Batch-create users (auditor only)
*/
export declare const useCreateUsers: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createUsers>>, TError, {
        data: BodyType<NewUsersInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createUsers>>, TError, {
    data: BodyType<NewUsersInput>;
}, TContext>;
export declare const getUpdateUserUrl: (id: string) => string;
/**
 * @summary Update a user (auditor only)
 */
export declare const updateUser: (id: string, updateUserInput: UpdateUserInput, options?: RequestInit) => Promise<AdminUser>;
export declare const getUpdateUserMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateUser>>, TError, {
        id: string;
        data: BodyType<UpdateUserInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateUser>>, TError, {
    id: string;
    data: BodyType<UpdateUserInput>;
}, TContext>;
export type UpdateUserMutationResult = NonNullable<Awaited<ReturnType<typeof updateUser>>>;
export type UpdateUserMutationBody = BodyType<UpdateUserInput>;
export type UpdateUserMutationError = ErrorType<Error>;
/**
* @summary Update a user (auditor only)
*/
export declare const useUpdateUser: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateUser>>, TError, {
        id: string;
        data: BodyType<UpdateUserInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateUser>>, TError, {
    id: string;
    data: BodyType<UpdateUserInput>;
}, TContext>;
export declare const getListRunsUrl: () => string;
/**
 * @summary List the current user's run records
 */
export declare const listRuns: (options?: RequestInit) => Promise<RunRecord[]>;
export declare const getListRunsQueryKey: () => readonly ["/api/runs"];
export declare const getListRunsQueryOptions: <TData = Awaited<ReturnType<typeof listRuns>>, TError = ErrorType<Error>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listRuns>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listRuns>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListRunsQueryResult = NonNullable<Awaited<ReturnType<typeof listRuns>>>;
export type ListRunsQueryError = ErrorType<Error>;
/**
 * @summary List the current user's run records
 */
export declare function useListRuns<TData = Awaited<ReturnType<typeof listRuns>>, TError = ErrorType<Error>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listRuns>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateRunUrl: () => string;
/**
 * @summary Save a run record
 */
export declare const createRun: (runInput: RunInput, options?: RequestInit) => Promise<RunRecord>;
export declare const getCreateRunMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createRun>>, TError, {
        data: BodyType<RunInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createRun>>, TError, {
    data: BodyType<RunInput>;
}, TContext>;
export type CreateRunMutationResult = NonNullable<Awaited<ReturnType<typeof createRun>>>;
export type CreateRunMutationBody = BodyType<RunInput>;
export type CreateRunMutationError = ErrorType<Error>;
/**
* @summary Save a run record
*/
export declare const useCreateRun: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createRun>>, TError, {
        data: BodyType<RunInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createRun>>, TError, {
    data: BodyType<RunInput>;
}, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map