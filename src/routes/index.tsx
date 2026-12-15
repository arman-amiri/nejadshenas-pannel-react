/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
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

const LatestUnpublishedAdsPage = lazy(async () => {
  const module = await import('../pages/ad/LatestUnpublishedAdsPage')
  return { default: module.LatestUnpublishedAdsPage }
})

const AdDetailPage = lazy(async () => {
  const module = await import('../pages/ad/AdDetailPage')
  return { default: module.AdDetailPage }
})

const ReportedAdsPage = lazy(async () => {
  const module = await import('../pages/ad/ReportedAdsPage')
  return { default: module.ReportedAdsPage }
})

const SectionPage = lazy(async () => {
  const module = await import('../pages/SectionPage')
  return { default: module.SectionPage }
})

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
                path: 'latest-unpublished',
                element: (
                  <Suspense fallback={null}>
                    <LatestUnpublishedAdsPage />
                  </Suspense>
                ),
              },
              {
                path: 'reported',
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
                    <AdDetailPage />
                  </Suspense>
                ),
              },
            ],
          },
          {
            path: 'users',
            element: (
              <Suspense fallback={null}>
                <SectionPage title="کاربران" />
              </Suspense>
            ),
          },
          {
            path: 'chat',
            element: (
              <Suspense fallback={null}>
                <SectionPage title="چت" />
              </Suspense>
            ),
          },
          {
            path: 'payments',
            element: (
              <Suspense fallback={null}>
                <SectionPage title="پرداخت ها" />
              </Suspense>
            ),
          },
          {
            path: 'more',
            element: (
              <Suspense fallback={null}>
                <SectionPage title="بیشتر" />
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
