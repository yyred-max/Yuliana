import { PortfolioApp } from '@/components/PortfolioApp';
import { getPortfolioData } from '@/lib/portfolio-data';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getPortfolioData();
  return <PortfolioApp initialData={data} />;
}
