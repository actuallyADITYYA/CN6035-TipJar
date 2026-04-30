import dynamic from 'next/dynamic';
import { Default } from 'components/layouts/Default';

const Dashboard = dynamic(() => import('components/templates/dashboard/Dashboard'), { ssr: false });

const DashboardPage = () => {
  return (
    <Default pageName="Dashboard">
      <Dashboard />
    </Default>
  );
};

export default DashboardPage;
