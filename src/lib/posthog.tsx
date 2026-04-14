"use client"

// import posthog from 'posthog-js'
// import { PostHogProvider as PHProvider } from 'posthog-js/react'
// import { useEffect } from 'react'

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  /*
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
      const apiHost = process.env.NEXT_PUBLIC_POSTHOG_HOST

      if (apiKey && apiHost) {
        posthog.init(apiKey, {
          api_host: apiHost,
          person_profiles: 'always', 
          capture_pageview: false, 
        })
      }
    }
  }, [])
  */

  return <>{children}</>
}

export function trackEvent(_name: string, _properties?: Record<string, any>) {
  // posthog.capture(name, properties)
}
