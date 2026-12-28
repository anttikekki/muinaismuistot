// Treat concurrent tile requests as one job in the shared loading indicator.
export function createTileLoadingTracker(showLoading: (show: boolean) => void) {
  let pending = 0
  return (loading: boolean) => {
    const wasLoading = pending > 0
    pending = Math.max(0, pending + (loading ? 1 : -1))
    const isLoading = pending > 0
    if (wasLoading !== isLoading) showLoading(isLoading)
  }
}
