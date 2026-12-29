import catalog from '@/public/data/shikigami_catalog.json';
import snapshot from '@/public/meta/teams.json';
import MetaView from './meta-view';
import './meta.css';
import './analysis.css';
import './pve.css';

export const metadata = {
  title: 'Đội hình PvP và PvE • Thức Thần Lục',
  description: 'Tra cứu đội hình PvP, PvE theo phó bản, ngự hồn, tốc độ và cách phối hợp thức thần Onmyoji.',
};

export default function Page() {
  return <MetaView initial={snapshot} heroes={catalog.heroes} />;
}
