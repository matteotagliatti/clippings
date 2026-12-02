import { Outlet, createFileRoute } from "@tanstack/react-router"
import { useEffect } from "react"
import { TopBar } from "@/components/top-bar"
import { UploadScreen } from "@/components/upload-screen"
import { hydrateLibrary, useLibraryState } from "@/lib/library-store"

export const Route = createFileRoute("/_app")({ component: AppLayout })

/**
 * Gate for every page: until a file is loaded the whole viewport is the
 * upload screen; once loaded, the library takes over and uploading is gone.
 */
function AppLayout() {
  const { hydrated, library } = useLibraryState()

  useEffect(hydrateLibrary, [])

  // The saved library lives in localStorage, so render nothing on the server
  // and on the first client pass instead of flashing the upload screen.
  if (!hydrated) return <div className="h-svh" />
  if (!library) return <UploadScreen />

  return (
    <div className="min-h-svh">
      <TopBar />
      <Outlet />
    </div>
  )
}
