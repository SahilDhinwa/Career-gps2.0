export default function Loading() {
  return <div role="status" aria-live="polite" className="flex min-h-[50vh] items-center justify-center"><span className="sr-only">Loading page</span><div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent motion-reduce:animate-none" /></div>;
}
