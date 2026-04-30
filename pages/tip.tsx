import dynamic from 'next/dynamic';
import { Default } from 'components/layouts/Default';

const SendTipForm = dynamic(() => import('components/templates/tip/SendTipForm'), { ssr: false });

const TipPage = () => {
  return (
    <Default pageName="Send Tip">
      <SendTipForm />
    </Default>
  );
};

export default TipPage;
