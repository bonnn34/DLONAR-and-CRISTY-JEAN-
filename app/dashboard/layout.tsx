export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // The public site navbar only renders on the home page, so nothing needs hiding here.
  return <div className="dashboard-root">{children}</div>
}
