import catalog from '@/public/data/shikigami_catalog.json';
import snapshot from '@/public/meta/teams.json';
import MetaView from './meta-view';
import './meta.css';
import './analysis.css';

export const metadata = {
  title: 'Meta đấu kỹ • Thức Thần Lục',
  description: 'Tra cứu đội hình đấu kỹ Onmyoji theo thức thần, tỷ lệ thắng, số trận và thời gian đấu.',
};

export default function Page() {
  return <MetaView initial={snapshot} heroes={catalog.heroes} />;
}
