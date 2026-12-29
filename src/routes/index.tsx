/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, useLocation, useParams } from 'react-router-dom'
import { paths } from './paths'
import { ProtectedRoute } from '../components/ProtectedRoute'

const LoginPage = lazy(async () => {
  const module = await import('../pages/LoginPage')
  return { default: module.LoginPage }
})

const PannelLayout = lazy(async () => {
  const module = await import('../components/layout/PannelLayout')
  return { default: module.PannelLayout }
})

const PannelPage = lazy(async () => {
  const module = await import('../pages/PannelPage')
  return { default: module.PannelPage }
})

const AdsPage = lazy(async () => {
  const module = await import('../pages/ad/AdsPage')
  return { default: module.AdsPage }
})

const AllAdsPage = lazy(async () => {
  const module = await import('../pages/ad/all-ad/AllAdsPage')
  return { default: module.AllAdsPage }
})

const AllAdDetailPage = lazy(async () => {
  const module = await import('../pages/ad/all-ad/AdDetailPage')
  return { default: module.AdDetailPage }
})

const LatestUnpublishedAdsPage = lazy(async () => {
  const module = await import('../pages/ad/unpublished/LatestUnpublishedAdsPage')
  return { default: module.LatestUnpublishedAdsPage }
})

const UnpublishedAdDetailPage = lazy(async () => {
  const module = await import('../pages/ad/unpublished/AdDetailPage')
  return { default: module.AdDetailPage }
})

const ReportedAdsPage = lazy(async () => {
  const module = await import('../pages/ad/report/ReportedAdsPage')
  return { default: module.ReportedAdsPage }
})

const ReportedAdDetailPage = lazy(async () => {
  const module = await import('../pages/ad/report/AdDetailPage')
  return { default: module.AdDetailPage }
})

const UsersPage = lazy(async () => {
  const module = await import('../pages/user/UsersPage')
  return { default: module.UsersPage }
})

const AllUsersPage = lazy(async () => {
  const module = await import('../pages/user/all-users/AllUsersPage')
  return { default: module.AllUsersPage }
})

const UserManagePage = lazy(async () => {
  const module = await import('../pages/user/UserManagePage')
  return { default: module.UserManagePage }
})

const UserManagementActionPage = lazy(async () => {
  const module = await import('../pages/user/UserManagementActionPage')
  return { default: module.UserManagementActionPage }
})

const PanelConfigPage = lazy(async () => {
  const module = await import('../pages/panel-config/PanelConfigPage')
  return { default: module.PanelConfigPage }
})

const PanelPaymentsPage = lazy(async () => {
  const module = await import('../pages/payment/PanelPaymentsPage')
  return { default: module.PanelPaymentsPage }
})

const PanelChatsPage = lazy(async () => {
  const module = await import('../pages/chat/PanelChatsPage')
  return { default: module.PanelChatsPage }
})

function LegacyAdDetailRedirect() {
  const { shortLink } = useParams<{ shortLink: string }>()
  const location = useLocation()
  const state: unknown = location.state
  const fromReportedAds = typeof state === 'object'
    && state !== null
    && 'fromReportedAds' in state
    && state.fromReportedAds === true
  const detailPath = fromReportedAds ? paths.reportedAds : paths.latestUnpublishedAds

  if (!shortLink) return <Navigate to={paths.ads} replace />
  return <Navigate to={`${detailPath}/${encodeURIComponent(shortLink)}`} replace state={location.state} />
}

export const appRouter = createBrowserRouter([
  {
    path: paths.home,
    element: <Navigate to={paths.login} replace />,
  },
  {
    path: paths.login,
    element: (
      <Suspense fallback={null}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: paths.pannel,
        element: (
          <Suspense fallback={null}>
            <PannelLayout />
          </Suspense>
        ),
        children: [
          {
            index: true,
            element: (
              <Suspense fallback={null}>
                <PannelPage />
              </Suspense>
            ),
          },
          {
            path: 'ads',
            children: [
              {
                index: true,
                element: (
                  <Suspense fallback={null}>
                    <AdsPage />
                  </Suspense>
                ),
              },
              {
                path: 'all-ad',
                children: [
                  {
                    index: true,
                    element: (
                      <Suspense fallback={null}>
                        <AllAdsPage />
                      </Suspense>
                    ),
                  },
                  {
                    path: ':shortLink',
                    element: (
                      <Suspense fallback={null}>
                        <AllAdDetailPage />
                      </Suspense>
                    ),
                  },
                ],
              },
              {
                path: 'latest-unpublished',
                children: [
                  {
                    index: true,
                    element: (
                      <Suspense fallback={null}>
                        <LatestUnpublishedAdsPage />
                      </Suspense>
                    ),
                  },
                  {
                    path: ':shortLink',
                    element: (
                      <Suspense fallback={null}>
                        <UnpublishedAdDetailPage />
                      </Suspense>
                    ),
                  },
                ],
              },
              {
                path: 'reported',
                children: [
                  {
                    index: true,
                    element: (
                      <Suspense fallback={null}>
                        <ReportedAdsPage />
                      </Suspense>
                    ),
                  },
                  {
                    path: ':shortLink',
                    element: (
                      <Suspense fallback={null}>
                        <ReportedAdDetailPage />
                      </Suspense>
                    ),
                  },
                ],
              },
              {
                path: ':shortLink',
                element: <LegacyAdDetailRedirect />,
              },
            ],
          },
          {
            path: 'users',
            children: [
              {
                index: true,
                element: (
                  <Suspense fallback={null}>
                    <UsersPage />
                  </Suspense>
                ),
              },
              {
                path: 'all-users',
                element: (
                  <Suspense fallback={null}>
                    <AllUsersPage />
                  </Suspense>
                ),
              },
              {
                path: ':userId/manage',
                element: (
                  <Suspense fallback={null}>
                    <UserManagePage />
                  </Suspense>
                ),
              },
              {
                path: ':userId/manage/:section',
                element: (
                  <Suspense fallback={null}>
                    <UserManagementActionPage />
                  </Suspense>
                ),
              },
            ],
          },
          {
            path: 'chat',
            element: (
              <Suspense fallback={null}>
                <PanelChatsPage />
              </Suspense>
            ),
          },
          {
            path: 'payments',
            element: (
              <Suspense fallback={null}>
                <PanelPaymentsPage />
              </Suspense>
            ),
          },
          {
            path: 'more',
            element: (
              <Suspense fallback={null}>
                <PanelConfigPage />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to={paths.login} replace />,
  },
])
