import DashboardClient from '../components/DashboardClient'
import { getAnalytics, getReviews } from '../utils/api'

export default async function DashboardPage() {
  // Fetch data on the server
  const [analytics, reviews] = await Promise.all([
    getAnalytics(),
    getReviews()
  ])

  return <DashboardClient initialAnalytics={analytics} initialReviews={reviews} />
}
